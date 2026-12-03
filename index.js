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

bot.start();