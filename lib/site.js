const http = require('http');
const https = require('https');
const net = require('net');
const tls = require('tls');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { URL, URLSearchParams } = require('url');

const store=require('./store');
const PORT=3000;
if(process.env.VERCEL)process.env.COOKIE_SECURE='true';
const MAX_BODY = 55 * 1024 * 1024; // 55MB for PDF uploads as base64

function nowIso() { return new Date().toISOString(); }
function readDb(){return store.state().db;}
function writeDb(db){db.updatedAt=nowIso();store.state().db=db;store.state().dirty=true;}

function audit(db, user, action, meta = {}) {
  db.audit = db.audit || [];
  db.audit.unshift({ id: crypto.randomUUID(), at: nowIso(), userId: user ? user.id : null, email: user ? user.email : null, action, meta });
  db.audit = db.audit.slice(0, 500);
}

function sha256(v) { return crypto.createHash('sha256').update(String(v)).digest('hex'); }
function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.pbkdf2Sync(String(password), salt, 120000, 32, 'sha256').toString('hex');
  return `pbkdf2$${salt}$${hash}`;
}
function verifyPassword(password, stored) {
  if (!stored || !stored.startsWith('pbkdf2$')) return false;
  const [, salt, expected] = stored.split('$');
  const actual = crypto.pbkdf2Sync(String(password), salt, 120000, 32, 'sha256').toString('hex');
  return crypto.timingSafeEqual(Buffer.from(actual, 'hex'), Buffer.from(expected, 'hex'));
}

function ensureAdmin() {
  const db = readDb();
  db.users = db.users || [];
  const adminEmail = process.env.ADMIN_EMAIL.trim().toLowerCase();
  const existingAdmin = db.users.find(u => u.role === 'admin');
  if (!existingAdmin) {
    if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) throw new Error('Create .env first. See SETUP.txt');
    db.users.push({
      id: crypto.randomUUID(),
      email: adminEmail,
      name: process.env.ADMIN_NAME || 'Brexor Owner',
      role: 'admin',
      provider: 'password',
      passwordHash: hashPassword(process.env.ADMIN_PASSWORD),
      createdAt: nowIso(),
      updatedAt: nowIso(),
      active: true,
    });
    writeDb(db);
  }
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  header.split(';').forEach(part => {
    const [k, ...rest] = part.trim().split('=');
    if (!k) return;
    out[k] = decodeURIComponent(rest.join('='));
  });
  return out;
}

function setCookie(res, name, value, opts = {}) {
  const parts = [`${name}=${encodeURIComponent(value)}`];
  parts.push(`Path=${opts.path || '/'}`);
  parts.push(`SameSite=${opts.sameSite || 'Lax'}`);
  if (opts.httpOnly !== false) parts.push('HttpOnly');
  if (opts.maxAge !== undefined) parts.push(`Max-Age=${opts.maxAge}`);
  if (opts.secure || process.env.COOKIE_SECURE === 'true') parts.push('Secure');
  const current = res.getHeader('Set-Cookie');
  if (current) res.setHeader('Set-Cookie', Array.isArray(current) ? current.concat(parts.join('; ')) : [current, parts.join('; ')]);
  else res.setHeader('Set-Cookie', parts.join('; '));
}

function clearCookie(res, name) { setCookie(res, name, '', { maxAge: 0 }); }

function clearSessionCookie(req, res) {
  try {
    const cookies = parseCookies(req);
    const tokenHash = cookies.brexor_session ? sha256(cookies.brexor_session) : '';
    if (tokenHash) {
      const db = readDb();
      db.sessions = (db.sessions || []).filter(s => s.tokenHash !== tokenHash);
      writeDb(db);
    }
  } catch (err) { console.warn('Session clear failed:', err.message); }
  clearCookie(res, 'brexor_session');
}

function publicUser(user) {
  if (!user) return null;
  return { id: user.id, email: user.email, name: user.name, role: user.role, provider: user.provider }; // v13: no user-wide discounts
}

function getUserFromRequest(req) {
  const cookies = parseCookies(req);
  const token = cookies.brexor_session;
  if (!token) return null;
  const tokenHash = sha256(token);
  const db = readDb();
  const session = (db.sessions || []).find(s => s.tokenHash === tokenHash && new Date(s.expiresAt).getTime() > Date.now());
  if (!session) return null;
  const user = (db.users || []).find(u => u.id === session.userId && u.active !== false);
  return user || null;
}

function createSession(res, db, user) {
  const token = crypto.randomBytes(32).toString('hex');
  db.sessions = db.sessions || [];
  db.sessions.push({ id: crypto.randomUUID(), userId: user.id, tokenHash: sha256(token), createdAt: nowIso(), expiresAt: new Date(Date.now() + 30 * 86400 * 1000).toISOString() });
  db.sessions = db.sessions.filter(s => new Date(s.expiresAt).getTime() > Date.now()).slice(-1000);
  writeDb(db);
  setCookie(res, 'brexor_session', token, { maxAge: 30 * 86400 });
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(body), 'Cache-Control': 'no-store' });
  res.end(body);
}
function sendText(res, status, text, contentType = 'text/plain; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': contentType, 'Content-Length': Buffer.byteLength(text) });
  res.end(text);
}
function redirect(res, location) { res.writeHead(302, { Location: location }); res.end(); }

