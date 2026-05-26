import { Router } from 'express'
import { MessagesController } from './messages.controller.js'

const router = Router()
const controller = new MessagesController()

// POST http://localhost:3000/api/messages/send
router.post('/send', controller.sendMessage)

export default router