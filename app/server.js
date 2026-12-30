const http = require('http');
const fs = require('fs');
const path = require('path');
const bot = require('./bot');

const MAX_LENGTH = 500;
const indexHtml = fs.readFileSync(path.join(__dirname, 'public', 'index.html'));

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => (data += chunk));
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

async function handleChat(req, res) {
  let body;
  try {
    body = JSON.parse(await readBody(req));
  } catch {
    return sendJson(res, 400, { error: 'Request body must be valid JSON.' });
  }

  if (!body || typeof body !== 'object') {
    return sendJson(res, 400, { error: 'Request body must be a JSON object.' });
  }

  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (!message) return sendJson(res, 400, { error: 'Message is required.' });
  if (message.length > MAX_LENGTH) {
    return sendJson(res, 400, { error: `Message must be ${MAX_LENGTH} characters or fewer.` });
  }

  try {
    const start = Date.now();
    const { reply, topic } = await bot.getReply(message);
    sendJson(res, 200, { reply, topic, mode: bot.mode(), responseTimeMs: Date.now() - start });
  } catch (err) {
    console.error(err);
    sendJson(res, 502, { error: 'The assistant is unavailable. Please try again.' });
  }
}

function createServer() {
  return http.createServer((req, res) => {
    if (req.method === 'GET' && req.url === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      return res.end(indexHtml);
    }
    if (req.method === 'GET' && req.url === '/api/health') {
      return sendJson(res, 200, { status: 'ok', mode: bot.mode() });
    }
    if (req.method === 'POST' && req.url === '/api/chat') return handleChat(req, res);
    sendJson(res, 404, { error: 'Not found.' });
  });
}

function start(port = Number(process.env.PORT) || 3000) {
  const server = createServer();
  return new Promise((resolve) => server.listen(port, () => resolve(server)));
}

if (require.main === module) {
  start().then((server) => {
    console.log(`ShopEasy chatbot (${bot.mode()} mode) on http://localhost:${server.address().port}`);
  });
}

module.exports = { start, MAX_LENGTH };
