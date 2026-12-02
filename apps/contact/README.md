# Book-a-demo email service

A small AWS Lambda that receives `{ fullName, email, phone }` from the website and emails it to the
addresses in `NOTIFY_EMAILS`. No database, no Redis. Provider: `EMAIL_PROVIDER=smtp` or `brevo`.

## Run locally

```bash
cp apps/contact/.env.example apps/contact/.env   # fill in
pnpm --filter @carbon-glint/contact dev           # http://localhost:8090
pnpm --filter @carbon-glint/web dev               # the web dev server proxies /contact to it
```

## Deploy to AWS Lambda

1. Build the zip: `pnpm --filter @carbon-glint/contact run package` → `apps/contact/dist/contact-lambda.zip`
2. Lambda console → Create function → Node.js 22.x (or newer), architecture x86_64 or arm64.
3. Upload the zip. Handler: `index.handler`. Timeout: **30 seconds**. Memory: 256 MB.
4. Configuration → Environment variables: the keys from `.env.example` (not `PORT`).
   Set `ALLOWED_ORIGINS` to your website, e.g. `https://app.yourdomain.com` (no trailing slash).
5. Configuration → Function URL → Create. Auth type **NONE**. Leave "Configure CORS" **off**:
   the function sends the CORS headers itself, and enabling both breaks the browser request.
6. Configuration → Concurrency → reserve a small number (e.g. 2) so abuse can't run up cost or mail quota.
7. Test:

```bash
curl -i -X POST "<function-url>" -H 'content-type: application/json' \
  -d '{"fullName":"Test Person","email":"test@example.com","phone":"+91 9000000000"}'
```

8. Build the website with that URL (it is baked in at build time):

```bash
docker build -f apps/web/Dockerfile --build-arg VITE_CONTACT_URL="<function-url>" -t swsai2026/carbon-glint-web:latest .
```

## Notes

- `MAIL_FROM` must be a sender your provider has verified (Brevo: Senders & domains).
- SMTP on AWS: use port 587 or 465, not 25.
- The endpoint is public. It only ever mails `NOTIFY_EMAILS`, validates input and drops bots that fill a hidden
  field. For heavy abuse, put API Gateway throttling or AWS WAF in front.
- Errors from the provider appear in CloudWatch Logs.
