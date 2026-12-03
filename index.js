import { OrbitxBot } from 'orbitx-bot';

const bot = new OrbitxBot(process.env.ORBITX_BOT_KEY);

bot.command('menu', (ctx) =>
  ctx.reply('Hola, soy tu bot. Elige una opción:', {
    buttons: [
      [OrbitxBot.button('Música', 'music'), OrbitxBot.button('Ayuda', 'help')],
      [OrbitxBot.button('Nuestro sitio', { url: 'https://orbitxspace.com' })],
    ],
  }),
);

bot.action('music', (ctx) => ctx.edit('Escribe /play y el nombre de la canción.'));
bot.action('help', (ctx) => ctx.reply('Comandos: /menu, /play, /ping'));

bot.command('ping', (ctx) => ctx.reply('pong'));

bot.command('s', async (ctx) => {
  // La foto o el sticker del mensaje que citan
  const imagen = await ctx.downloadQuoted(0, { format: 'png' });
  if (!imagen) return ctx.reply('Responde a una foto con .s');
  await ctx.replySticker(imagen); // { shape: 'circle', border: true } para cambiar su forma
});

// 1.3.0: con sonido (durationMs es cuánto dura, en milisegundos)
bot.command('ss', async (ctx) => {
  const imagen = await ctx.downloadQuoted(0, { format: 'png' });
  if (!imagen) return ctx.reply('Responde a una foto con .ss');
  await ctx.replySticker(imagen, { audio: { file: './risa.mp3', durationMs: 4200 } });
});

bot.command('tienda', (ctx) =>
  ctx.reply('¿Qué quieres ver?', {
    buttons: [
      [OrbitxBot.button('Planes', 'plans'), OrbitxBot.button('Ofertas', 'offers')],
      [OrbitxBot.button('Copiar cupón', { copy: 'ORBITX10' })],
    ],
  }),
);

// ctx.data es el dato del botón que tocaron.
bot.action(/^(plans|offers)$/, (ctx) =>
  ctx.edit(ctx.data === 'plans' ? 'Estos son los planes...' : 'Las ofertas de hoy...', {
    buttons: [[OrbitxBot.button('Volver', 'back')]],
  }),
);

bot.start();
