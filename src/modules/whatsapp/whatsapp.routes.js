import { Router } from 'express'
import { WhatsappController } from './whatsapp.controller.js'

const router = Router()
const controller = new WhatsappController()

// GET http://localhost:3000/api/whatsapp/connect
router.get('/connect', controller.renderQrPage)

export default router