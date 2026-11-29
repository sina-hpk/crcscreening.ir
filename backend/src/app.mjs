import { createServer } from 'node:http';
import { randomUUID, createHash } from 'node:crypto';
import { evaluateSubmission } from './evaluate.mjs';
import { HttpError } from './errors.mjs';

function readJson(request, limit = 16384) {
  if (request.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
    throw new HttpError(415, 'json_required');
  }
  if (Number(request.headers['content-length']) > limit) throw new HttpError(413, 'body_too_large');
  return new Promise((resolve, reject) => {
    const chunks = [];
    let bytes = 0;
    request.on('data', chunk => {
      bytes += chunk.length;
      if (bytes > limit) {
        chunks.length = 0;
        reject(new HttpError(413, 'body_too_large'));
      } else chunks.push(chunk);
    });
    request.on('end', () => {
      if (bytes > limit) return;
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch { reject(new HttpError(400, 'invalid_json')); }
    });
    request.on('error', () => reject(new HttpError(400, 'invalid_body')));
    request.on('aborted', () => reject(new HttpError(400, 'invalid_body')));
  });
}

export function createApp({ repository, platform, logger = console, trustProxy = false }) {
  const rates = new Map();
  const server = createServer(async (request, response) => {
    const requestId = randomUUID();
    request.clientIp=trustProxy?String(request.headers['x-forwarded-for']||request.socket.remoteAddress).split(',')[0].trim():request.socket.remoteAddress;
    response.setHeader('X-Request-Id', requestId);
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Cache-Control', 'no-store');
    const send = (status, body) => {
      response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
      response.end(JSON.stringify(body));
    };
    try {
      const url = new URL(request.url, 'http://localhost');
      if (platform && url.pathname.startsWith('/api/v2/')) {
        if (request.method !== 'GET') {
          const origin = request.headers.origin;
          const allowed = !origin || new URL(origin).host === request.headers.host ||
            (['127.0.0.1','::1','::ffff:127.0.0.1'].includes(request.socket.remoteAddress) && ['http://127.0.0.1:3000','http://localhost:3000'].includes(origin));
          if (!allowed) throw new HttpError(403, 'invalid_origin');
        }
        const key=request.clientIp, now=Date.now();
        if(rates.size>10000)for(const [k,v] of rates)if(now-v.time>60000)rates.delete(k);
        let rate=rates.get(key);if(!rate||now-rate.time>60000){rate={time:now,count:0};rates.set(key,rate);}
        if(++rate.count>600)throw new HttpError(429,'rate_limited');
        const body=['POST','PUT','DELETE'].includes(request.method)?await readJson(request,8000000):{};
        const out=await platform.handle(request,url.pathname.slice(7),body,request.headers.cookie||'');
        for(const [k,v] of Object.entries(out.headers||{}))response.setHeader(k,v);
        if(out.bytes){response.writeHead(out.status);return response.end(Buffer.from(out.bytes));}
        return send(out.status,out.data);
      }
      if (request.method === 'GET' && url.pathname === '/api/v1/health/live') {
        return send(200, { status: 'ok' });
      }
      if (request.method === 'GET' && url.pathname === '/api/v1/health/ready') {
        try { await repository.ready(); }
        catch { throw new HttpError(503, 'not_ready'); }
        return send(200, { status: 'ready' });
      }
      if (request.method === 'GET' && url.pathname === '/api/v1/public/config') {
        const content = await repository.publishedContent();
        const etag = '"' + createHash('sha256').update(JSON.stringify(content)).digest('hex') + '"';
        response.setHeader('ETag', etag);
        response.setHeader('Cache-Control', 'no-cache');
        if (request.headers['if-none-match'] === etag) {
          response.writeHead(304);
          return response.end();
        }
        return send(200, content);
      }
      if (request.method === 'POST' && url.pathname === '/api/v1/screenings/evaluate') {
        return send(200, evaluateSubmission(await readJson(request)));
      }
      throw new HttpError(404, 'not_found');
    } catch (error) {
      if (!(error instanceof HttpError)) logger.error({ requestId, code: 'internal_error' });
      if (!response.destroyed && !response.headersSent) {
        send(error instanceof HttpError ? error.status : 500, {
          error: error instanceof HttpError ? error.code : 'internal_error', requestId,
        });
      }
    }
  });
  server.requestTimeout = 15000;
  server.headersTimeout = 10000;
  server.keepAliveTimeout = 5000;
  server.maxRequestsPerSocket = 100;
  return server;
}
