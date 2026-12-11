import { createHash, randomUUID } from 'node:crypto';

const submissions = new Map();
const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const labels = { whatsapp: 'WhatsApp', phone: 'Llamada telefónica', email: 'Correo electrónico' };
const escapeHtml = value => value.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

function send(res, status, message) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify({ message }));
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (Buffer.byteLength(body) > 16000) throw new Error('BODY_SIZE');
  }
  return JSON.parse(body);
}

async function saveRequest(method, reference, values) {
  const url = new URL('/rest/v1/domora_demo_requests', process.env.SUPABASE_URL);
  url.searchParams.set('select', 'id');
  if (method === 'PATCH') url.searchParams.set('id', `eq.${reference}`);
  const response = await fetch(url, {
    method,
    headers: {
      apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: JSON.stringify(values),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error('REQUEST_STORAGE_FAILED');
  const records = await response.json();
  if (!Array.isArray(records) || records.length !== 1 || records[0].id !== reference) throw new Error('REQUEST_STORAGE_FAILED');
}

export default async function demo(req, res) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return send(res, 405, 'Método no permitido.'); }
  const origin = req.headers.origin;
  const allowed = new Set([process.env.SITE_ORIGIN || 'https://www.domora.cc', 'https://domora.cc']);
  if (process.env.NODE_ENV !== 'production') { allowed.add('http://localhost:3000'); allowed.add(`http://localhost:${process.env.PORT || 3000}`); }
  if (!origin || !allowed.has(origin)) return send(res, 403, 'Solicitud no permitida.');
  if (!req.headers['content-type']?.startsWith('application/json')) return send(res, 415, 'Formato de solicitud no permitido.');
  let data;
  try { data = await readBody(req); } catch { return send(res, 400, 'La solicitud no es válida.'); }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return send(res, 400, 'La solicitud no es válida.');
  if (data.website) return send(res, 400, 'No pudimos procesar la solicitud.');
  const limits = { name: 120, company: 160, email: 254, phone: 30, preference: 12, notes: 3000 };
  const fields = {};
  for (const [key, max] of Object.entries(limits)) {
    const value = data[key] ?? '';
    if (typeof value !== 'string' || value.length > max || (key !== 'notes' && /[\r\n\0]/.test(value))) return send(res, 400, 'Revisa los datos del formulario.');
    fields[key] = value.trim();
  }
  if (!fields.name || !fields.company || !emailPattern.test(fields.email) || !/^[+\d\s().-]{7,30}$/.test(fields.phone) || fields.phone.replace(/\D/g, '').length < 7 || !Object.hasOwn(labels, fields.preference)) return send(res, 400, 'Completa los datos de contacto y elige cómo prefieres que te contactemos.');
  const required = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'];
  if (required.some(key => !process.env[key])) return send(res, 503, 'El formulario estará disponible próximamente. Por favor, intenta de nuevo más tarde.');
  const now = Date.now();
  for (const [key, record] of submissions) if (record.expires < now) submissions.delete(key);
  // Local anti-abuse protection. A distributed host needs a shared rate limiter.
  const emailKey = createHash('sha256').update(fields.email.toLowerCase()).digest('hex');
  const addressKey = createHash('sha256').update(req.socket?.remoteAddress || 'unknown').digest('hex');
  if (submissions.has(emailKey) || submissions.has(addressKey)) return send(res, 429, 'Espera un minuto antes de enviar otra solicitud.');
  if (submissions.size > 10000) return send(res, 429, 'Hay muchas solicitudes en este momento. Intenta de nuevo más tarde.');
  submissions.set(emailKey, { expires: now + 60000 }); submissions.set(addressKey, { expires: now + 60000 });
  const reference = randomUUID();
  try {
    await saveRequest('POST', reference, { id: reference, ...fields });
  } catch {
    console.error('demo_storage_failed', { reference });
    submissions.delete(emailKey); submissions.delete(addressKey);
    return send(res, 502, 'No pudimos registrar tu solicitud. Tus datos siguen en el formulario para que puedas intentarlo de nuevo.');
  }
  let transport;
  let internalStatus = 'failed';
  let confirmationStatus = 'failed';
  try {
    if (['SMTP_HOST', 'SMTP_USER', 'SMTP_PASSWORD'].some(key => !process.env[key])) throw new Error('SMTP_NOT_CONFIGURED');
    const { default: nodemailer } = await import('nodemailer');
    const port = Number(process.env.SMTP_PORT || 465);
    const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465;
    transport = nodemailer.createTransport({ host: process.env.SMTP_HOST, port, secure, requireTLS: !secure, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }, connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000, disableFileAccess: true, disableUrlAccess: true });
    const from = { name: 'Domora', address: process.env.MAIL_FROM || 'contacto@domora.cc' };
    const text = `Nueva solicitud de demo Domora\n\nNombre: ${fields.name}\nEmpresa o residencial: ${fields.company}\nCorreo: ${fields.email}\nTeléfono: ${fields.phone}\nPreferencia: ${labels[fields.preference]}\n\nNotas:\n${fields.notes || 'Sin notas'}\n\nReferencia: ${reference}`;
    try {
      const internal = await transport.sendMail({ from, to: process.env.DEMO_TO || 'gestion@bisalom.com', cc: process.env.DEMO_CC || 'contacto@domora.cc,contacto@binai.pro', replyTo: { name: fields.name, address: fields.email }, subject: 'Nueva solicitud de demostración · Domora', text, html: `<div style="font-family:Arial,sans-serif;color:#1d3348;max-width:620px"><h1 style="color:#087da4">Solicitud de demo</h1><pre style="font-family:Arial,sans-serif;white-space:pre-wrap;line-height:1.7">${escapeHtml(text)}</pre></div>` });
      internalStatus = internal.accepted.length ? (internal.rejected.length ? 'partial' : 'accepted') : 'failed';
      if (internalStatus !== 'accepted') console.error('demo_internal_incomplete', { reference });
    } catch {
      console.error('demo_internal_failed', { reference });
    }
    const confirmation = await transport.sendMail({ from, to: fields.email, replyTo: from.address, subject: 'Recibimos tu solicitud de demo · Domora', text: `Hola, ${fields.name}.\n\nTu solicitud de demostración de Domora quedó registrada. Nos pondremos en contacto contigo a la brevedad posible por ${labels[fields.preference]}.\n\nGracias por dar el primer paso hacia una comunidad mejor conectada.\n\nDomora\nTu hogar, seguro y tranquilo.\n${from.address}\nReferencia: ${reference}`, html: `<div style="font-family:Arial,sans-serif;color:#1d3348;max-width:560px;line-height:1.7"><h1 style="color:#087da4">Gracias por tu interés en Domora.</h1><p>Hola, ${escapeHtml(fields.name)}.</p><p>Tu solicitud de demostración quedó registrada. Nos pondremos en contacto contigo a la brevedad posible por ${labels[fields.preference]}.</p><p>Gracias por dar el primer paso hacia una comunidad mejor conectada.</p><p><strong>Domora</strong><br>Tu hogar, seguro y tranquilo.</p><small>Referencia: ${reference}</small></div>` });
    confirmationStatus = confirmation.accepted.length ? 'accepted' : 'failed';
    if (confirmationStatus !== 'accepted') console.error('demo_confirmation_failed', { reference });
  } catch {
    console.error('demo_delivery_failed', { reference });
  } finally { transport?.close(); }
  try {
    await saveRequest('PATCH', reference, { internal_email_status: internalStatus, confirmation_email_status: confirmationStatus });
  } catch {
    // The request is already stored; do not ask the visitor to submit it again.
    console.error('demo_email_status_update_failed', { reference });
  }
  if (confirmationStatus === 'accepted') return send(res, 200, 'Tu solicitud quedó registrada. Nos pondremos en contacto contigo a la brevedad posible. También te enviamos una confirmación por correo.');
  return send(res, 200, 'Tu solicitud quedó registrada y nos pondremos en contacto a la brevedad. No fue posible enviar la confirmación por correo.');
}
