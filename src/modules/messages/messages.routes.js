import { Router } from 'express'
import { MessagesController } from './messages.controller.js'

const router = Router()
const controller = new MessagesController()
// NUEVA RUTA: GET para abrir el formulario en el navegador
// http://localhost:3000/api/messages/view
router.get('/view', controller.renderSendPage)
// POST http://localhost:3000/api/messages/send
// para integrar con algun sistema
router.post('/send', controller.sendMessage)
// 
export default router