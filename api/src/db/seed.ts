import 'dotenv/config'
import { db } from './index.js'
import { users } from './schema.js'
import bcrypt from 'bcrypt'

const email = process.argv[2] ?? 'admin@example.com'
const password = process.argv[3] ?? 'admin123'

const hash = await bcrypt.hash(password, 12)
await db.insert(users).values({ email, passwordHash: hash, role: 'admin' })
console.log(`Created admin: ${email} / ${password}`)
process.exit(0)
