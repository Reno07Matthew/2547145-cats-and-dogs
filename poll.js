const {MongoClient} = require('mongodb')
const {randomUUID} = require('node:crypto')
const client = new MongoClient(process.env.MONGO_URL || 'mongodb://mongo:27017/pets', {serverSelectionTimeoutMS:3000})
const ballots = client.db().collection('ballots')
async function poll(req,res) {
  const voter = (req.headers.cookie || '').match(/(?:^|; )pet_ballot=([a-f0-9-]{36})(?:;|$)/)?.[1] || randomUUID()
  res.setHeader('Set-Cookie', 'pet_ballot='+voter+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=31536000')
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Type','application/json')
  try {
    if (req.method === 'POST') {
      const team = req.url.split('/').pop()
      await ballots.updateOne({_id:voter}, {$set:{team}}, {upsert:true})
    }
    const totals = await ballots.aggregate([{$group:{_id:'$team', count:{$sum:1}}}]).toArray()
    const result = {cats:0,dogs:0,choice:(await ballots.findOne({_id:voter}))?.team || null}
    for (const row of totals) result[row._id] = row.count
    res.end(JSON.stringify(result))
  } catch {
    res.writeHead(503)
    res.end(JSON.stringify({error:'Database unavailable'}))
  }
}
module.exports = poll
