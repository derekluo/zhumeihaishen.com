#!/usr/bin/env bash
set -euo pipefail

MODE="${1:-prod}"
FLAG="${2:-}"
DRY_RUN=0

if [[ "${MODE}" != "prod" ]]; then
  echo "[error] Unsupported mode: ${MODE}. Only 'prod' is supported."
  echo "Usage: bash scripts/deploy.sh prod [--dry-run]"
  exit 1
fi

if [[ "${FLAG}" == "--dry-run" ]]; then
  DRY_RUN=1
elif [[ -n "${FLAG}" ]]; then
  echo "[error] Unknown flag: ${FLAG}"
  echo "Usage: bash scripts/deploy.sh prod [--dry-run]"
  exit 1
fi

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "${ROOT_DIR}"

START_TS="$(date +%s)"
SUMMARY=()

if [[ -f "${ROOT_DIR}/server/.env" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "${ROOT_DIR}/server/.env"
  set +a
fi

check_cmd() {
  local cmd="$1"
  if ! command -v "${cmd}" >/dev/null 2>&1; then
    echo "[error] Missing command: ${cmd}"
    exit 1
  fi
}

check_env() {
  local key="$1"
  local val="${!key:-}"
  if [[ -z "${val}" ]]; then
    echo "[error] Missing required env: ${key}"
    echo "        Set it in server/.env or shell env before deploy."
    exit 1
  fi
}

deploy_render() {
  local hook_url="$1"
  local response
  response="$(curl -fsSL -X POST "${hook_url}")"
  echo "[info] Render deploy triggered."
  echo "[info] Response: ${response}"
}

run_step() {
  local title="$1"
  shift
  local begin
  local end
  local elapsed
  begin="$(date +%s)"
  echo "==> ${title}"
  "$@"
  end="$(date +%s)"
  elapsed=$((end - begin))
  SUMMARY+=("${title}: ${elapsed}s")
}

echo "==> Preflight checks"
check_cmd node
check_cmd npm
check_cmd curl

check_env QINIU_ACCESS_KEY
check_env QINIU_SECRET_KEY
check_env QINIU_STATIC_BUCKET
check_env RENDER_DEPLOY_HOOK_URL

run_step "Run tests" npm test
run_step "Build project" npm run build

if [[ "${DRY_RUN}" -eq 1 ]]; then
  run_step "Preview frontend upload (dry-run)" npm run upload:frontend -- --dry-run
  SUMMARY+=("Render deploy: skipped (dry-run)")
else
  run_step "Upload frontend to Qiniu" npm run upload:frontend
  run_step "Trigger backend deploy on Render" deploy_render "${RENDER_DEPLOY_HOOK_URL}"
fi

TOTAL_TS="$(date +%s)"
TOTAL_COST=$((TOTAL_TS - START_TS))

echo
echo "========== Deploy Summary =========="
for row in "${SUMMARY[@]}"; do
  echo "- ${row}"
done
echo "- Total: ${TOTAL_COST}s"
echo "==================================="