function parseBody(req) {
  if(req.body!==undefined && req.body!==null){
    if(Buffer.isBuffer(req.body)||typeof req.body==='string')return JSON.parse(String(req.body)||'{}');
    return req.body;
  }
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', chunk => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) return resolve({});
      const type = req.headers['content-type'] || '';
      try {
        if (type.includes('application/json')) return resolve(JSON.parse(raw));
        if (type.includes('application/x-www-form-urlencoded')) return resolve(Object.fromEntries(new URLSearchParams(raw)));
        return resolve({ raw });
      } catch (err) { reject(err); }
    });
    req.on('error', reject);
  });
}

function sanitizeFileName(name) {
  const ext = path.extname(name || '').toLowerCase().slice(0, 12);
  const base = path.basename(name || 'file', ext).replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90) || 'file';
  return `${Date.now()}-${base}${ext}`;
}
function parseDataUrl(dataUrl) {
  const match = String(dataUrl || '').match(/^data:([^;]+);base64,(.*)$/);
  if (!match) throw new Error('Invalid dataUrl');
  return { mime: match[1], buffer: Buffer.from(match[2], 'base64') };
}

function getPublicBootstrap(db) {
  return {
    settings: db.settings || {},
    products: (db.products || []).filter(p => p.status !== 'draft'),
    documents: (db.documents || []).filter(d => d.public !== false),
    categories: db.categories || (db.settings && db.settings.categories) || {},
    generatedAt: nowIso()
  };
}


function getBaseUrl(req) {
  const configured = process.env.PUBLIC_BASE_URL || '';
  if (configured) return configured.replace(/\/$/, '');
  const proto = (req && req.headers['x-forwarded-proto']) || 'http';
  const host = (req && req.headers.host) || `localhost:${PORT}`;
  return `${proto}://${host}`.replace(/\/$/, '');
}

function maskSecret(value) {
  if (!value) return '';
  const s = String(value);
  if (s.length <= 10) return 'configured';
  return `${s.slice(0, 6)}...${s.slice(-4)}`;
}

function oauthStatus(req) {
  const baseUrl = getBaseUrl(req);
  return {
    configured: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
    publicBaseUrl: baseUrl,
    redirectUri: `${baseUrl}/auth/google/callback`,
    clientId: maskSecret(process.env.GOOGLE_CLIENT_ID),
    clientSecret: process.env.GOOGLE_CLIENT_SECRET ? 'configured' : '',
    adminGoogleEmails: (process.env.ADMIN_GOOGLE_EMAILS || process.env.ADMIN_EMAIL || '').split(',').map(x => x.trim()).filter(Boolean)
  };
}

function adminViewDb(db, req) {
  return {
    settings: db.settings || {},
    categories: db.categories || {},
    products: db.products || [],
    documents: db.documents || [],
    leads: db.leads || [],
    media: db.media || [],
    users: (db.users || []).map(u => ({
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role,
      provider: u.provider,
      active: u.active !== false,
      createdAt: u.createdAt,
      updatedAt: u.updatedAt,
      googleConnected: Boolean(u.googleSub),
      // v13: discountPercent is intentionally not exposed as a user/global setting.
    })),
    audit: (db.audit || []).slice(0, 200).map(a => ({ id:a.id, at:a.at, email:a.email, action:a.action, meta:a.meta })),
    oauth: oauthStatus(req),
    updatedAt: db.updatedAt,
    createdAt: db.createdAt
  };
}

function requireAuth(req, res) {
  const user = getUserFromRequest(req);
  if (!user) { sendJson(res, 401, { ok:false, error:'auth_required' }); return null; }
  return user;
}
function requireAdmin(req, res) {
  const user = requireAuth(req, res);
  if (!user) return null;
  if (user.role !== 'admin') { sendJson(res, 403, { ok:false, error:'admin_required' }); return null; }
  return user;
}

