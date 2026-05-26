import baileys from '@whiskeysockets/baileys'
import pino from 'pino'

const { default: makeWASocket, useMultiFileAuthState } = baileys

export const whatsappContainer = {
    sock: null,
    ultimoQr: null
}

export async function initWhatsAppSocket() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info_baileys')
    
    const sock = makeWASocket({ 
        auth: state,
        logger: pino({ level: 'silent' }),
        browser: ['Ubuntu', 'Chrome', '20.0.04']
    })

    sock.ev.on('creds.update', saveCreds)

    sock.ev.on('connection.update', (update) => {
        const { connection, qr } = update
        if (qr) whatsappContainer.ultimoQr = qr
        if (connection === 'open') {
            whatsappContainer.ultimoQr = null
            console.log('✅ [WhatsApp] Socket conectado globalmente.')
        }
    })

    whatsappContainer.sock = sock
    return sock
}