# ==============================================================================
# Aumveda - Google Cloud Secret Manager Provisioning & IAM Binding (PowerShell)
# ==============================================================================
[CmdletBinding()]
param (
    [string]$ProjectId = ""
)

$ErrorActionPreference = "Stop"

if (-not $ProjectId) {
    $ProjectId = (gcloud config get-value project 2>$null)
}

if (-not $ProjectId) {
    Write-Host "Error: Google Cloud Project ID not set in gcloud config." -ForegroundColor Red
    Write-Host "Run: gcloud config set project YOUR_PROJECT_ID or pass -ProjectId YOUR_PROJECT_ID" -ForegroundColor Yellow
    exit 1
}

Write-Host "Configuring Google Cloud Secret Manager for project: $ProjectId" -ForegroundColor Cyan

# Enable Secret Manager and Cloud SQL Admin APIs
Write-Host "Enabling required GCP APIs..." -ForegroundColor Yellow
gcloud services enable secretmanager.googleapis.com sqladmin.googleapis.com --project=$ProjectId --quiet

$Secrets = @(
    "DATABASE_URL",
    "DIRECT_URL",
    "NEXTAUTH_SECRET",
    "SUPABASE_SERVICE_ROLE_KEY",
    "GEMINI_API_KEY",
    "N8N_WEBHOOK_SECRET",
    "META_CAPI_ACCESS_TOKEN",
    "GA4_API_SECRET",
    "EMAIL_SERVER_PASSWORD",
    "RAZORPAY_KEY_SECRET",
    "CASHFREE_SECRET_KEY"
)

Write-Host "Ensuring secrets exist..." -ForegroundColor Yellow
$ExistingSecrets = @(gcloud secrets list --project=$ProjectId --format="value(name)" 2>$null)
foreach ($sec in $Secrets) {
    $found = $false
    foreach ($ex in $ExistingSecrets) {
        if ($ex -like "*/$sec" -or $ex -eq $sec) {
            $found = $true
            break
        }
    }
    if (-not $found) {
        Write-Host "Creating secret: $sec" -ForegroundColor Green
        gcloud secrets create $sec --replication-policy="automatic" --project=$ProjectId --quiet
    } else {
        Write-Host "Secret already exists: $sec" -ForegroundColor Gray
    }
}

# Grant Cloud Run default compute service account access
$ProjectNumber = (gcloud projects describe $ProjectId --format='value(projectNumber)')
$RunServiceAccount = "$ProjectNumber-compute@developer.gserviceaccount.com"

Write-Host "Binding Secret Accessor role to Cloud Run Service Account: $RunServiceAccount" -ForegroundColor Yellow
gcloud projects add-iam-policy-binding $ProjectId `
    --member="serviceAccount:$RunServiceAccount" `
    --role="roles/secretmanager.secretAccessor" `
    --quiet

Write-Host "Binding Cloud SQL Client role to Cloud Run Service Account..." -ForegroundColor Yellow
gcloud projects add-iam-policy-binding $ProjectId `
    --member="serviceAccount:$RunServiceAccount" `
    --role="roles/cloudsql.client" `
    --quiet

Write-Host "Secret Manager provisioning and IAM configuration complete!" -ForegroundColor Green
