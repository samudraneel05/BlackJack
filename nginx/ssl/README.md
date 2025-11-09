# SSL Certificate Configuration

This directory should contain your SSL certificates for production deployment.

## Required Files

Place your SSL certificate files in this directory:

- `cert.pem` - Your SSL certificate
- `key.pem` - Your private key
- `ca-bundle.pem` (optional) - Certificate authority bundle

## Obtaining SSL Certificates

### Option 1: Let's Encrypt (Free)

```bash
# Install certbot
sudo apt-get update
sudo apt-get install certbot

# Generate certificates
sudo certbot certonly --standalone -d your-domain.com

# Copy to this directory
cp /etc/letsencrypt/live/your-domain.com/fullchain.pem ./cert.pem
cp /etc/letsencrypt/live/your-domain.com/privkey.pem ./key.pem
```

### Option 2: Self-Signed (Development Only)

```bash
# Generate self-signed certificate (valid for 365 days)
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout key.pem \
  -out cert.pem \
  -subj "/C=US/ST=State/L=City/O=Organization/CN=localhost"
```

### Option 3: Commercial Certificate

Purchase from a certificate authority and place the files here.

## Enable SSL in Nginx

After placing certificates here, edit `nginx/nginx.conf`:

1. Uncomment the HTTP to HTTPS redirect block
2. Uncomment the SSL configuration lines in the main server block
3. Update `server_name` with your actual domain

## Security Notes

⚠️ **Important:**
- Never commit SSL certificates to git
- Set proper file permissions: `chmod 600 *.pem`
- Renew certificates before expiration
- Keep private keys secure

## File Permissions

```bash
cd nginx/ssl
chmod 600 key.pem
chmod 644 cert.pem
```

## Docker Volume Mapping

The SSL directory is mounted as a volume in `docker-compose.prod.yml`:

```yaml
volumes:
  - ./nginx/ssl:/etc/nginx/ssl:ro
```

The `:ro` flag mounts it as read-only for security.
