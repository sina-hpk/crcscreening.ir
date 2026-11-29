// Local development only. Production routing is defined in deploy/Caddyfile.
const http = require('node:http');

module.exports = function setupProxy(app) {
  app.use('/api', (request, response) => {
    if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(request.headers.host || '')) {
      response.status(403).json({ error: 'local_access_only' });
      return;
    }
    const upstream = http.request({
      hostname: '127.0.0.1', port: 4000, path: request.originalUrl,
      method: request.method, headers: { ...request.headers, host: '127.0.0.1:4000' },
      timeout: 15000,
    }, incoming => {
      response.writeHead(incoming.statusCode, incoming.headers);
      incoming.pipe(response);
    });
    upstream.on('timeout', () => upstream.destroy());
    upstream.on('error', () => {
      if (!response.headersSent) response.status(502).json({ error: 'api_unavailable' });
      else response.destroy();
    });
    request.on('aborted', () => upstream.destroy());
    request.pipe(upstream);
  });
};
