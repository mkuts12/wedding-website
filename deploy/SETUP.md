# Server setup (one time)

The API runs on the ILM Hetzner box (`167.233.241.40`) beside the ILM app, as its own
pm2 process, with its own Postgres database and role. See the ILM repo's
`docs/108-production-operations.md` for SSH access and the backup tooling.

## 1. DNS

Route 53, zone `ilanlevmethod.org`: add `A rsvp-api -> 167.233.241.40`. Touch no other records.

## 2. Database and role

```bash
sudo -u postgres psql -c "CREATE ROLE wedding_app LOGIN PASSWORD '<generated>'"
sudo -u postgres createdb --owner=wedding_app wedding
```

## 3. App

```bash
cd /home/deploy
git clone https://github.com/mkuts12/wedding-website.git
cd wedding-website/api
cp .env.example .env && chmod 600 .env   # set prod values, see below
cp event.example.json event.json         # real venue/times; never committed
npm ci && npm run migrate
pm2 start pm2.config.cjs && pm2 save
curl --fail http://127.0.0.1:3001/health
```

Production `.env`:

```
DATABASE_URL=postgresql://wedding_app:<generated>@127.0.0.1:5432/wedding
PORT=3001
ALLOWED_ORIGIN=https://mkuts12.github.io
SITE_URL=https://mkuts12.github.io/wedding-website/
ADMIN_PASSWORD=<generated>
EVENT_DETAILS_PATH=event.json
TURNSTILE_SECRET_KEY=<same as ILM's .env.local>
```

Turnstile reuses ILM's widget; its hostname list in Cloudflare must include `mkuts12.github.io`.

## 4. nginx and TLS

```bash
sudo cp deploy/nginx-rsvp-api.conf /etc/nginx/sites-available/wedding-rsvp-api
sudo ln -s /etc/nginx/sites-available/wedding-rsvp-api /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d rsvp-api.ilanlevmethod.org
curl --fail https://rsvp-api.ilanlevmethod.org/health
```

## 5. Backups

A separate daily job, same bucket and `age` recipient as ILM's (prefix `wedding-`):

```bash
sudo install -m 755 deploy/wedding-db-backup.sh /usr/local/sbin/wedding-db-backup
sudo cp deploy/wedding-db-backup.{service,timer} /etc/systemd/system/
sudo systemctl daemon-reload && sudo systemctl enable --now wedding-db-backup.timer
sudo systemctl start wedding-db-backup.service && sudo journalctl -u wedding-db-backup.service --since today
```

Restore works as in ILM's `docs/108-production-operations.md` (no extensions needed).

To change the venue or times: edit `api/event.json`, then `pm2 restart wedding-api`.

## Deploy an API change

```bash
cd /home/deploy/wedding-website && git pull --ff-only
cd api && npm ci && npm run migrate
pm2 startOrRestart pm2.config.cjs --update-env
```

## Guest list

```bash
npm run import -- guests.csv links.csv   # on the server; columns: name,maxGuests,phone
```

Re-running is safe: existing names keep their code. Delete both CSVs afterwards.
Results: `https://rsvp-api.ilanlevmethod.org/admin/invites.csv` (user `admin`).
