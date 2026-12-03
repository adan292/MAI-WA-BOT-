const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys')
const pino = require('pino')

async function start() {
    const { state, saveCreds } = await useMultiFileAuthState('./session')
    
    const sock = makeWASocket({
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        auth: state,
        browser: ['Mai-wabot', 'Chrome', '1.0.0']
    })

    // Si no está registrado, pide código de 8 dígitos
    if (!sock.authState.creds.registered) {
        const numero = '584123456789' // <-- CAMBIA por tu número con código de país, sin + ni espacios
        setTimeout(async () => {
            let code = await sock.requestPairingCode(numero)
            console.log('TU CODIGO DE 8 DIGITOS ES: ' + code)
            console.log('Ve a WhatsApp > Dispositivos vinculados > Vincular con número de teléfono')
        }, 3000)
    }

    sock.ev.on('creds.update', saveCreds)

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update
        if (connection === 'open') console.log('✅ Mai-wabot conectado!')
        if (connection === 'close') {
            const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut
            if (shouldReconnect) start()
        }
    })

    sock.ev.on('messages.upsert', async ({ messages }) => {
        const m = messages[0]
        if (!m.message || m.key.fromMe) return
        const texto = m.message.conversation || m.message.extendedTextMessage?.text || ''
        const from = m.key.remoteJid

        if (texto.toLowerCase() === '!ping') {
            await sock.sendMessage(from, { text: '🏓 Pong! Soy Mai-wabot 💜' })
        }
        if (texto.toLowerCase() === '!menu') {
            await sock.sendMessage(from, { text: '✨ *MENU MAI-WABOT* ✨\n\n!ping - Probar bot\n!menu - Ver menú\n!owner - Creador' })
        }
    })
}

start()