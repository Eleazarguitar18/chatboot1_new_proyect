import makeWASocket, {
    useMultiFileAuthState,
    DisconnectReason
} from '@whiskeysockets/baileys'
import qrcode from 'qrcode-terminal'

async function conectarWhatsapp() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info_baileys')
    const sock = makeWASocket({ auth: state })

    // Guarda credenciales
    sock.ev.on('creds.update', saveCreds)

    // Evento de conexión
    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update

        if (qr) {
            console.log('\n ESCANEA ESTE QR CON WHATSAPP:\n')
            qrcode.generate(qr, { small: true })
        }

        if (connection === 'close') {
            const shouldReconnect =
                lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut
            console.log(' Conexión cerrada, reconectando:', shouldReconnect)

            if (shouldReconnect) {
                setTimeout(() => conectarWhatsapp(), 5000)
            }
        }

        if (connection === 'open') {
            console.log(' Conexión establecida')
        }
    })
    //evento para recibir mensajes
    sock.ev.on('messages.upsert', async function (event) {
        console.log(event.requestId);

    })
}

conectarWhatsapp()
