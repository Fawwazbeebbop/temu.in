#!/usr/bin/env bash
# ==============================================================================
# Temu.in — AWS EC2 Provisioning & Deployment Script (Assignment 11 - Question 3)
# Tested for Ubuntu 22.04 / 24.04 LTS & Amazon Linux 2023
# ==============================================================================

set -euo pipefail

REPO_URL="${REPO_URL:-https://github.com/Fawwazbeebbop/temu.in.git}"
APP_DIR="${APP_DIR:-$HOME/temu.in}"

echo "=== [1/6] Checking system info & disk usage ==="
uname -a
df -h /
free -h || true

echo "=== [2/6] Installing Git & Docker ==="
if command -v apt-get >/dev/null 2>&1; then
  sudo apt-get update -y
  sudo apt-get install -y ca-certificates curl gnupg git
  if ! command -v docker >/dev/null 2>&1; then
    curl -fsSL https://get.docker.com | sudo sh
  fi
  sudo apt-get install -y docker-compose-plugin || true
elif command -v dnf >/dev/null 2>&1; then
  sudo dnf update -y
  sudo dnf install -y git docker curl
  sudo systemctl enable --now docker
  if ! docker compose version >/dev/null 2>&1; then
    sudo mkdir -p /usr/local/lib/docker/cli-plugins
    sudo curl -SL "https://github.com/docker/compose/releases/latest/download/docker-compose-linux-$(uname -m)" \
      -o /usr/local/lib/docker/cli-plugins/docker-compose
    sudo chmod +x /usr/local/lib/docker/cli-plugins/docker-compose
  fi
fi

sudo systemctl enable --now docker
sudo usermod -aG docker "$USER" || true

echo "=== [3/6] Cloning / updating Temu.in repository ==="
if [ -d "$APP_DIR/.git" ]; then
  git -C "$APP_DIR" pull --ff-only
else
  git clone "$REPO_URL" "$APP_DIR"
fi

cd "$APP_DIR"

echo "=== [4/6] Preparing environment variables ==="
if [ ! -f .env ]; then
  cp .env.example .env
  echo "Created .env from .env.example"
fi

echo "=== [5/6] Building & starting MySQL + Backend containers ==="
sudo docker compose --profile full up -d --build

echo "Waiting for backend API to become ready..."
for i in $(seq 1 30); do
  if curl -fsS http://localhost:3000/api/health >/dev/null 2>&1; then
    break
  fi
  sleep 2
done

echo "Running database migrations and seed data..."
sudo docker compose --profile full exec -T backend npm run migration:run
sudo docker compose --profile full exec -T backend npm run seed

echo "=== [6/6] Verifying deployment ==="
sudo docker compose --profile full ps
echo "Health check response:"
curl -fsS http://localhost:3000/api/health
echo ""
echo "Deployment complete! Swagger docs available at: http://<EC2_PUBLIC_IP>:3000/api/docs"
