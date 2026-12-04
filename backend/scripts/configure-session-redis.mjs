// Medusa 2.13.6 creates this session client internally and exposes RedisOptions,
// but no client-created hook. Limit the patch to that constructor in the pinned loader.
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync, renameSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

export function observeSessionRedis(client, logger) {
  let lastWarning = -Infinity
  client.on('error', error => {
    const now = Date.now()
    if (now - lastWarning < 60_000) return
    lastWarning = now
    logger.warn(`Redis session connection error (${error.code || error.name || 'unknown'}); reconnecting`)
  })
  client.on('ready', () => {
    if (lastWarning !== -Infinity) logger.info('Redis session connection restored')
    lastWarning = -Infinity
  })
}

export function configureSessionRedis(root) {
  const require = createRequire(join(root, 'package.json'))
  const pkg = join(dirname(require.resolve('@medusajs/framework')), '..', 'package.json')
  if (JSON.parse(readFileSync(pkg, 'utf8')).version !== '2.13.6') throw new Error('Review Redis session integration for this Medusa version')
  const loader = join(dirname(pkg), 'dist/http/express-loader.js')
  const code = readFileSync(loader, 'utf8')
  const marker = 'sessionOpts.store = new RedisStore({'
  const replacement = `(${observeSessionRedis.toString()})(redisClient, logger);\n        ${marker}`
  if (code.includes(replacement)) return
  if (code.split(marker).length !== 2) throw new Error('Medusa Redis session store has changed')
  const temp = loader + '.' + process.pid
  writeFileSync(temp, code.replace(marker, () => replacement))
  renameSync(temp, loader)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) configureSessionRedis(process.cwd())
