const http = require('node:http')
http.createServer((req, res) => {
  let data = ''
  req.on('data', chunk => { data += chunk })
  req.on('end', () => {
    const notification = JSON.parse(data)
    for (const alert of notification.alerts) console.log(notification.status, alert.labels.alertname, alert.startsAt)
    res.end('received')
  })
}).listen(8080)
