import { WhatsappService } from './whatsapp.service.js'

const whatsappService = new WhatsappService()

export class WhatsappController {
    async renderQrPage(req, res) {
        try {
            const qrImage = await whatsappService.generateQrHtml()
            
            if (!qrImage) {
                return res.send(`
                    <div style="text-align: center; font-family: sans-serif; margin-top: 50px;">
                        <h2>✅ WhatsApp ya está vinculado o el QR se está generando...</h2>
                    </div>
                `)
            }

            return res.send(`
                <html lang="es">
                <body style="font-family: sans-serif; text-align: center; background-color: #f0f2f5; padding-top: 50px;">
                    <div style="background: white; display: inline-block; padding: 30px; border-radius: 10px; box-shadow: 0 4px 8px rgba(0,0,0,0.1);">
                        <h1 style="color: #128C7E;">Módulo de Vinculación</h1>
                        <img src="${qrImage}" style="width: 300px; height: 300px;"/>
                    </div>
                </body>
                </html>
            `)
        } catch (err) {
            return res.status(500).send('Error en el módulo de autenticación.')
        }
    }
}