function csvEscape(value) {
  const v = value == null ? '' : String(value);
  return '"' + v.replace(/"/g, '""') + '"';
}
function leadsToCsv(leads) {
  const headers = ['createdAt','updatedAt','id','status','type','name','phone','email','company','city','product','language','message'];
  const rows = [headers.map(csvEscape).join(',')];
  for (const l of leads) rows.push(headers.map(h => csvEscape(l[h])).join(','));
  return rows.join('\n');
}



function smtpTimeoutMs() {
  const n = Number(process.env.SMTP_TIMEOUT_MS || 20000);
  return Number.isFinite(n) && n >= 3000 ? n : 20000;
}
function boolEnv(name, fallback = false) {
  const v = process.env[name];
  if (v == null || v === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(v).trim().toLowerCase());
}
function smtpRead(socket) {
  return new Promise((resolve, reject) => {
    let data = '';
    let finished = false;
    const timer = setTimeout(() => {
      if (finished) return;
      finished = true;
      cleanup();
      reject(new Error(`smtp_timeout after ${smtpTimeoutMs()}ms${data ? ': ' + data.trim().slice(-500) : ''}`));
    }, smtpTimeoutMs());
    function cleanup() {
      clearTimeout(timer);
      socket.off('data', onData);
      socket.off('error', onError);
      socket.off('close', onClose);
    }
    function onError(err) {
      if (finished) return;
      finished = true;
      cleanup();
      reject(err);
    }
    function onClose() {
      if (finished) return;
      finished = true;
      cleanup();
      reject(new Error(`smtp_socket_closed${data ? ': ' + data.trim().slice(-500) : ''}`));
    }
    function onData(chunk) {
      data += chunk.toString('utf8');
      const lines = data.replace(/\r/g, '').split('\n').filter(Boolean);
      if (lines.length && /^\d{3} /.test(lines[lines.length - 1])) {
        finished = true;
        cleanup();
        const code = Number(lines[lines.length - 1].slice(0, 3));
        resolve({ code, data });
      }
    }
    socket.on('data', onData);
    socket.once('error', onError);
    socket.once('close', onClose);
  });
}
async function smtpCommand(socket, command, okCodes = []) {
  if (command) socket.write(command + '\r\n');
  const resp = await smtpRead(socket);
  if (okCodes.length && !okCodes.includes(resp.code)) throw new Error(`SMTP ${command || 'read'} failed: ${resp.data.trim()}`);
  return resp;
}
function waitForSocket(socket, eventName) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => cleanup(new Error(`${eventName}_timeout after ${smtpTimeoutMs()}ms`)), smtpTimeoutMs());
    function done() { cleanup(); resolve(); }
    function fail(err) { cleanup(err || new Error(`${eventName}_failed`)); }
    function cleanup(err) {
      clearTimeout(timer);
      socket.off(eventName, done);
      socket.off('error', fail);
      if (err) reject(err);
    }
    socket.once(eventName, done);
    socket.once('error', fail);
  });
}
function headerSafe(v) { return String(v || '').replace(/[\r\n]+/g, ' ').slice(0, 220); }
function mailDate() { return new Date().toUTCString(); }
function encodeSubject(s) { return '=?UTF-8?B?' + Buffer.from(String(s || ''), 'utf8').toString('base64') + '?='; }
function extractEmailAddress(value) {
  const s = String(value || '').trim();
  const angle = s.match(/<([^<>\s]+@[^<>\s]+)>/);
  if (angle) return angle[1];
  const plain = s.match(/[^\s<>;,]+@[^\s<>;,]+/);
  return plain ? plain[0] : '';
}
function smtpHeloName(from, host) {
  const configured = String(process.env.SMTP_HELO || '').trim();
  if (configured) return configured.replace(/[^a-zA-Z0-9.-]/g, '').slice(0, 120) || 'localhost';
  const email = extractEmailAddress(from);
  const domain = email.includes('@') ? email.split('@').pop() : '';
  return domain || host || 'localhost';
}
function smtpTlsOptions(host, socket) {
  return {
    socket,
    host: socket ? undefined : host,
    port: socket ? undefined : Number(process.env.SMTP_PORT || 465),
    servername: process.env.SMTP_SERVERNAME || host,
    rejectUnauthorized: process.env.SMTP_TLS_REJECT_UNAUTHORIZED === 'false' ? false : true,
  };
}
async function smtpAuth(socket, user, pass, ehloData) {
  if (!user || !pass) return;
  const authLine = String(ehloData || '').split(/\r?\n/).find(line => /AUTH/i.test(line)) || '';
  const hasPlain = /\bPLAIN\b/i.test(authLine);
  const hasLogin = /\bLOGIN\b/i.test(authLine);
  if (hasPlain && !hasLogin) {
    const token = Buffer.from(`\0${user}\0${pass}`).toString('base64');
    await smtpCommand(socket, `AUTH PLAIN ${token}`, [235]);
    return;
  }
  await smtpCommand(socket, 'AUTH LOGIN', [334]);
  await smtpCommand(socket, Buffer.from(user).toString('base64'), [334]);
  await smtpCommand(socket, Buffer.from(pass).toString('base64'), [235]);
}
async function sendSmtpMail({ to, subject, text, replyTo }) {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const notifyTo = to || process.env.ADMIN_NOTIFY_EMAIL || process.env.ADMIN_EMAIL;
  if (!host || !notifyTo) return false;
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE !== 'false';
  const starttls = !secure && (boolEnv('SMTP_STARTTLS', port === 587) || String(process.env.SMTP_STARTTLS || '').toLowerCase() === 'required');
  const from = process.env.SMTP_FROM || user || process.env.ADMIN_EMAIL || 'no-reply@brexor.local';
  const envelopeFrom = extractEmailAddress(from) || extractEmailAddress(user) || extractEmailAddress(process.env.ADMIN_EMAIL) || 'no-reply@brexor.local';
  let socket = secure ? tls.connect(smtpTlsOptions(host)) : net.connect({ host, port });
  socket.setEncoding('utf8');
  await waitForSocket(socket, secure ? 'secureConnect' : 'connect');
  await smtpCommand(socket, '', [220]);
  let ehlo = await smtpCommand(socket, `EHLO ${smtpHeloName(from, host)}`, [250]);
  if (starttls) {
    await smtpCommand(socket, 'STARTTLS', [220]);
    socket = tls.connect(smtpTlsOptions(host, socket));
    socket.setEncoding('utf8');
    await waitForSocket(socket, 'secureConnect');
    ehlo = await smtpCommand(socket, `EHLO ${smtpHeloName(from, host)}`, [250]);
  }
  await smtpAuth(socket, user, pass, ehlo.data);
  await smtpCommand(socket, `MAIL FROM:<${headerSafe(envelopeFrom)}>`, [250]);
  const recipients = String(notifyTo).split(',').map(x => extractEmailAddress(x) || x.trim()).filter(Boolean);
  for (const rcpt of recipients) await smtpCommand(socket, `RCPT TO:<${headerSafe(rcpt)}>`, [250, 251]);
  await smtpCommand(socket, 'DATA', [354]);
  const body = String(text || '').replace(/\r?\n/g, '\r\n').replace(/^\./gm, '..');
  const replyEmail = extractEmailAddress(replyTo);
  const msgIdDomain = envelopeFrom.includes('@') ? envelopeFrom.split('@').pop() : (host || 'brexor.local');
  const headers = [
    `From: ${headerSafe(from)}`,
    `To: ${headerSafe(notifyTo)}`,
    `Subject: ${encodeSubject(subject)}`,
    `Date: ${mailDate()}`,
    `Message-ID: <${crypto.randomUUID()}@${headerSafe(msgIdDomain)}>`
  ];
  if (replyEmail) headers.push(`Reply-To: ${headerSafe(replyEmail)}`);
  headers.push('MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: 8bit', '', body, '.', '');
  socket.write(headers.join('\r\n'));
  await smtpCommand(socket, '', [250]);
  try { await smtpCommand(socket, 'QUIT', [221]); } catch (_) {}
  socket.end();
  return true;
}
function formatLeadForEmail(lead) {
  const cart = Array.isArray(lead.cartItems) && lead.cartItems.length
    ? lead.cartItems.map(x => `- ${x.name || x.productId}: ${x.qty}`).join('\n')
    : '';
  return [
    'Вам поступил новый заказ / новая заявка Brexor.',
    '',
    `ID: ${lead.id}`,
    `Дата: ${lead.createdAt}`,
    `Статус: ${lead.status}`,
    `Имя: ${lead.name}`,
    `Телефон: ${lead.phone}`,
    `Email: ${lead.email}`,
    `Компания: ${lead.company}`,
    `Город / адрес: ${lead.city}`,
    `Продукт: ${lead.product}`,
    cart ? '\nВыбранные товары:\n' + cart : '',
    lead.message ? '\nСообщение:\n' + lead.message : '',
    '',
    'Откройте админ-панель сайта: /admin'
  ].filter(Boolean).join('\n');
}
async function notifyAdminNewLead(lead) {
  const to=process.env.ADMIN_NOTIFY_EMAIL||process.env.ADMIN_EMAIL;
  let patch;
  try {
    if(!to||!process.env.SMTP_HOST)patch={ok:false,error:'SMTP is not configured'};
    else {
      const sent=await sendSmtpMail({to,subject:'BREXOR '+lead.id,text:formatLeadForEmail(lead),replyTo:lead.email});
      patch={ok:Boolean(sent),to,error:''};
    }
  }catch(e){patch={ok:false,error:String(e.message||e).slice(0,500)};}
  await store.run(true,async()=>{
    const db=readDb(),item=db.leads.find(x=>x.id===lead.id);
    if(item){item.emailNotification={...patch,at:nowIso()};writeDb(db);}
  });
}

