import { makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } from '@whiskeysockets/baileys';
import pino from 'pino';

// 👇 PON AQUÍ TU NÚMERO DE WHATSAPP (sin el + y con código de país)
const NUMERO_BOT = '593993722548'; 

async function iniciarMaiWabot() {
    console.log('⏳ Iniciando Mai Wabot...');
    const { state, saveCreds } = await useMultiFileAuthState('sesion_mai');
    const { version } = await fetchLatestBaileysVersion();

    const sock = makeWASocket({
        version,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        auth: state,
        browser: ['Ubuntu', 'Chrome', '20.0.04']
    });

    if (!sock.authState.creds.registered) {
        const numeroLimpio = NUMERO_BOT.replace(/[^0-9]/g, '');
        console.log(`📱 Solicitando código para el número: ${numeroLimpio}...`);
        
        setTimeout(async () => {
            try {
                let code = await sock.requestPairingCode(numeroLimpio);
                code = code?.match(/.{1,4}/g)?.join('-') || code;
                console.log(`\n========================================`);
                console.log(`🔑 CÓDIGO DE MAI WABOT: ${code}`);
                console.log(`========================================\n`);
            } catch (err) {
                console.error('❌ Error al pedir el código:', err);
            }
        }, 3000);
    }

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update;
        if (connection === 'close') {
            const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
            if (shouldReconnect) {
                console.log('🔄 Reconectando Mai Wabot...');
                iniciarMaiWabot();
            } else {
                console.log('❌ Sesión cerrada. Borra la carpeta "sesion_mai" y reinicia.');
            }
        } else if (connection === 'open') {
            console.log('✅ ¡Mai Wabot está conectado y listo!');
        }
    });

    sock.ev.on('messages.upsert', async ({ messages }) => {
        const m = messages[0];
        if (!m.message || m.key.fromMe) return;

        const texto = m.message.conversation || m.message.extendedTextMessage?.text || '';
        const remitente = m.key.remoteJid;

        if (texto.toLowerCase() === '.menu' || texto.toLowerCase() === 'hola') {
            await sock.sendMessage(remitente, { 
                text: '¡Hola! Soy *Mai Wabot* 🤖. Estoy en línea y funcionando.' 
            });
        }
    });
}

iniciarMaiWabot();
