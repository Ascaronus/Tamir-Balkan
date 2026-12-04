const { test } = require('node:test')
const assert = require('node:assert/strict')
const { EventEmitter } = require('node:events')

test('Redis reports an outage once and reports recovery before the next outage', async () => {
  const { observeSessionRedis } = await import('../scripts/configure-session-redis.mjs')
  const client = new EventEmitter()
  const warnings = [], infos = []
  observeSessionRedis(client, { warn: m => warnings.push(m), info: m => infos.push(m) })
  for (const code of ['ECONNREFUSED', 'ECONNRESET']) client.emit('error', { code })
  assert.equal(warnings.length, 1)
  assert.match(warnings[0], /ECONNREFUSED/)
  client.emit('ready')
  assert.equal(infos.length, 1)
  client.emit('error', { code: 'ECONNRESET' })
  assert.equal(warnings.length, 2)
})