async function handleApi(req, res, urlObj) {
  const pathname = urlObj.pathname;
  if (req.method === 'GET' && pathname === '/api/public/bootstrap') return sendJson(res, 200, { ok:true, data:getPublicBootstrap(readDb()) });
  if (req.method === 'GET' && pathname === '/api/me') return sendJson(res, 200, { ok:true, user:publicUser(getUserFromRequest(req)) });
  if (req.method === 'GET' && pathname === '/api/my-orders') {
    const user = requireAuth(req, res); if (!user) return;
    const db = readDb();
    const email = String(user.email || '').trim().toLowerCase();
    const orders = (db.leads || [])
      .filter(l => String(l.email || '').trim().toLowerCase() === email)
      .map(l => ({
        id:l.id, createdAt:l.createdAt, updatedAt:l.updatedAt, status:l.status || 'new', type:l.type || 'request',
        product:l.product, message:l.message, cartItems:l.cartItems || [], cartTotals:l.cartTotals || null,
        discountPercent:Number(l.discountPercent || 0) || 0
      }))
      .sort((a,b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    return sendJson(res, 200, { ok:true, orders });
  }

  if (req.method === 'POST' && pathname === '/api/leads') {
    const body = await parseBody(req);
    const required = ['name','phone'];
    for (const key of required) if (!String(body[key] || '').trim()) return sendJson(res, 400, { ok:false, error:`${key}_required` });
    const lead = {
      id: 'lead-' + Date.now() + '-' + crypto.randomBytes(3).toString('hex'),
      createdAt: nowIso(),
      status:'new',
      type: String(body.type || 'request').slice(0, 60),
      name: String(body.name || '').trim().slice(0, 160),
      email: String(body.email || '').trim().slice(0, 180),
      phone: String(body.phone || '').trim().slice(0, 80),
      company: String(body.company || '').trim().slice(0, 180),
      city: String(body.city || '').trim().slice(0, 180),
      product: String(body.product || '').trim().slice(0, 180),
      language: String(body.language || 'ru').slice(0, 8),
      message: String(body.message || '').trim().slice(0, 5000),
      source: String(body.source || req.headers.referer || '').slice(0, 500),
      consent: Boolean(body.consent),
      userAgent: String(req.headers['user-agent'] || '').slice(0, 300),
    };
    if(lead.type==='dealer'){
      lead.region=String(body.region||'').trim().slice(0,160);
      lead.range=String(body.range||'').trim().slice(0,160);
      lead.volume=String(body.volume||'').trim().slice(0,160);
    }
    if(lead.type==='quote'){
      lead.grade=String(body.grade||'').slice(0,100);
      lead.pack=String(body.pack||'').slice(0,100);
      lead.qty=Math.max(1,Math.floor(Number(body.qty)||1));
    }
    // v13: every request is an independent order/quotation document.
    // Do not inherit or accept any user-wide discounts, prices, or totals from the client side.
    lead.discountPercent = 0;
    if (Array.isArray(body.cartItems)) {
      lead.cartItems = body.cartItems.slice(0, 200).map(x => ({
        productId: String(x.productId || '').slice(0, 120),
        slug: String(x.slug || '').slice(0, 160),
        grade: String(x.grade || '').slice(0, 100),
        pack: String(x.pack || '').slice(0, 100),
        name: String(x.name || '').slice(0, 220),
        category: String(x.category || '').slice(0, 160),
        qty: Math.max(1, Number(x.qty || 1)),
      }));
      lead.cartTotals = null;
    }
    const db = readDb();
    db.leads = db.leads || [];
    db.leads.unshift(lead);
    audit(db, null, 'lead_created', { leadId: lead.id });
    writeDb(db);
    store.state().after.push(()=>notifyAdminNewLead(lead));
    if(process.env.LEAD_WEBHOOK_URL)store.state().after.push(()=>fetch(process.env.LEAD_WEBHOOK_URL,{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({event:'brexor.lead.created',lead}),signal:AbortSignal.timeout(10000)
    }));
    return sendJson(res, 200, { ok:true, id:lead.id, message:'lead_saved' });
  }

  if (req.method === 'POST' && pathname === '/api/register') {
    const body = await parseBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!/^\S+@\S+\.\S+$/.test(email)) return sendJson(res, 400, { ok:false, error:'email_invalid' });
    if (password.length < 8) return sendJson(res, 400, { ok:false, error:'password_min_8' });
    const db = readDb();
    if ((db.users || []).some(u => u.email === email)) return sendJson(res, 409, { ok:false, error:'user_exists' });
    const user = { id:crypto.randomUUID(), email, name:String(body.name || email).slice(0,120), role:'user', provider:'password', passwordHash:hashPassword(password), active:true, createdAt:nowIso(), updatedAt:nowIso() };
    db.users.push(user); audit(db, user, 'user_registered'); createSession(res, db, user);
    return sendJson(res, 200, { ok:true, user:publicUser(user) });
  }

  if (req.method === 'POST' && pathname === '/api/login') {
    const body = await parseBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    const db = readDb();
    const user = (db.users || []).find(u => u.email === email && u.active !== false);
    if (!user || !verifyPassword(String(body.password || ''), user.passwordHash)) return sendJson(res, 401, { ok:false, error:'bad_credentials' });
    audit(db, user, 'user_login'); createSession(res, db, user);
    return sendJson(res, 200, { ok:true, user:publicUser(user) });
  }

  if (req.method === 'POST' && pathname === '/api/logout') {
    clearSessionCookie(req, res);
    return sendJson(res, 200, { ok:true });
  }

  if (req.method === 'GET' && pathname === '/api/admin/data') {
    const user = requireAdmin(req, res); if (!user) return;
    const db = readDb();
    return sendJson(res, 200, { ok:true, data:adminViewDb(db, req), user:publicUser(user) });
  }
  if (req.method === 'GET' && pathname === '/api/admin/oauth-status') {
    const user = requireAdmin(req, res); if (!user) return;
    return sendJson(res, 200, { ok:true, oauth:oauthStatus(req) });
  }
  if (req.method === 'POST' && pathname === '/api/admin/test-email') {
    const user = requireAdmin(req, res); if (!user) return;
    const to = process.env.ADMIN_NOTIFY_EMAIL || process.env.ADMIN_EMAIL;
    if (!to || !process.env.SMTP_HOST) return sendJson(res, 400, { ok:false, error:'smtp_not_configured' });
    try {
      await sendSmtpMail({
        to,
        subject:'Проверка уведомлений Brexor',
        text:[
          'Это тестовое письмо с сайта Brexor.',
          '',
          `Дата: ${nowIso()}`,
          `Администратор: ${user.email}`,
          '',
          'Если вы видите это письмо, SMTP-уведомления настроены правильно.'
        ].join('\n')
      });
      return sendJson(res, 200, { ok:true, message:'test_email_sent', to });
    } catch (err) {
      console.warn('Admin test email failed:', err.message);
      return sendJson(res, 500, { ok:false, error:'smtp_send_failed', details:String(err.message || err).slice(0, 700) });
    }
  }
  if (req.method === 'GET' && pathname === '/api/admin/leads.csv') {
    const user = requireAdmin(req, res); if (!user) return;
    const db = readDb();
    const csv = leadsToCsv(db.leads || []);
    res.writeHead(200, { 'Content-Type':'text/csv; charset=utf-8', 'Content-Disposition':'attachment; filename="brexor-leads.csv"' });
    return res.end('\uFEFF' + csv);
  }

  if (req.method === 'POST' && pathname === '/api/admin/lead-status') {
    const user = requireAdmin(req, res); if (!user) return;
    const body = await parseBody(req);
    const db = readDb();
    const lead = (db.leads || []).find(l => l.id === body.id);
    if (!lead) return sendJson(res, 404, { ok:false, error:'not_found' });
    lead.status = String(body.status || 'new').slice(0, 60);
    lead.updatedAt = nowIso();
    audit(db, user, 'lead_status', { leadId: lead.id, status: lead.status });
    writeDb(db);
    return sendJson(res, 200, { ok:true, lead });
  }

  if (req.method === 'DELETE' && pathname.startsWith('/api/admin/leads/')) {
    const user = requireAdmin(req, res); if (!user) return;
    const id = decodeURIComponent(pathname.split('/').pop());
    const db = readDb();
    const before = (db.leads || []).length;
    db.leads = (db.leads || []).filter(l => l.id !== id);
    if (db.leads.length === before) return sendJson(res, 404, { ok:false, error:'not_found' });
    audit(db, user, 'lead_deleted', { leadId:id });
    writeDb(db);
    return sendJson(res, 200, { ok:true });
  }

  if (req.method === 'POST' && pathname === '/api/admin/products') {
    const user = requireAdmin(req, res); if (!user) return;
    const body = await parseBody(req);
    if (!body.product || !body.product.name) return sendJson(res, 400, { ok:false, error:'product_required' });
    const db = readDb();
    const p = body.product;
    p.id = p.id || slugifyForServer(p.name.ru || p.name.en || p.name.tr || 'product');
    p.slug = p.slug || p.id;
    p.updatedAt = nowIso();
    db.products = db.products || [];
    const idx = db.products.findIndex(x => x.id === p.id);
    if (idx >= 0) db.products[idx] = { ...db.products[idx], ...p };
    else db.products.unshift({ ...p, createdAt:nowIso() });
    audit(db, user, idx >= 0 ? 'product_updated' : 'product_created', { productId:p.id });
    writeDb(db);
    return sendJson(res, 200, { ok:true, product:p });
  }
  if (req.method === 'DELETE' && pathname.startsWith('/api/admin/products/')) {
    const user = requireAdmin(req, res); if (!user) return;
    const id = decodeURIComponent(pathname.split('/').pop());
    const db = readDb();
    db.products = (db.products || []).filter(p => p.id !== id);
    audit(db, user, 'product_deleted', { productId:id });
    writeDb(db);
    return sendJson(res, 200, { ok:true });
  }

  if (req.method === 'POST' && pathname === '/api/admin/documents') {
    const user = requireAdmin(req, res); if (!user) return;
    const body = await parseBody(req);
    if (!body.document || !body.document.title || !body.document.fileUrl) return sendJson(res, 400, { ok:false, error:'document_required' });
    const db = readDb();
    const d = body.document;
    d.id = d.id || 'doc-' + crypto.randomUUID();
    d.updatedAt = nowIso();
    db.documents = db.documents || [];
    const idx = db.documents.findIndex(x => x.id === d.id);
    if (idx >= 0) db.documents[idx] = { ...db.documents[idx], ...d };
    else db.documents.unshift({ ...d, createdAt:nowIso() });
    audit(db, user, idx >= 0 ? 'document_updated' : 'document_created', { documentId:d.id });
    writeDb(db);
    return sendJson(res, 200, { ok:true, document:d });
  }
  if (req.method === 'DELETE' && pathname.startsWith('/api/admin/documents/')) {
    const user = requireAdmin(req, res); if (!user) return;
    const id = decodeURIComponent(pathname.split('/').pop());
    const db = readDb();
    db.documents = (db.documents || []).filter(d => d.id !== id);
    audit(db, user, 'document_deleted', { documentId:id });
    writeDb(db);
    return sendJson(res, 200, { ok:true });
  }


  if (req.method === 'POST' && pathname === '/api/admin/lead-discount') {
    const user = requireAdmin(req, res); if (!user) return;
    const body = await parseBody(req);
    const db = readDb();
    const lead = (db.leads || []).find(l => l.id === body.leadId || l.id === body.id);
    if (!lead) return sendJson(res, 404, { ok:false, error:'lead_not_found' });
    const percent = Math.max(0, Math.min(100, Number(body.discountPercent || 0)));
    lead.discountPercent = Number(percent.toFixed(2));
    lead.updatedAt = nowIso();
    audit(db, user, 'lead_discount_updated', { leadId: lead.id, email: lead.email || '', discountPercent: lead.discountPercent });
    writeDb(db);
    return sendJson(res, 200, { ok:true, lead });
  }


  if (req.method === 'POST' && pathname === '/api/admin/user-discount') {
    const user = requireAdmin(req, res); if (!user) return;
    return sendJson(res, 400, { ok:false, error:'user_discounts_disabled_order_discounts_only' });
  }

  if (req.method === 'POST' && pathname === '/api/admin/settings') {
    const user = requireAdmin(req, res); if (!user) return;
    const body = await parseBody(req);
    const db = readDb();
    db.settings = deepMerge(db.settings || {}, body.settings || {});
    db.settings.updatedAt = nowIso();
    audit(db, user, 'settings_updated');
    writeDb(db);
    return sendJson(res, 200, { ok:true, settings:db.settings });
  }

  if(req.method==='POST'&&pathname==='/api/admin/upload-part'){
    const user=requireAdmin(req,res);if(!user)return;
    await store.part(user.id,await parseBody(req));
    return sendJson(res,200,{ok:true});
  }
  if (req.method === 'POST' && pathname === '/api/admin/upload') {
    const user = requireAdmin(req, res); if (!user) return;
    const body = await parseBody(req);
    const { mime, buffer } = body.batch ? await store.assemble(user.id,body) : parseDataUrl(body.dataUrl);
    const kind = body.kind === 'documents' ? 'documents' : 'images';
    const fileName = sanitizeFileName(body.fileName || (kind === 'images' ? 'image.webp' : 'document.pdf'));
    const url = `/uploads/${kind}/${fileName}`;
    const types={'.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.pdf':'application/pdf','.docx':'application/vnd.openxmlformats-officedocument.wordprocessingml.document','.csv':'text/csv','.txt':'text/plain','.xlsx':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'};
    const contentType=types[path.extname(fileName)]||'application/octet-stream';
    await store.state().c.query('INSERT INTO brexor_files(url,mime,bytes) VALUES($1,$2,$3)',[url,contentType,buffer]);
    const db = readDb();
    db.media = db.media || [];
    const media = { id:crypto.randomUUID(), kind, url, fileName, mime, title:String(body.title || fileName).slice(0,160), createdAt:nowIso(), uploadedBy:user.id };
    db.media.unshift(media);
    audit(db, user, 'file_uploaded', { url, kind });
    writeDb(db);
    return sendJson(res, 200, { ok:true, media });
  }

  if (req.method === 'DELETE' && pathname.startsWith('/api/admin/media/')) {
    const user = requireAdmin(req, res); if (!user) return;
    const id = decodeURIComponent(pathname.split('/').pop());
    const db = readDb();
    const item = (db.media || []).find(m => m.id === id);
    if (!item) return sendJson(res, 404, { ok:false, error:'not_found' });
    db.media = (db.media || []).filter(m => m.id !== id);
    await store.state().c.query('DELETE FROM brexor_files WHERE url=$1',[item.url]);
    audit(db, user, 'file_deleted', { mediaId:id, url:item.url });
    writeDb(db);
    return sendJson(res, 200, { ok:true });
  }

  return sendJson(res, 404, { ok:false, error:'api_not_found' });
}

function deepMerge(target, source) {
  const out = Array.isArray(target) ? target.slice() : { ...target };
  for (const [k, v] of Object.entries(source || {})) {
    if (v && typeof v === 'object' && !Array.isArray(v) && target && typeof target[k] === 'object' && !Array.isArray(target[k])) out[k] = deepMerge(target[k], v);
    else out[k] = v;
  }
  return out;
}
function slugifyForServer(s) {
  return String(s || 'product').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9а-яё]+/gi, '-').replace(/^-+|-+$/g, '').slice(0,90) || crypto.randomUUID();
}

