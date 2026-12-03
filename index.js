import { OrbitxBot } from 'orbitx-bot';

// Usa la variable de entorno por seguridad, o reemplaza el texto por tu nueva clave
const API_KEY = process.env.ORBITX_BOT_KEY || 'oxu_bbm4efjd59_dCkU4zXpYELcGmMTXlFOPUZX7RWkH9wDKdtWcEAY';

const bot = new OrbitxBot(API_KEY, {
  prefixes: ['/', '.', '!', '#'], // Prefijos aceptados
  owners: ['@tu_usuario'] // Cambia esto por tu @ de ORBITX para comandos exclusivos
});

// Registrar sugerencias de comandos en el chat
bot.setCommands([
  { command: 'menu', description: 'Muestra el menú principal de Mai wabot' },
  { command: 's', description: 'Convierte una foto citada en sticker' },
  { command: 'perfil', description: 'Muestra tu perfil o el de alguien mencionado' },
  { command: 'cerrar', description: 'Cierra el grupo (solo admins)' },
  { command: 'abrir', description: 'Abre el grupo (solo admins)' },
  { command: 'kick', description: 'Expulsa a un usuario mencionado (solo admins)' },
  { command: 'ping', description: 'Comprueba si el bot está activo' }
]);

// --- MENÚ PRINCIPAL ---
bot.command(['menu', 'start', 'ayuda'], (ctx) => {
  ctx.reply(`✨ ¡Hola ${ctx.from.name}! Soy **Mai wabot**.\nSelecciona una categoría para ver mis comandos:`, {
    menu: OrbitxBot.menu('Ver Comandos', [
      OrbitxBot.section('Herramientas', [
        OrbitxBot.option('Stickers y Multimedia', 'cat:media', { description: 'Crear stickers desde fotos', tag: 'FUN' }),
        OrbitxBot.option('Perfiles', 'cat:info', { description: 'Consultar datos de usuarios', tag: 'INFO' })
      ]),
      OrbitxBot.section('Administración', [
        OrbitxBot.option('Comandos de Grupo', 'cat:admin', { description: 'Abrir, cerrar y moderar', tag: 'ADMIN' })
      ])
    ], { title: 'Panel de Mai wabot' }),
    buttons: [
      [OrbitxBot.button('Estado del Bot', 'btn:ping', { style: 'primary' })]
    ]
  });
});

// Respuestas a las opciones del menú y botones
bot.action('cat:media', (ctx) => {
  ctx.edit('🎨 **Multimedia:**\n• Responde a una imagen con `.s` para convertirla en sticker.\n• Responde con `.scirculo` para un sticker circular con borde.', {
    buttons: [[OrbitxBot.button('⬅️ Volver', 'btn:back')]]
  });
});

bot.action('cat:info', (ctx) => {
  ctx.edit('ℹ️ **Información:**\n• `/perfil` — Mira tus estadísticas.\n• `/perfil @usuario` — Mira el perfil de otra persona.', {
    buttons: [[OrbitxBot.button('⬅️ Volver', 'btn:back')]]
  });
});

bot.action('cat:admin', (ctx) => {
  ctx.edit('🛡️ **Administración (Requiere que Mai sea admin):**\n• `/abrir` — Permite escribir a todos.\n• `/cerrar` — Solo admins escriben.\n• `/kick @usuario` — Expulsa a un miembro.', {
    buttons: [[OrbitxBot.button('⬅️ Volver', 'btn:back')]]
  });
});

bot.action('btn:ping', (ctx) => ctx.reply('🏓 ¡Pong! Mai wabot está en línea y funcionando.'));

bot.action('btn:back', (ctx) => {
  ctx.edit('✨ Toca el botón de abajo o escribe `/menu` para abrir las opciones nuevamente.');
});

// --- COMANDOS DE UTILIDAD ---
bot.command('ping', (ctx) => ctx.reply('🏓 ¡Pong! Mai wabot activa.'));

bot.command(['s', 'sticker'], async (ctx) => {
  const imagen = await ctx.downloadQuoted(0, { format: 'png' });
  if (!imagen) return ctx.reply('❌ Responde a una foto con `/s` para crear un sticker.');
  await ctx.replySticker(imagen);
});

bot.command('scirculo', async (ctx) => {
  const imagen = await ctx.downloadQuoted(0, { format: 'png' });
  if (!imagen) return ctx.reply('❌ Responde a una foto con `/scirculo`.');
  await ctx.replySticker(imagen, { shape: 'circle', border: true });
});

bot.command('perfil', async (ctx) => {
  const [id] = ctx.message.mentions;
  const p = await bot.getUser({ userId: id || ctx.from.id });
  const texto = `👤 **${p.name}** (@${p.handle})\n📝 ${p.bio || 'Sin descripción'}\n👥 ${p.friends} amigos · ${p.followers} seguidores`;
  
  if (p.hasPhoto) {
    const foto = await bot.getUserPhoto({ userId: p.id });
    await ctx.replyPhoto(foto, { caption: texto });
  } else {
    await ctx.reply(texto);
  }
});

// --- COMANDOS DE GRUPOS ---
bot.command('cerrar', async (ctx) => {
  if (!ctx.isGroup || !ctx.isAdmin) return ctx.reply('⚠️ Este comando es solo para admins en grupos.');
  await ctx.closeGroup();
  await ctx.reply('🔒 Grupo cerrado. Solo los administradores pueden enviar mensajes.');
});

bot.command('abrir', async (ctx) => {
  if (!ctx.isGroup || !ctx.isAdmin) return ctx.reply('⚠️ Este comando es solo para admins en grupos.');
  await ctx.openGroup();
  await ctx.reply('🔓 Grupo abierto. Todos pueden escribir nuevamente.');
});

bot.command('kick', async (ctx) => {
  if (!ctx.isGroup || !ctx.isAdmin) return ctx.reply('⚠️ Necesitas ser admin para expulsar.');
  const [persona] = ctx.message.mentions;
  if (!persona) return ctx.reply('❌ Menciona a alguien con `@usuario` para expulsarlo.');
  await ctx.kick(persona);
  await ctx.reply('👢 Usuario expulsado del grupo.');
});

// Bienvenida automática
bot.on('join', (ctx) => {
  ctx.reply('👋 ¡Bienvenido/a al grupo! Escribe `/menu` para ver en qué puedo ayudarte.');
});

// --- SISTEMA ANTI-ELIMINAR MENSAJES ---
const historialMensajes = new Map();

bot.on('message', (ctx, next) => {
  if (ctx.text) {
    historialMensajes.set(`${ctx.chatId}:${ctx.message.seq}`, ctx.text);
  }
  return next();
});

bot.on('deleted', (ctx) => {
  const textoBorrado = historialMensajes.get(`${ctx.chatId}:${ctx.deleted.seq}`);
  if (textoBorrado) {
    ctx.reply(`👀 **Mensaje eliminado detectado:**\n@${ctx.from.handle} borró: "${textoBorrado}"`);
  }
});

// Iniciar el bot
bot.start();
console.log('🤖 Mai wabot se ha iniciado correctamente.');
