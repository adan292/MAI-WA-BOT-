const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');
const readline = require('readline');

// Nombre del bot
const BOT_NAME = 'Mai-wabot';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (text) => new Promise(resolve => rl.question(text, resolve));

async function startMai() {
  const { state, saveCreds } = await useMultiFileAuthState('./session-mai');

  const sock = makeWASocket({
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false, // No usamos QR, usamos código de 8 dígitos
    auth: state,
    browser: [BOT_NAME, 'Chrome', '1.0.0'],
  });

  sock.ev.on('creds.update', saveCreds);

  // Si no está registrado, pide el número y genera el código de 8 dígitos
  if (!sock.authState.creds.registered) {
    console.log(`\n=== ${BOT_NAME} ===`);
    const phoneNumber = await question('Ingresa tu número con código de país (ej: 584123456789): ');
    
    // Limpia el número
    const cleanNumber = phoneNumber.replace(/[^0-9]/g, '');

    try {
      const code = await sock.requestPairingCode(cleanNumber);
      console.log(`\nTu código de vinculación de ${BOT_NAME} es: ${code}`);
      console.log('Ve a WhatsApp > Dispositivos vinculados > Vincular con número de teléfono y ponlo ahí.');
      console.log('El código es de 8 dígitos y expira en unos segundos, si expira vuelve a correr el bot.\n');
    } catch (e) {
      console.log('Error generando código:', e.message);
    }
  }

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect } = update;
    if (connection === 'open') {
      console.log(`✅ ${BOT_NAME} conectado correctamente!`);
      rl.close();
    }
    if (connection === 'close') {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      console.log('Conexión cerrada, reconectando...', shouldReconnect);
      if (shouldReconnect) startMai();
    }
  });

  // === COMANDOS DEL BOT ===
  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0];
    if (!msg.message || msg.key.fromMe) return;

    const from = msg.key.remoteJid;
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text || '';

    console.log(`Mensaje de ${from}: ${text}`);

    if (text.toLowerCase() === '!ping') {
      await sock.sendMessage(from, { text: `Pong! Soy ${BOT_NAME} ✨` });
    }

    if (text.toLowerCase() === '!menu') {
      await sock.sendMessage(from, { text: `Hola! Soy *${BOT_NAME}*\n\nComandos:\n!ping - Probar que estoy viva\n!menu - Ver este menú\n!info - Info del bot` });
    }

    if (text.toLowerCase() === '!info') {
      await sock.sendMessage(from, { text: `*${BOT_NAME}*\nCreadora: Mai Sakurajima\nVersión: 1.0.0\nModo: Código de vinculación 8 dígitos` });
    }
  });
}

startMai();