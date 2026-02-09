import React, { useState, useEffect, useRef } from 'react';
import { Contact } from '../../services/contactApi';
import { format } from 'date-fns';
import { MoreVertical, Eye, Edit, Trash2, MessageSquare } from 'lucide-react';

interface ContactListProps {
  contacts: Contact[];
  isLoading: boolean;
  isError: boolean;
  onEditContact?: (contact: Contact) => void;
  onDeleteContact?: (contactId: number) => void;
  onViewContact?: (contact: Contact) => void;
  onSendSMS?: (contact: Contact) => void;
}

const ContactList: React.FC<ContactListProps> = ({
  contacts,
  isLoading,
  isError,
  onEditContact,
  onDeleteContact,
  onViewContact,
  onSendSMS
}) => {
  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);
  const dropdownRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const clickedOutside = Object.values(dropdownRefs.current).every(
        ref => !ref || !ref.contains(event.target as Node)
      );

      if (clickedOutside) {
        setOpenDropdownId(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const toggleDropdown = (e: React.MouseEvent, contactId: number) => {
    e.stopPropagation();
    setOpenDropdownId(openDropdownId === contactId ? null : contactId);
  };

  const handleAction = (e: React.MouseEvent, action: 'view' | 'edit' | 'delete' | 'sms', contact: Contact) => {
    e.stopPropagation();
    console.log(`Action triggered: ${action}`, contact);

    // Close dropdown first
    setOpenDropdownId(null);

    // Small delay to ensure dropdown closes before modal opens
    setTimeout(() => {
      switch (action) {
        case 'view':
          console.log('Calling onViewContact...');
          if (onViewContact) {
            onViewContact(contact);
          } else {
            console.error('onViewContact handler is not defined');
          }
          break;
        case 'edit':
          console.log('Calling onEditContact...');
          if (onEditContact) {
            onEditContact(contact);
          } else {
            console.error('onEditContact handler is not defined');
          }
          break;
        case 'delete':
          console.log('Calling onDeleteContact...');
          if (onDeleteContact) {
            onDeleteContact(contact.id_contact);
          } else {
            console.error('onDeleteContact handler is not defined');
          }
          break;
        case 'sms':
          console.log('Calling onSendSMS...');
          if (onSendSMS) {
            onSendSMS(contact);
          } else {
            console.error('onSendSMS handler is not defined');
          }
          break;
      }
    }, 50);
  };

  if (isLoading) {
    return <div>Loading contacts...</div>;
  }

  if (isError) {
    return <div>Error fetching contacts.</div>;
  }

  return (
    <div className="table-container">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Name</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Phone</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Zone</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date Added</th>
              <th scope="col" className="px-6 py-3 text-right text-xs font-bold text-gray-700 dark:text-white uppercase tracking-wider w-32">ACTIONS</th>
            </tr>
          </thead>
          <tbody className="table-body">
            {contacts.map((contact) => (
              <tr key={contact.id_contact} className="table-row">
                <td className="table-cell">
                  <span className="text-sm font-medium text-gray-900 dark:text-white">{contact.prenom} {contact.nom}</span>
                </td>
                <td className="table-cell">
                  <span className="text-sm text-gray-500 dark:text-gray-300">{contact.numero_telephone}</span>
                </td>
                <td className="table-cell">
                  <span className="text-sm text-gray-500 dark:text-gray-300">{contact.zone_geographique || 'N/A'}</span>
                </td>
                <td className="table-cell">
                  <span className="text-sm text-gray-500 dark:text-gray-300">{contact.type_client || 'N/A'}</span>
                </td>
                <td className="table-cell">
                  <span className="text-sm text-gray-500 dark:text-gray-300">{format(new Date(contact.created_at), 'PP')}</span>
                </td>
                <td className="table-cell text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={(e) => handleAction(e, 'sms', contact)}
                      className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                      title="Send SMS"
                    >
                      <MessageSquare size={18} />
                    </button>
                    <button
                      onClick={(e) => handleAction(e, 'view', contact)}
                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="View Details"
                    >
                      <Eye size={18} />
                    </button>
                    <button
                      onClick={(e) => handleAction(e, 'edit', contact)}
                      className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                      title="Edit Contact"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={(e) => handleAction(e, 'delete', contact)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete Contact"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Pagination controls will go here */}
      <div className="p-4 border-t dark:border-gray-700">
        <p className="text-sm text-gray-500">Pagination placeholder</p>
      </div>
    </div>
  );
};

export default ContactList;
