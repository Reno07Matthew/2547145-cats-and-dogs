const http = require('node:http')
const page = '<!doctype html><html lang="en"><meta charset="utf-8"><title>Cats vs Dogs</title><main><h1>Cats vs Dogs</h1><p>Choose your favourite companion.</p><a href="/cats">Cats</a> · <a href="/dogs">Dogs</a></main></html>'
function handler(req, res) {
  if (req.url === '/version') return res.end(process.env.APP_VERSION || '1.1.0')
  if (req.url === '/health') return res.end('ok')
  if (req.url === '/') {
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    return res.end(page)
  }
  if (['/cats', '/dogs'].includes(req.url)) return res.end('You chose ' + req.url.slice(1))
  res.writeHead(404)
  res.end()
}
if (require.main === module) http.createServer(handler).listen(3000)
module.exports = handler
