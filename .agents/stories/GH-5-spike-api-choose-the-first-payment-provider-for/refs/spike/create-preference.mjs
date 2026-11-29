// GH-5 spike: create a UYU Checkout Pro preference in the Mercado Pago sandbox.
// Run: node --env-file=<story>/refs/spike/.env <story>/refs/spike/create-preference.mjs [--amount 100] [--with-notification-url]
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { log, redact } from './redact.mjs';

const dir = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const amountIndex = args.indexOf('--amount');
const amount = amountIndex >= 0 ? Number(args[amountIndex + 1]) : 100;
const withNotificationUrl = args.includes('--with-notification-url');

const missing = ['MP_ACCESS_TOKEN', 'PUBLIC_BASE_URL'].filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(`Missing env vars: ${missing.join(', ')}`);
  process.exit(1);
}
if (!Number.isFinite(amount) || amount <= 0) {
  console.error('--amount must be a positive number');
  process.exit(1);
}

const base = process.env.PUBLIC_BASE_URL.replace(/\/$/, '');
const body = {
  items: [{ title: 'GH-5 spike item', quantity: 1, unit_price: amount, currency_id: 'UYU' }],
  external_reference: `spike-order-${Date.now()}`,
  back_urls: {
    success: `${base}/return?result=success`,
    failure: `${base}/return?result=failure`,
    pending: `${base}/return?result=pending`,
  },
};
if (withNotificationUrl) {
  body.notification_url = `${base}/webhook`;
}

const response = await fetch('https://api.mercadopago.com/checkout/preferences', {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(body),
});
const text = await response.text();
let parsed;
try {
  parsed = JSON.parse(text);
} catch {
  parsed = { raw: text };
}
const safe = redact(parsed);

if (!response.ok) {
  console.error(`MP responded ${response.status}: ${JSON.stringify(safe)}`);
  process.exit(1);
}

writeFileSync(
  join(dir, 'preference-response.json'),
  JSON.stringify({ request: redact(body), status: response.status, response: safe }, null, 2),
);
log('spike.preference.created', {
  id: parsed.id,
  external_reference: body.external_reference,
});
console.log(`id: ${parsed.id}`);
console.log(`init_point: ${parsed.init_point}`);
console.log(`sandbox_init_point: ${parsed.sandbox_init_point}`);
