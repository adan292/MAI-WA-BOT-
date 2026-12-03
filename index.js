import { makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } from '@whiskeysockets/baileys';
import pino from 'pino';
import readline from 'readline';

// Función para leer datos desde la terminal
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const question = (text) => new Promise((resolve) => rl.question(text, resolve));

async function iniciarMaiWabot() {
    // Guarda la sesión en una carpeta llamada 'sesion_mai'
    const { state, saveCreds } = await useMultiFileAuthState('sesion_mai');
    const { version } = await fetchLatestBaileysVersion();

    const sock = makeWASocket({
        version,
        logger: pino({ level: 'silent' }), // Oculta logs innecesarios en consola
        printQRInTerminal: false, // Desactiva el código QR
        auth: state,
        browser: ['Ubuntu', 'Chrome', '20.0.04'] // Necesario para que funcione el código de 8 dígitos
    });

    // Solicitar el código de emparejamiento si no hay sesión iniciada
    if (!sock.authState.creds.registered) {
        const numero = await question('Ingresa el número de WhatsApp para Mai Wabot (ej. 584121234567): ');
        const numeroLimpio = numero.replace(/[^0-9]/g, '');
        
        // Esperar un par de segundos antes de pedir el código
        setTimeout(async () => {
            let code = await sock.requestPairingCode(numeroLimpio);
            code = code?.match(/.{1,4}/g)?.join('-') || code;
            console.log(`\n🔑 Código de vinculación para Mai Wabot: ${code}\n`);
        }, 3000);
    }

    // Guardar credenciales cuando se actualicen
    sock.ev.on('creds.update', saveCreds);

    // Manejar el estado de la conexión
    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update;
        if (connection === 'close') {
            const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
            if (shouldReconnect) {
                console.log('Reconectando Mai Wabot...');
                iniciarMaiWabot();
            } else {
                console.log('Sesión cerrada. Borra la carpeta "sesion_mai" y vuelve a vincular.');
            }
        } else if (connection === 'open') {
            console.log('✅ ¡Mai Wabot está conectado y listo!');
        }
    });

    // Escuchar mensajes entrantes
    sock.ev.on('messages.upsert', async ({ messages }) => {
        const m = messages[0];
        if (!m.message || m.key.fromMe) return;

        const texto = m.message.conversation || m.message.extendedTextMessage?.text || '';
        const remitente = m.key.remoteJid;

        // Comando de prueba
        if (texto.toLowerCase() === '.menu' || texto.toLowerCase() === 'hola') {
            await sock.sendMessage(remitente, { 
                text: '¡Hola! Soy *Mai Wabot* 🤖. Estoy en línea y funcionando.' 
            });
        }
    });
}

iniciarMaiWabot();
