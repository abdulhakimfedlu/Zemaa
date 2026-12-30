/*
 * Demo only. Do not publish. Replace with the real backend.
 *
 * There is no real log in: anyone on this computer can read every request and change its status.
 * It listens on this computer only, and it never receives or saves license files, only their names.
 */
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createApp } from './app.js'
import { createChapa } from './chapa.js'

// Secrets stay in .env, which git ignores. Never print them or send them to the apps.
const envFile = fileURLToPath(new URL('./.env', import.meta.url))
if (fs.existsSync(envFile)) process.loadEnvFile(envFile)

const port = Number(process.env.PORT ?? 4400)
const file = process.env.DATA_FILE ?? fileURLToPath(new URL('./data.json', import.meta.url))
const chapa = createChapa({ key: process.env.CHAPA_SECRET_KEY?.trim() })

// To try the plan limit: DEMO_STUDENTS=350 npm start
const students = process.env.DEMO_STUDENTS ? Number(process.env.DEMO_STUDENTS) : undefined

createApp({ file, chapa, options: { students } }).listen(port, '127.0.0.1', () => {
  console.log(`Demo server on http://localhost:${port} (demo only, do not publish)`)
  console.log(chapa.ready ? 'Chapa test key found' : 'Chapa test key missing')
})
