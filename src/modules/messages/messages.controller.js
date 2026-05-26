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
// MÉTODO ACTUALIZADO: Renderiza la interfaz web con selector de país
    async renderSendPage(req, res) {
        return res.send(`
            <html lang="es">
            <head>
                <meta charset="UTF-8">
                <title>Panel de Envío - WhatsApp API</title>
                <style>
                    body { font-family: sans-serif; background-color: #f0f2f5; padding-top: 50px; text-align: center; }
                    .card { background: white; display: inline-block; padding: 30px; border-radius: 10px; box-shadow: 0 4px 8px rgba(0,0,0,0.1); text-align: left; width: 400px; }
                    h1 { color: #128C7E; font-size: 24px; margin-bottom: 20px; text-align: center; }
                    label { font-weight: bold; color: #333; display: block; margin-bottom: 5px; }
                    
                    /* Contenedor del selector y el input alineados en línea */
                    .phone-container { display: flex; gap: 10px; margin-bottom: 15px; }
                    select { width: 40%; padding: 10px; border: 1px solid #ccc; border-radius: 5px; font-size: 14px; background-color: #fff; }
                    input[type="text"] { width: 60%; padding: 10px; border: 1px solid #ccc; border-radius: 5px; box-sizing: border-box; font-size: 14px; }
                    
                    textarea { width: 100%; padding: 10px; margin-bottom: 15px; border: 1px solid #ccc; border-radius: 5px; box-sizing: border-box; font-size: 14px; resize: vertical; height: 100px; }
                    button { width: 100%; background-color: #25D366; color: white; border: none; padding: 12px; font-size: 16px; font-weight: bold; border-radius: 5px; cursor: pointer; }
                    button:hover { background-color: #20ba56; }
                    #status { margin-top: 15px; font-weight: bold; text-align: center; }
                </style>
            </head>
            <body>
                <div class="card">
                    <h1>💬 Enviar Mensaje</h1>
                    <form id="msgForm">
                        <label for="phone">Número de Teléfono:</label>
                        <div class="phone-container">
                            <select id="countryCode" required>
                                <option value="591" selected>Bolivia (+591)</option>
                                <option value="51">Perú (+51)</option>
                                <option value="54">Argentina (+54)</option>
                                <option value="56">Chile (+56)</option>
                                <option value="57">Colombia (+57)</option>
                                <option value="52">México (+52)</option>
                                <option value="58">Venezuela (+58)</option>
                                <option value="593">Ecuador (+593)</option>
                                <option value="595">Paraguay (+595)</option>
                                <option value="598">Uruguay (+598)</option>
                                <option value="1">EE.UU. / Canadá (+1)</option>
                                <option value="34">España (+34)</option>
                            </select>
                            <input type="text" id="phone" placeholder="Ej: 71234567" required>
                        </div>

                        <label for="message">Mensaje:</label>
                        <textarea id="message" placeholder="Escribe tu mensaje aquí..." required></textarea>

                        <button type="submit">Enviar Mensaje</button>
                    </form>
                    <div id="status"></div>
                </div>

                <script>
                    document.getElementById('msgForm').addEventListener('submit', async (e) => {
                        e.preventDefault();
                        
                        const countryCode = document.getElementById('countryCode').value;
                        const localPhone = document.getElementById('phone').value;
                        const message = document.getElementById('message').value;
                        const statusDiv = document.getElementById('status');

                        // CONCATENACIÓN PREVÍA: Unimos el prefijo con el número de teléfono limpio
                        const fullPhone = countryCode + localPhone.replace(/[^0-9]/g, '');

                        statusDiv.style.color = '#333';
                        statusDiv.innerText = 'Enviando...';

                        try {
                            // Enviamos el teléfono unificado directamente a tu endpoint POST que ya procesa todo
                            const response = await fetch('/api/messages/send', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ phone: fullPhone, message })
                            });

                            const data = await response.json();

                            if (data.success) {
                                statusDiv.style.color = 'green';
                                statusDiv.innerText = '✅ ¡Mensaje enviado con éxito!';
                                document.getElementById('message').value = ''; // Limpia el cuadro de texto
                            } else {
                                statusDiv.style.color = 'red';
                                statusDiv.innerText = '❌ Error: ' + (data.error || 'No se pudo enviar');
                            }
                        } catch (err) {
                            statusDiv.style.color = 'red';
                            statusDiv.innerText = '❌ Error de conexión con la API.';
                        }
                    });
                </script>
            </body>
            </html>
        `);
    }
}