import { whatsappContainer } from '../../config/whatsapp-socket.js'
import QRCodeNode from 'qrcode'

export class WhatsappService {
    getQrCode() {
        return whatsappContainer.ultimoQr
    }

    async generateQrHtml() {
        const qr = this.getQrCode()
        if (!qr) return null
        return await QRCodeNode.toDataURL(qr)
    }
}