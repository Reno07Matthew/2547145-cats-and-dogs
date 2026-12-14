const http = require('node:http')
const {readFileSync} = require('node:fs')
const path = require('node:path')
const poll = require('./poll')
const assets = new Map(Object.entries({'/':'index.html','/style.css':'style.css','/poll.js':'poll.js','/cat.jpg':'cat.jpg','/dog.jpg':'dog.jpg'}).map(([url,file]) => [url, {data:readFileSync(path.join(__dirname,'public',file)),type:{'.html':'text/html','.css':'text/css','.js':'application/javascript','.jpg':'image/jpeg'}[path.extname(file)]}]))
function handler(req, res) {
  if (req.url === '/version') return res.end(process.env.APP_VERSION || require('./package.json').version)
  if (req.url === '/health') return res.end('ok')
  if ((req.method === 'GET' && req.url === '/api/poll') ||
      (req.method === 'POST' && ['/api/vote/cats','/api/vote/dogs'].includes(req.url))) return poll(req,res)
  const asset = assets.get(req.url)
  if (asset) {
    res.setHeader('Content-Type',asset.type)
    return res.end(asset.data)
  }
  if (['/cats', '/dogs'].includes(req.url)) return res.end('You chose ' + req.url.slice(1))
  res.writeHead(404)
  res.end()
}
if (require.main === module) http.createServer(handler).listen(3000)
module.exports = handler
