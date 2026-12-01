#!/bin/bash
set -euo pipefail

exec > >(tee -a /var/log/incidenthub-deploy.log) 2>&1

dnf update -y
dnf install -y docker

systemctl enable --now docker

mkdir -p /usr/local/lib/docker/cli-plugins

curl -SL \
  https://github.com/docker/compose/releases/download/v2.32.4/docker-compose-linux-x86_64 \
  -o /usr/local/lib/docker/cli-plugins/docker-compose

chmod +x /usr/local/lib/docker/cli-plugins/docker-compose

DB_PASSWORD="$(printf '%s' '${db_password_b64}' | base64 -d)"
JWT_SECRET="$(printf '%s' '${jwt_secret_b64}' | base64 -d)"

export DB_HOST="${db_host}"
export DB_PORT="3306"
export DB_NAME="${db_name}"
export DB_USER="${db_username}"
export DB_PASSWORD
export JWT_SECRET

# Wait for RDS to become reachable
for attempt in $(seq 1 40); do
  if timeout 3 bash -c "echo > /dev/tcp/$DB_HOST/3306"; then
    break
  fi

  echo "Waiting for RDS... attempt $attempt"
  sleep 15
done

timeout 3 bash -c "echo > /dev/tcp/$DB_HOST/3306"

mkdir -p /opt/incidenthub
cd /opt/incidenthub

cat > compose.yaml <<'COMPOSE'
services:
  backend:
    image: zeineb08/incidenthub-backend:latest
    container_name: incidenthub-backend
    restart: always
    environment:
      NODE_ENV: production
      PORT: "5000"
      DB_HOST: "$${DB_HOST}"
      DB_PORT: "$${DB_PORT}"
      DB_NAME: "$${DB_NAME}"
      DB_USER: "$${DB_USER}"
      DB_PASSWORD: "$${DB_PASSWORD}"
      JWT_SECRET: "$${JWT_SECRET}"
      

  frontend:
    image: zeineb08/incidenthub-frontend:latest
    container_name: incidenthub-frontend
    restart: always
    ports:
      - "80:80"
    depends_on:
      - backend
COMPOSE

docker compose pull
docker compose up -d

docker image prune -f
