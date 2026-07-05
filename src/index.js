require("dotenv").config();

const TelegramBot = require("node-telegram-bot-api");
const seenDeals = new Set();
const token = process.env.BOT_TOKEN;
const axios = require("axios");
const { getDeals } = require("./services/rss");

const bot = new TelegramBot(token, { polling: true });

console.log("🤖 Bot iniciado correctamente");

// --------------------
// COMANDOS PRINCIPALES
// --------------------

bot.onText(/\/start/, (msg) => {
    bot.sendMessage(msg.chat.id, "👋 Bienvenido al bot de ofertas");
});

bot.onText(/\/ofertas/, (msg) => {
    bot.sendMessage(msg.chat.id, "🔥 Buscando mejores ofertas...");
});

bot.onText(/\/gpu/, async (msg) => {
    const chatId = msg.chat.id;

    bot.sendMessage(chatId, "🎮 Buscando GPUs en deals reales...");

    const deals = await getDeals("gpu");

    if (!deals.length) {
        return bot.sendMessage(chatId, "No encontré ofertas en este momento 😢");
    }

    let text = "🔥 GPUs encontradas:\n\n";

    deals.forEach((d, i) => {
        text += `${i + 1}. ${d.title}\n🔗 ${d.link}\n\n`;
    });

    bot.sendMessage(chatId, text);
});

async function checkDeals() {
    const deals = await getDeals("gpu");

    deals.forEach(deal => {
        if (seenDeals.has(deal.link)) return;

        seenDeals.add(deal.link);

        const message =
            `🔥 NUEVA OFERTA GPU\n\n` +
            `${deal.title}\n\n` +
            `🔗 ${deal.link}`;

        bot.sendMessage(process.env.CHAT_ID, message);
    });
}

setInterval(() => {
    checkDeals();
}, 5 * 60 * 1000); // cada 5 minutos
