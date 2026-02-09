from typing import List, Dict, Any
from io import StringIO
import csv
from fastapi import UploadFile, HTTPException
from sqlalchemy.orm import Session
from app.db.models import Contact
from app.utils.phone_validator import validate_and_format_phone_number, InvalidPhoneNumberError
from app.core.config import settings


class CSVImportService:
    """Service for importing contacts from CSV files"""
    
    REQUIRED_FIELDS = ['numero_telephone'] # We will derive nom/prenom if 'name' is present
    OPTIONAL_FIELDS = ['email', 'segment', 'zone_geographique', 'type_client', 'nom', 'prenom']
    
    # Column aliases mapping (normalized lowercase to internal field name)
    COLUMN_MAPPING = {
        'phone': 'numero_telephone',
        'mobile': 'numero_telephone',
        'tel': 'numero_telephone',
        'telephone': 'numero_telephone',
        'name': 'full_name',
        'full name': 'full_name',
        'nom complet': 'full_name',
        'zone': 'zone_geographique',
        'region': 'zone_geographique',
        'type': 'type_client',
        'role': 'type_client',
        'category': 'type_client',
        'email': 'email',
        'mail': 'email'
    }
    
    @staticmethod
    async def validate_csv_file(file: UploadFile) -> bool:
        """Validate that the uploaded file is a CSV"""
        if not file.filename.endswith('.csv'):
            raise HTTPException(status_code=400, detail="File must be a CSV")
        return True
    
    @staticmethod
    def parse_csv_content(content: str) -> List[Dict[str, Any]]:
        """Parse CSV content and return list of contact dictionaries"""
        # Remove BOM if present
        if content.startswith('\ufeff'):
            content = content[1:]

        csv_file = StringIO(content)
        
        try:
            # Try to detect the dialect (delimiter, etc.)
            sample = content[:1024]
            dialect = csv.Sniffer().sniff(sample)
            reader = csv.DictReader(csv_file, dialect=dialect)
        except csv.Error:
            # Fallback to default (comma) if sniffing fails
            csv_file.seek(0)
            reader = csv.DictReader(csv_file)
        
        # Normalize headers and map to internal field names
        if not reader.fieldnames:
            raise HTTPException(status_code=400, detail="CSV file is empty or has no headers")
            
        # Create a mapping from CSV header index to Internal Field Name
        # We use index because we'll access row values by key, but we need to know WHICH key maps to what
        
        normalized_header_map = {} # csv_header -> internal_field
        
        for h in reader.fieldnames:
            clean_h = h.strip().lower()
            # Check exact match first
            if clean_h in CSVImportService.REQUIRED_FIELDS or clean_h in CSVImportService.OPTIONAL_FIELDS:
                normalized_header_map[h] = clean_h
            # Check aliases
            elif clean_h in CSVImportService.COLUMN_MAPPING:
                normalized_header_map[h] = CSVImportService.COLUMN_MAPPING[clean_h]
            # Check partial matches for robustness (e.g. 'phone number')
            else:
                 for alias, internal in CSVImportService.COLUMN_MAPPING.items():
                     if alias in clean_h:
                         normalized_header_map[h] = internal
                         break
        
        # Check for required fields
        # at least 'numero_telephone' is strictly required
        # for name: need 'nom' AND 'prenom' OR 'full_name'
        
        found_fields = set(normalized_header_map.values())
        
        if 'numero_telephone' not in found_fields:
             raise HTTPException(status_code=400, detail="Missing required field: Phone Number (Phone, Mobile, etc.)")
             
        has_name = ('nom' in found_fields and 'prenom' in found_fields) or ('full_name' in found_fields)
        if not has_name:
             # Fallback attempts - maybe 'name' mapped to 'nom' only?
             if 'nom' in found_fields and 'prenom' not in found_fields:
                 # Assume 'nom' might contain full name if prenom is missing
                 pass 
             else:
                 raise HTTPException(status_code=400, detail="Missing required fields: Name (Name, Full Name) or Nom/Prenom")
        
        contacts = []
        for row_num, row in enumerate(reader, start=2):  # Start at 2 (header is row 1)
            # Skip empty rows
            if not any(row.values()):
                continue
                
            # Create a normalized row
            normalized_row = {}
            
            # Extract data using the map
            extracted_data = {}
            for original_header, value in row.items():
                if original_header in normalized_header_map:
                    internal_field = normalized_header_map[original_header]
                    # value can be None if row is shorter than header
                    extracted_data[internal_field] = (value or '').strip()
            
            # Handle Name Splitting
            if 'full_name' in extracted_data:
                full_name = extracted_data['full_name']
                parts = full_name.split(' ', 1)
                if len(parts) == 2:
                    normalized_row['prenom'] = parts[0]
                    normalized_row['nom'] = parts[1]
                else:
                    normalized_row['prenom'] = parts[0]
                    normalized_row['nom'] = parts[0] # Fallback if single name
            else:
                normalized_row['nom'] = extracted_data.get('nom', '')
                normalized_row['prenom'] = extracted_data.get('prenom', '')
                
            # Map other fields
            normalized_row['numero_telephone'] = extracted_data.get('numero_telephone', '')
            normalized_row['email'] = extracted_data.get('email', '') or None
            normalized_row['segment'] = extracted_data.get('segment', '') or None
            normalized_row['zone_geographique'] = extracted_data.get('zone_geographique', '') or None
            normalized_row['type_client'] = extracted_data.get('type_client', '') or None

            # Validate required fields are not empty
            if not normalized_row.get('numero_telephone'):
                 raise HTTPException(status_code=400, detail=f"Row {row_num}: Phone number is empty")
                 
            if not normalized_row.get('nom'):
                 normalized_row['nom'] = 'Unknown' # Flexible fallback
            
            contacts.append(normalized_row)
        
        return contacts
        
        return contacts
    
    @staticmethod
    def validate_contact_data(contact_data: Dict[str, Any], row_num: int) -> Dict[str, Any]:
        """Validate and clean contact data"""
        errors = []
        
        # Validate phone number
        phone = (contact_data.get('numero_telephone') or '').strip()
        if not phone:
            errors.append(f"Phone number is required")
        else:
            try:
                # Validate and format phone number
                formatted_phone = validate_and_format_phone_number(phone, country_code=settings.DEFAULT_COUNTRY_CODE)
                contact_data['numero_telephone'] = formatted_phone
            except InvalidPhoneNumberError as e:
                errors.append(f"Invalid phone number '{phone}': {str(e)}")
        
        # Validate email if provided
        email = (contact_data.get('email') or '').strip()
        if email:
            email_pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
            if not re.match(email_pattern, email):
                errors.append(f"Invalid email: {email}")
            contact_data['email'] = email
        else:
            contact_data['email'] = None
        
        # Clean and validate other fields
        contact_data['nom'] = (contact_data.get('nom') or '').strip()
        contact_data['prenom'] = (contact_data.get('prenom') or '').strip()
        contact_data['segment'] = (contact_data.get('segment') or '').strip() or None
        contact_data['zone_geographique'] = (contact_data.get('zone_geographique') or '').strip() or None
        contact_data['type_client'] = (contact_data.get('type_client') or '').strip() or None
        
        if errors:
            raise HTTPException(
                status_code=400,
                detail=f"Row {row_num}: {'; '.join(errors)}"
            )
        
        return contact_data
    
    @staticmethod
    def import_contacts(
        db: Session,
        contacts_data: List[Dict[str, Any]],
        skip_duplicates: bool = True
    ) -> Dict[str, Any]:
        """Import contacts into database"""
        imported = 0
        skipped = 0
        errors = []
        
        for idx, contact_data in enumerate(contacts_data, start=2):
            try:
                # Validate data
                validated_data = CSVImportService.validate_contact_data(contact_data, idx)
                
                # Check for duplicate phone number
                existing = db.query(Contact).filter(
                    Contact.numero_telephone == validated_data['numero_telephone']
                ).first()
                
                if existing:
                    if skip_duplicates:
                        skipped += 1
                        continue
                    else:
                        # Update existing contact
                        for key, value in validated_data.items():
                            if value is not None:
                                setattr(existing, key, value)
                        db.commit()
                        imported += 1
                else:
                    # Create new contact
                    new_contact = Contact(**validated_data)
                    db.add(new_contact)
                    db.commit()
                    imported += 1
                    
            except HTTPException as e:
                errors.append(str(e.detail))
            except Exception as e:
                errors.append(f"Row {idx}: {str(e)}")
        
        return {
            "imported": imported,
            "skipped": skipped,
            "errors": errors,
            "total_processed": len(contacts_data)
        }
    
    @staticmethod
    async def process_csv_upload(
        file: UploadFile,
        db: Session,
        skip_duplicates: bool = True
    ) -> Dict[str, Any]:
        """Main method to process CSV upload"""
        # Validate file
        await CSVImportService.validate_csv_file(file)
        
        # Read file content
        content = await file.read()
        content_str = content.decode('utf-8')
        
        # Parse CSV
        contacts_data = CSVImportService.parse_csv_content(content_str)
        
        if not contacts_data:
            raise HTTPException(status_code=400, detail="No valid contacts found in CSV")
        
        # Import contacts
        result = CSVImportService.import_contacts(db, contacts_data, skip_duplicates)
        
        return result
