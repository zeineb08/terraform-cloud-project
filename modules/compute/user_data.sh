#!/bin/bash
set -e

mkdir -p /var/www/html

cat > /var/www/html/index.html <<'EOF'
<!DOCTYPE html>
<html>
<head>
  <title>Terraform Cloud Project</title>
</head>
<body>
  <h1>Cloud Infrastructure deployed with Terraform</h1>
  <p>Application served from an EC2 instance behind an ALB.</p>
</body>
</html>
EOF

PYTHON_BIN=$(command -v python3)

if [ -z "$PYTHON_BIN" ]; then
  echo "Python3 is not installed"
  exit 1
fi

cat > /etc/systemd/system/web-server.service <<EOF
[Unit]
Description=Python Web Server
After=network.target

[Service]
Type=simple
WorkingDirectory=/var/www/html
ExecStart=$PYTHON_BIN -m http.server 80 --directory /var/www/html
Restart=always

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable web-server
systemctl start web-server