async function handleGoogle(req, res, urlObj) {
  const baseUrl = getBaseUrl(req);
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = `${baseUrl.replace(/\/$/, '')}/auth/google/callback`;
  if (urlObj.pathname === '/auth/google/switch') {
    clearSessionCookie(req, res);
    clearCookie(res, 'brexor_oauth_state');
    return redirect(res, '/auth/google?switch=1');
  }
  if (urlObj.pathname === '/auth/google') {
    if (!clientId || !clientSecret) return redirect(res, '/login?error=google_not_configured');
    const state = crypto.randomBytes(16).toString('hex');
    const db = readDb();
    db.oauthStates = (db.oauthStates || []).filter(x => new Date(x.expiresAt).getTime() > Date.now());
    db.oauthStates.push({ state, createdAt:nowIso(), expiresAt:new Date(Date.now()+10*60*1000).toISOString() });
    writeDb(db);
    setCookie(res, 'brexor_oauth_state', state, { maxAge:600 });
    const params = new URLSearchParams({ client_id:clientId, redirect_uri:redirectUri, response_type:'code', scope:'openid email profile', state, prompt:'select_account' });
    return redirect(res, `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
  }
  if (urlObj.pathname === '/auth/google/callback') {
    const code = urlObj.searchParams.get('code');
    const state = urlObj.searchParams.get('state');
    const cookies = parseCookies(req);
    const db = readDb();
    const stateOk = state && cookies.brexor_oauth_state === state && (db.oauthStates || []).some(x => x.state === state && new Date(x.expiresAt).getTime() > Date.now());
    if (!stateOk || !code) return redirect(res, '/login?error=google_state');
    if (!clientId || !clientSecret) return redirect(res, '/login?error=google_not_configured');
    try {
      const tokenResp = await fetch('https://oauth2.googleapis.com/token', { method:'POST', headers:{ 'Content-Type':'application/x-www-form-urlencoded' }, body:new URLSearchParams({ code, client_id:clientId, client_secret:clientSecret, redirect_uri:redirectUri, grant_type:'authorization_code' }) });
      if (!tokenResp.ok) throw new Error('token_exchange_failed');
      const tokenData = await tokenResp.json();
      const userInfoResp = await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers:{ Authorization:`Bearer ${tokenData.access_token}` } });
      if (!userInfoResp.ok) throw new Error('userinfo_failed');
      const info = await userInfoResp.json();
      const email = String(info.email || '').toLowerCase();
      if (!email) throw new Error('email_missing');
      const adminEmails = (process.env.ADMIN_GOOGLE_EMAILS || process.env.ADMIN_EMAIL || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
      let user = (db.users || []).find(u => u.email === email);
      if (!user) {
        user = { id:crypto.randomUUID(), email, name:info.name || email, role:adminEmails.includes(email) ? 'admin' : 'user', provider:'google', googleSub:info.sub, active:true, createdAt:nowIso(), updatedAt:nowIso() };
        db.users = db.users || [];
        db.users.push(user);
      } else {
        user.provider = user.provider || 'google';
        user.googleSub = user.googleSub || info.sub;
        if (adminEmails.includes(email)) user.role = 'admin';
        user.updatedAt = nowIso();
      }
      db.oauthStates = (db.oauthStates || []).filter(x => x.state !== state);
      audit(db, user, 'google_login');
      createSession(res, db, user);
      clearCookie(res, 'brexor_oauth_state');
      return redirect(res, user.role === 'admin' ? '/admin' : '/account');
    } catch (err) {
      console.error('Google auth error:', err.message);
      return redirect(res, '/login?error=google_failed');
    }
  }
  return false;
}

const pages = require('../public/assets/js/pages.js');
const siteOrigin = new URL(process.env.SEO_BASE_URL || process.env.PUBLIC_BASE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL?'https://'+process.env.VERCEL_PROJECT_PRODUCTION_URL:'https://milatransit.com')).origin;
function servePage(res, url) {
  const requested = url.searchParams.get('lang');
  const lang = pages.languages.includes(requested) ? requested : 'tr';
  const page = pages.page(getPublicBootstrap(readDb()), url.pathname, lang, siteOrigin);
  const html = fs.readFileSync(path.join(__dirname,'template.html'),'utf8')
    .replace('<html lang="tr">', '<html lang="'+lang+'">')
    .replace('name="site-origin" content="https://milatransit.com"', 'name="site-origin" content="'+siteOrigin+'"')
    .replace('<main id="app" tabindex="-1"></main>',()=>'<main id="app" tabindex="-1">'+page.body+'</main>')
    .replace(/<!-- BREXOR SEO START -->[\s\S]*?<!-- BREXOR SEO END -->/,()=>page.meta);
  res.setHeader('Cache-Control','no-cache');
  return sendText(res,page.status,html,'text/html; charset=utf-8');
}

async function requestHandler(req, res) {
  try {
    const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = urlObj.pathname;

    if (pathname.startsWith('/api/')) return await handleApi(req, res, urlObj);
    if (pathname === '/auth/google' || pathname === '/auth/google/callback' || pathname === '/auth/google/switch') return await handleGoogle(req, res, urlObj);
    if (pathname === '/logout') { clearSessionCookie(req, res); return redirect(res, '/'); }

    if (req.method !== 'GET' && req.method !== 'HEAD') return sendJson(res, 405, { ok:false, error:'method_not_allowed' });

    if(pathname==='/robots.txt')return sendText(res,200,'User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /admin\nDisallow: /account\nSitemap: '+siteOrigin+'/sitemap.xml\n');
    if(pathname==='/favicon.svg')return redirect(res,'/assets/images/favicon.svg');
    if (pathname === '/sitemap.xml') return sendText(res,200,pages.sitemap(getPublicBootstrap(readDb()),siteOrigin),'application/xml; charset=utf-8');
    return servePage(res,urlObj);
  } catch (err) {
    console.error(err);
    return sendJson(res, 500, { ok:false, error:'server_error', message:process.env.NODE_ENV === 'production' ? undefined : err.message });
  }
}

module.exports={requestHandler,ensureAdmin};
