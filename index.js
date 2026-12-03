import { OrbitxBot } from 'orbitx-bot';

const bot = new OrbitxBot(process.env.ORBITX_BOT_KEY); 'oxu_bbm4efjd59_dCkU4zXpYELcGmMTXlFOPUZX7RWkH9wDKdtWcEAY'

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

bot.command('play', (ctx) =>
  ctx.reply('Resultado encontrado', {
    menu: OrbitxBot.menu('Menú de descarga', [
      OrbitxBot.section('Audio', [
        OrbitxBot.option('Audio MP3', 'dl:mp3', { description: 'Nota de audio', tag: 'MP3' }),
        OrbitxBot.option('Audio como documento', 'dl:mp3doc'),
      ]),
      OrbitxBot.section('Video', [
        OrbitxBot.option('Video 360p', 'dl:360', { tag: '360p' }),
        OrbitxBot.option('Video 720p', 'dl:720', { description: 'HD' }),
      ]),
    ], { title: 'Elige la calidad' }),
    buttons: [[OrbitxBot.button('Cancelar', 'dl:no', { style: 'danger' })]],
  }),
);

bot.action(/^dl:/, (ctx) => ctx.reply('Elegiste ' + ctx.data));

bot.start();
