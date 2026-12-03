const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

// Configuración del código de acceso (puedes cambiarlo o hacerlo dinámico)
const CODIGO_ACCESO = '12345678'; // Ejemplo de código de 8 dígitos

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: true
    }
});

client.on('qr', (qr) => {
    console.log('Escanea este QR con tu WhatsApp:');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('✅ Mai-wabot está listo!');
});

client.on('message', async (msg) => {
    // Ignorar mensajes propios
    if (msg.fromMe) return;

    const chatId = msg.from;
    const mensaje = msg.body.trim();

    // Lógica simple de verificación
    if (!msg.data.hasBeenVerified) {
        // Si el usuario aún no ha verificado su código
        if (mensaje === CODIGO_ACCESO) {
            await msg.reply('✅ ¡Código correcto! Bienvenido a Mai-wabot.');
            msg.data.hasBeenVerified = true; // Marcar como verificado
        } else {
            await msg.reply('🔒 Ingresa el código de 8 dígitos para acceder.\nEjemplo: 12345678');
        }
    } else {
        // Usuario ya verificado
        if (mensaje.toLowerCase() === 'hola') {
            await msg.reply('¡Hola! Soy Mai-wabot. ¿En qué puedo ayudarte?');
        } else {
            await msg.reply('Gracias por usar Mai-wabot.');
        }
    }
});

client.initialize();