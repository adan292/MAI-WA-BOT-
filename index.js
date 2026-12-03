const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys')
const pino = require('pino')

async function start() {
    const { state, saveCreds } = await useMultiFileAuthState('./session-mai')
    
    const sock = makeWASocket({
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        auth: state,
        browser: ["Mai wabot", "Chrome", "1.0.0"]
    })

    // Aquí pones TU número con código de país, sin + ni espacios
    // Ejemplo Venezuela: 584123456789
    const numero = "593993722548" 

    if (!sock.authState.creds.registered) {
        setTimeout(async () => {
            let code = await sock.requestPairingCode(numero)
            console.log(`\n✨ TU CÓDIGO DE MAI WABOT ES: ${code} ✨`)
            console.log(`Ve a WhatsApp > Dispositivos vinculados > Vincular con número de teléfono`)
        }, 3000)
    }

    sock.ev.on('creds.update', saveCreds)

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update
        if (connection === 'close') {
            const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut
            console.log('Conexión cerrada, reconectando...', shouldReconnect)
            if (shouldReconnect) start()
        } else if (connection === 'open') {
            console.log('✅ Mai wabot conectada!')
        }
    })

    // Respuestas estilo Mai Sakurajima
    sock.ev.on('messages.upsert', async ({ messages }) => {
        const m = messages[0]
        if (!m.message || m.key.fromMe) return
        const texto = m.message.conversation || m.message.extendedTextMessage?.text || ""
        const from = m.key.remoteJid

        if (texto.toLowerCase() === 'hola') {
            await sock.sendMessage(from, { text: 'Ara ara~ ¿Me estabas buscando, senpai? Soy Mai, tu wabot. ¿Qué necesitas?' })
        }
        if (texto.toLowerCase() === 'mai') {
            await sock.sendMessage(from, { text: '¿Sí? No me mires tanto que me pongo nerviosa... es broma. Dime.' })
        }
    })
}

start()