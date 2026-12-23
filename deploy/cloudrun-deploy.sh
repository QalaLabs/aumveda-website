#!/usr/bin/env bash
# ==============================================================================
# Aumveda - Google Cloud Run Deployment Script (Bash)
# ==============================================================================
set -e

SERVICE_NAME="${SERVICE_NAME:-aumveda-web}"
REGION="${REGION:-asia-south1}"
CLOUD_SQL_INSTANCE="${CLOUD_SQL_INSTANCE:-}"
GTM_SERVER_URL="${GTM_SERVER_URL:-https://gtm.aumveda.com/collect}"
PROJECT_ID=$(gcloud config get-value project 2>/dev/null || echo "")

if [ -z "$PROJECT_ID" ]; then
  echo "❌ Error: Google Cloud Project ID not set in gcloud config."
  echo "👉 Run: gcloud config set project YOUR_PROJECT_ID"
  exit 1
fi

echo "🚀 Starting Google Cloud Run deployment for ${SERVICE_NAME} in ${REGION} (Project: ${PROJECT_ID})..."

# 1. Enable required GCP APIs
echo "🔌 Ensuring required GCP APIs are enabled..."
gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  containerregistry.googleapis.com \
  secretmanager.googleapis.com \
  sqladmin.googleapis.com \
  --quiet

# 2. Prepare Cloud SQL flag if specified
SQL_FLAG=""
if [ -n "$CLOUD_SQL_INSTANCE" ]; then
  SQL_FLAG="--add-cloudsql-instances=${CLOUD_SQL_INSTANCE}"
fi

# 3. Dynamically discover active secrets in Secret Manager
CANDIDATE_SECRETS=(
  "DATABASE_URL"
  "DIRECT_URL"
  "NEXTAUTH_SECRET"
  "SUPABASE_SERVICE_ROLE_KEY"
  "GEMINI_API_KEY"
  "N8N_WEBHOOK_SECRET"
  "META_CAPI_ACCESS_TOKEN"
  "GA4_API_SECRET"
)
ACTIVE_SECRETS=()
for sec in "${CANDIDATE_SECRETS[@]}"; do
  if gcloud secrets describe "$sec" --project="${PROJECT_ID}" >/dev/null 2>&1; then
    if gcloud secrets versions list "$sec" --project="${PROJECT_ID}" --filter="state=ENABLED" --format="value(name)" 2>/dev/null | grep -q .; then
      ACTIVE_SECRETS+=("$sec=$sec:latest")
    fi
  fi
done

SECRETS_FLAG=""
if [ ${#ACTIVE_SECRETS[@]} -gt 0 ]; then
  IFS=','
  SECRETS_STRING="${ACTIVE_SECRETS[*]}"
  unset IFS
  SECRETS_FLAG="--set-secrets=${SECRETS_STRING}"
  echo "🔐 Bound active secrets: ${#ACTIVE_SECRETS[@]}"
else
  echo "⚠️ Warning: No active secrets found in Secret Manager. Deploying without secret bindings."
fi

# 4. Deploy directly from source to Cloud Run
echo "🏗️ Building container image and deploying to Cloud Run..."
gcloud run deploy "${SERVICE_NAME}" \
  --source . \
  --region "${REGION}" \
  --platform managed \
  --allow-unauthenticated \
  --memory 1Gi \
  --cpu 1 \
  --min-instances 0 \
  --max-instances 10 \
  --concurrency 80 \
  --cpu-boost \
  ${SQL_FLAG} \
  ${SECRETS_FLAG} \
  --set-env-vars "NODE_ENV=production,HOSTNAME=0.0.0.0,NEXT_PUBLIC_APP_URL=https://aumveda.co,NEXTAUTH_URL=https://aumveda.co,GTM_SERVER_URL=${GTM_SERVER_URL}"

# 5. Retrieve service URL
SERVICE_URL=$(gcloud run services describe "${SERVICE_NAME}" --region "${REGION}" --format='value(status.url)')
echo "✨ Deployment successful!"
echo "🌐 Aumveda Service URL: ${SERVICE_URL}"
