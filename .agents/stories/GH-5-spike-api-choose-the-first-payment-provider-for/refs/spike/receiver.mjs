// GH-5 spike: local receiver for the Mercado Pago webhook and the buyer return.
// Run: node --env-file=<story>/refs/spike/.env <story>/refs/spike/receiver.mjs [--fail-first]
import { createHmac, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { log, redact } from './redact.mjs';

const dir = dirname(fileURLToPath(import.meta.url));
const webhookFile = join(dir, 'webhook-capture.json');
const returnFile = join(dir, 'return-capture.json');
const failFirst = process.argv.includes('--fail-first');
const port = Number(process.env.SPIKE_PORT || 4001);

const missing = ['MP_ACCESS_TOKEN', 'MP_WEBHOOK_SECRET'].filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(`Missing env vars: ${missing.join(', ')}`);
  process.exit(1);
}

let failedOnce = false;

function append(file, entry) {
  const current = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : [];
  current.push(entry);
  writeFileSync(file, JSON.stringify(current, null, 2));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function parseSignature(header) {
  if (!header) return null;
  const parts = Object.fromEntries(
    header.split(',').map((part) => {
      const [key, ...rest] = part.trim().split('=');
      return [key, rest.join('=')];
    }),
  );
  return parts.ts && parts.v1 ? { ts: parts.ts, v1: parts.v1 } : null;
}

function verify(signature, dataId, requestId) {
  let manifest = '';
  if (dataId) {
    manifest += `id:${/^[a-z0-9]+$/i.test(dataId) ? dataId.toLowerCase() : dataId};`;
  }
  if (requestId) manifest += `request-id:${requestId};`;
  manifest += `ts:${signature.ts};`;
  const expected = createHmac('sha256', process.env.MP_WEBHOOK_SECRET)
    .update(manifest)
    .digest('hex');
  const a = Buffer.from(expected, 'hex');
  const b = Buffer.from(signature.v1, 'hex');
  const verified = a.length === b.length && timingSafeEqual(a, b);
  return { manifest, verified };
}

async function lookupPayment(id) {
  const response = await fetch(
    `https://api.mercadopago.com/v1/payments/${encodeURIComponent(id)}`,
    { headers: { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}` } },
  );
  const data = await response.json().catch(() => ({}));
  const picked = {};
  for (const key of [
    'id',
    'status',
    'status_detail',
    'external_reference',
    'currency_id',
    'transaction_amount',
    'preference_id',
  ]) {
    if (key in data) picked[key] = data[key];
  }
  return { httpStatus: response.status, ...redact(picked) };
}

async function handleWebhook(req, res, url) {
  const raw = await readBody(req);
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    body = { raw };
  }
  const query = Object.fromEntries(url.searchParams);
  const dataId = query['data.id'] || body?.data?.id?.toString();
  const type = query.type || query.topic || body?.type;
  const requestId = req.headers['x-request-id'];
  const header = req.headers['x-signature'];
  log('spike.receiver.webhook_received', { type, dataId, requestId });

  const parsed = parseSignature(header);
  let signature = { ts: null, v1Prefix: null, manifest: null, verified: false };
  if (parsed) {
    const result = verify(parsed, dataId, requestId);
    signature = {
      ts: parsed.ts,
      v1Prefix: parsed.v1.slice(0, 8),
      manifest: result.manifest,
      verified: result.verified,
    };
  }

  let paymentLookup = null;
  if (signature.verified && (type === 'payment' || type === 'payments') && dataId) {
    paymentLookup = await lookupPayment(dataId);
  }

  const headers = { ...req.headers };
  if (typeof headers['x-signature'] === 'string') {
    headers['x-signature'] = headers['x-signature'].replace(
      /v1=([0-9a-f]{8})[0-9a-f]*/i,
      'v1=$1...',
    );
  }
  append(webhookFile, {
    receivedAt: new Date().toISOString(),
    method: req.method,
    path: url.pathname,
    query,
    headers: redact(headers),
    body: redact(body),
    signature,
    paymentLookup,
  });

  if (!signature.verified) {
    log('spike.receiver.signature_failed', { requestId });
    res.writeHead(401).end();
    return;
  }
  log('spike.receiver.signature_verified', { requestId });
  if (failFirst && !failedOnce) {
    failedOnce = true;
    res.writeHead(500).end();
    return;
  }
  res.writeHead(200).end();
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://localhost:${port}`);
    if (req.method === 'POST' && url.pathname === '/webhook') {
      await handleWebhook(req, res, url);
      return;
    }
    if (req.method === 'GET' && url.pathname === '/return') {
      append(returnFile, {
        receivedAt: new Date().toISOString(),
        query: redact(Object.fromEntries(url.searchParams)),
      });
      log('spike.receiver.return_received');
      res.writeHead(200, { 'Content-Type': 'text/html' }).end('<p>captured</p>');
      return;
    }
    res.writeHead(404).end();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    res.writeHead(500).end();
  }
});

server.listen(port, () => log('spike.receiver.listening', { port, failFirst }));
