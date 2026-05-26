import { MessagesService } from './messages.service.js'

const messagesService = new MessagesService()

export class MessagesController {
    async sendMessage(req, res) {
        const { phone, message } = req.body

        if (!phone || !message) {
            return res.status(400).json({ success: false, error: 'Faltan parámetros indispensables.' })
        }

        try {
            const result = await messagesService.sendSingleMessage(phone, message)
            return res.status(200).json({ success: true, data: result })
        } catch (error) {
            if (error.message === 'WHATSAPP_NOT_READY') {
                return res.status(503).json({ success: false, error: 'El servicio de WhatsApp no está emparejado.' })
            }
            return res.status(500).json({ success: false, error: error.message })
        }
    }
}