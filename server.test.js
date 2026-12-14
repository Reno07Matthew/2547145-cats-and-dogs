const test = require('node:test')
const assert = require('node:assert/strict')
const handler = require('./server')
for (const [url, expected] of [['/health','ok'], ['/cats','You chose cats'], ['/dogs','You chose dogs']]) {
  test(url, () => handler({url}, {end: body => assert.equal(body, expected)}))
}
