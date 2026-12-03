const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys')
const pino = require('pino')
const readline = require('readline')

const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
const question = (text) => new Promise((resolve) => rl.question(text, resolve))

async function start() {
    const { state, saveCreds } = await useMultiFileAuthState('./session-mai')
    const sock = makeWASocket({
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        auth: state,
        browser: ["Ubuntu", "Chrome", "20.0.04"]
    })

    if (!sock.authState.creds.registered) {
        const numero = await question('Pon tu número con código de país, ej 584123456789: ')
        // Esto es lo importante: espera 5 segundos
        setTimeout(async () => {
            try {
                let code = await sock.requestPairingCode(numero.trim())
                console.log(`\n===========================`)
                console.log(`  TU CODIGO MAI WABOT: ${code}`)
                console.log(`===========================\n`)
                console.log('Ponlo YA en WhatsApp, tienes 30 segundos')
            } catch (e) {
                console.log('Error pidiendo código:', e)
            }
        }, 5000)
    }

    sock.ev.on('creds.update', saveCreds)
    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update
        if (connection === 'close') {
            const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut
            if (shouldReconnect) start()
        } else if (connection === 'open') {
            console.log('✅ MAI WABOT CONECTADA!')
            rl.close()
        }
    })

    sock.ev.on('messages.upsert', async ({ messages }) => {
        const m = messages[0]
        if (!m.message || m.key.fromMe) return
        const texto = m.message.conversation || ""
        if (texto.toLowerCase() === 'hola') {
            await sock.sendMessage(m.key.remoteJid, { text: 'Ara ara~ Hola senpai, soy Mai. Ya estoy vinculada 💜' })
        }
    })
}
start()