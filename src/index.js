import express from 'express'
import { initWhatsAppSocket } from './config/whatsapp-socket.js'

// Importación de las rutas de cada módulo
import messagesRoutes from './modules/messages/messages.routes.js'
import whatsappRoutes from './modules/whatsapp/whatsapp.routes.js'

const app = express()
const PORT = process.env.PORT || 3000

app.use(express.json())

// Registro ordenado de módulos (Igual que los prefijos de controladores en Nest)
app.use('/api/messages', messagesRoutes)
app.use('/api/whatsapp', whatsappRoutes)

app.listen(PORT, () => {
    console.log(`🚀 Servidor de Arquitectura Modular corriendo en http://localhost:${PORT}`)
    
    // Arranca el socket de fondo de forma limpia
    initWhatsAppSocket().catch(err => console.error('Error crítico al iniciar Socket:', err))
})