import { whatsappContainer } from '../../config/whatsapp-socket.js'

export class MessagesService {
    async sendSingleMessage(phone, message) {
        const { sock } = whatsappContainer
        if (!sock) throw new Error('WHATSAPP_NOT_READY')

        const cleanPhone = phone.replace(/[^0-9]/g, '')
        const jid = `${cleanPhone}@s.whatsapp.net`

        // Enviar usando Baileys
        return await sock.sendMessage(jid, { text: message })
    }

    async sendBulkMessagesFromSystem() {
        // Ejemplo de lo que harás más adelante:
        // const list = await db.query("SELECT...");
        // for(const c of list) { ... }
    }
}