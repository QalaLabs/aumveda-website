# ==============================================================================
# Aumveda - Google Cloud Run Deployment Script (PowerShell for Windows)
# ==============================================================================
[CmdletBinding()]
param (
    [string]$ServiceName = "aumveda-web",
    [string]$Region = "asia-south1",
    [string]$CloudSqlInstance = "aumveda:asia-south1:aumveda-db",
    [string]$GtmServerUrl = "https://gtm.aumveda.co/collect"
)

$ErrorActionPreference = "Stop"

$ProjectId = (gcloud config get-value project 2>$null)
if (-not $ProjectId) {
    Write-Host "Error: Google Cloud Project ID not set in gcloud config." -ForegroundColor Red
    Write-Host "Run: gcloud config set project YOUR_PROJECT_ID" -ForegroundColor Yellow
    exit 1
}

Write-Host "Starting Google Cloud Run deployment for $ServiceName in $Region (Project: $ProjectId)..." -ForegroundColor Cyan

# 1. Enable required GCP APIs
Write-Host "Ensuring required GCP APIs are enabled..." -ForegroundColor Yellow
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com secretmanager.googleapis.com sqladmin.googleapis.com compute.googleapis.com --quiet

# 2. Prepare Cloud SQL arguments if provided
$SqlArgs = @()
if ($CloudSqlInstance) {
    $SqlArgs += "--add-cloudsql-instances=$CloudSqlInstance"
}

# 3. Dynamically discover active secrets in Secret Manager
$CandidateSecrets = @(
    "DATABASE_URL",
    "DIRECT_URL",
    "NEXTAUTH_SECRET",
    "SUPABASE_SERVICE_ROLE_KEY",
    "GEMINI_API_KEY",
    "N8N_WEBHOOK_SECRET",
    "META_CAPI_ACCESS_TOKEN",
    "GA4_API_SECRET"
)

$ActiveSecrets = @()
foreach ($sec in $CandidateSecrets) {
    $secName = (gcloud secrets describe $sec --project=$ProjectId --format="value(name)" 2>$null)
    if ($secName) {
        $versions = (gcloud secrets versions list $sec --project=$ProjectId --filter="state=ENABLED" --format="value(name)" 2>$null)
        if ($versions) {
            $ActiveSecrets += "$sec=$sec:latest"
        }
    }
}

$SecretArgs = @()
if ($ActiveSecrets.Count -gt 0) {
    $SecretString = ($ActiveSecrets -join ",")
    $SecretArgs += "--set-secrets=$SecretString"
    Write-Host "Bound active secrets: $($ActiveSecrets.Count)" -ForegroundColor Cyan
} else {
    Write-Host "Warning: No active secrets found in Secret Manager. Deploying without secret bindings." -ForegroundColor Yellow
}

# 4. Deploy directly from source to Cloud Run
Write-Host "Building container image and deploying to Cloud Run..." -ForegroundColor Yellow
gcloud run deploy $ServiceName `
    --source . `
    --region $Region `
    --platform managed `
    --allow-unauthenticated `
    --memory 1Gi `
    --cpu 1 `
    --min-instances 0 `
    --max-instances 10 `
    --concurrency 80 `
    --cpu-boost `
    --network default `
    --subnet default `
    --vpc-egress private-ranges-only `
    --quiet `
    @SqlArgs `
    --set-secrets "$SecretString" `
    --set-env-vars "NODE_ENV=production,HOSTNAME=0.0.0.0,NEXT_PUBLIC_APP_URL=https://aumveda.co,NEXTAUTH_URL=https://aumveda.co,GTM_SERVER_URL=$GtmServerUrl"

# 5. Retrieve service URL
$ServiceUrl = (gcloud run services describe $ServiceName --region $Region --format='value(status.url)')
Write-Host "Deployment successful!" -ForegroundColor Green
Write-Host "Aumveda Service URL: $ServiceUrl" -ForegroundColor Cyan
