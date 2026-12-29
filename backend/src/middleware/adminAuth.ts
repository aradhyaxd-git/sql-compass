import type { Request, Response, NextFunction } from 'express'
import User from '../models/User.js'

export const requireAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const userId = req.userId
  if (!userId) {
    res.status(401).json({ success: false, message: 'Authentication required' })
    return
  }

  try {
    const user = await User.findById(userId).select('role').lean()
    if (user && user.role === 'admin') {
      next()
      return
    }
  } catch {
    res.status(500).json({ success: false, message: 'Failed to verify admin access' })
    return
  }

  res.status(403).json({ success: false, message: 'Forbidden: Admin access required' })
}
