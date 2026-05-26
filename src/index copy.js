import baileys from '@whiskeysockets/baileys'
import QRCodeNode from 'qrcode'
import express from 'express'
import pino from 'pino'
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = baileys
const app = express()
const PORT = process.env.PORT || 3000

app.use(express.json())

let sock = null
let ultimoQr = null 

async function conectarWhatsapp() {
    // Inicializa el estado de autenticación en la carpeta local
    const { state, saveCreds } = await useMultiFileAuthState('auth_info_baileys')
    
    // Configuración limpia y compatible con la versión estable
    sock = makeWASocket({ 
        auth: state,
        logger: pino({ level: 'silent' }),
        browser: ['Ubuntu', 'Chrome', '20.0.04']
    })

    // Guardar credenciales al actualizarse
    sock.ev.on('creds.update', saveCreds)

    // Escuchar cambios de conexión
    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update

        if (qr) {
            ultimoQr = qr
            console.log('🔄 [SISTEMA] Código QR generado. Míralo en http://localhost:3000/qr')
        }

        if (connection === 'close') {
            const statusCode = lastDisconnect?.error?.output?.statusCode
            const shouldReconnect = statusCode !== DisconnectReason.loggedOut
            
            console.log(`❌ Conexión cerrada (Status: ${statusCode}). ¿Reconectando?: ${shouldReconnect}`)

            if (shouldReconnect) {
                // Reintento controlado cada 5 segundos
                setTimeout(() => conectarWhatsapp(), 5000)
            } else {
                ultimoQr = null
                console.log('⚠️ Sesión cerrada por completo. Borra "auth_info_baileys" para reconfigurar.')
            }
        }

        if (connection === 'open') {
            ultimoQr = null // Conexión exitosa, limpiamos el QR
            console.log('\n✅ ¡Conexión con WhatsApp establecida con éxito!')
        }
    })

    // Escuchar mensajes entrantes (Opcional)
    sock.ev.on('messages.upsert', async (event) => {
        // Tu lógica para leer mensajes del sistema puede ir aquí
    })
}

// ==========================================
// RUTA WEB PARA ESCANEAR EL QR COMODAMENTE
// ==========================================
app.get('/qr', async (req, res) => {
    if (!ultimoQr) {
        return res.send(`
            <div style="text-align: center; font-family: sans-serif; margin-top: 50px;">
                <h2>✅ WhatsApp está conectado o el código se está generando...</h2>
                <p>Si cerraste sesión, borra la carpeta <b>auth_info_baileys</b> y reinicia la app.</p>
            </div>
        `)
    }

    try {
        const qrImage = await QRCodeNode.toDataURL(ultimoQr)
        return res.send(`
            <html lang="es">
            <head>
                <meta charset="UTF-8">
                <meta http-equiv="refresh" content="15">
                <title>Vincular WhatsApp</title>
            </head>
            <body style="font-family: sans-serif; text-align: center; background-color: #f0f2f5; padding-top: 50px;">
                <div style="background: white; display: inline-block; padding: 30px; border-radius: 10px; box-shadow: 0 4px 8px rgba(0,0,0,0.1);">
                    <h1 style="color: #128C7E;">Vincular API WhatsApp</h1>
                    <p style="color: #666;">Escanea este código desde la sección "Dispositivos vinculados" en tu celular:</p>
                    <img src="${qrImage}" alt="QR" style="margin: 20px 0; width: 300px; height: 300px;"/>
                    <p style="font-size: 12px; color: #999;">Esta página se refresca automáticamente.</p>
                </div>
            </body>
            </html>
        `)
    } catch (err) {
        return res.status(500).send('Error generando el render del QR.')
    }
})

// ==========================================
// ENDPOINT POST PARA ENVIAR TUS MENSAJES
// ==========================================
app.post('/api/send-message', async (req, res) => {
    const { phone, message } = req.body

    if (!sock) return res.status(503).json({ error: 'Cliente no listo.' })
    if (!phone || !message) return res.status(400).json({ error: 'Faltan parámetros.' })

    try {
        const cleanPhone = phone.replace(/[^0-9]/g, '')
        const jid = `${cleanPhone}@s.whatsapp.net`

        const response = await sock.sendMessage(jid, { text: message })
        return res.status(200).json({ success: true, message: '¡Mensaje enviado!', data: response })
    } catch (error) {
        console.error('Fallo al enviar:', error)
        return res.status(500).json({ error: 'Error interno de envío.' })
    }
})

app.listen(PORT, () => {
    console.log(`🚀 Servidor API corriendo en http://localhost:${PORT}`)
    conectarWhatsapp()
})