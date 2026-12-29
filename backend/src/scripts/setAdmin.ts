import dotenv from 'dotenv'
import mongoose from 'mongoose'
import User from '../models/User.js'

dotenv.config()

async function main(): Promise<void> {
  const emailArg = (process.argv[2] || '').toLowerCase().trim()

  if (!emailArg || !emailArg.includes('@')) {
    console.error('Usage: npm run set-admin -- <email>')
    process.exit(1)
  }

  const mongoUri = process.env.MONGO_URI
  if (!mongoUri) {
    console.error('MONGO_URI is not set in environment')
    process.exit(1)
  }

  await mongoose.connect(mongoUri)

  try {
    const target = await User.findOne({ email: emailArg })
    if (!target) {
      console.error(`No user found with email: ${emailArg}. Sign in once first, then re-run this script.`)
      process.exitCode = 1
      return
    }

    const demoted = await User.updateMany(
      { _id: { $ne: target._id }, role: 'admin' },
      { $set: { role: 'user' } }
    )

    if (target.role !== 'admin') {
      target.role = 'admin'
      await target.save()
    }

    console.log(
      `Admin role assigned to ${target.email} (id: ${target._id.toString()}). Demoted ${demoted.modifiedCount} other admin account(s).`
    )
  } finally {
    await mongoose.disconnect()
  }
}

main().catch((err) => {
  console.error('Failed to update admin role:', err instanceof Error ? err.message : String(err))
  process.exit(1)
})
