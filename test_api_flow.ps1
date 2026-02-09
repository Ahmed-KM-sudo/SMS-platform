$baseUrl = "http://localhost:8000/api/v1"

Write-Host "🚀 Starting End-to-End API Test..." -ForegroundColor Cyan

# 1. Login
Write-Host "`n1️⃣  Testing Login..." -ForegroundColor Yellow
$loginUrl = "$baseUrl/auth/login"
$loginBody = @{
    identifiant = "admin"
    password = "admin123"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri $loginUrl -Method Post -Body $loginBody -ContentType "application/json"
    
    if ($loginResponse.access_token) {
        Write-Host "✅ Login Successful! Token received." -ForegroundColor Green
        $headers = @{
            Authorization = "Bearer $($loginResponse.access_token)"
        }
    } else {
        Write-Host "❌ Login Failed: No token received" -ForegroundColor Red
        exit
    }
} catch {
    Write-Host "❌ Login Failed: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader $_.Exception.Response.GetResponseStream()
        Write-Host "Details: $($reader.ReadToEnd())" -ForegroundColor Red
    }
    exit
}

# 2. Create Contact
Write-Host "`n2️⃣  Testing Create Contact via API..." -ForegroundColor Yellow
$createUrl = "$baseUrl/contacts/"
$contactBody = @{
    nom = "API_TEST_PS"
    prenom = "User_PS"
    numero_telephone = "+33688888888"
    email = "api_test_ps@example.com"
    statut_opt_in = $true
    type_client = "Standard"
} | ConvertTo-Json

try {
    $createResponse = Invoke-RestMethod -Uri $createUrl -Method Post -Body $contactBody -Headers $headers -ContentType "application/json"
    Write-Host "✅ Contact Created Successfully via API!" -ForegroundColor Green
    Write-Host "New Contact ID: $($createResponse.id_contact)" -ForegroundColor Green
} catch {
    $errorMsg = $_.Exception.Message
    if ($errorMsg -match "400") {
         $reader = New-Object System.IO.StreamReader $_.Exception.Response.GetResponseStream()
         $details = $reader.ReadToEnd()
         if ($details -match "already exists") {
             Write-Host "✅ API Reachable! (Contact already exists)" -ForegroundColor Green
             exit
         }
    }
    
    Write-Host "❌ Create Contact Failed: $errorMsg" -ForegroundColor Red
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader $_.Exception.Response.GetResponseStream()
        Write-Host "Details: $($reader.ReadToEnd())" -ForegroundColor Red
    }
}
