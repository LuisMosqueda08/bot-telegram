const Parser = require("rss-parser");
const parser = new Parser();

const FEED_URL = "https://www.reddit.com/r/buildapcsales/.rss";

// 🔥 keywords mejoradas (Mejora 1)
const KEYWORDS_GPU = [
    "gpu", "graphics", "rtx", "nvidia",
    "radeon", "4070", "4080", "4090"
];

async function getDeals(keyword) {
    try {
        const feed = await parser.parseURL(FEED_URL);

        const seen = new Set(); // 🔥 Mejora 2 (evitar duplicados)

        const filtered = feed.items
            .filter(item => {
                const text = item.title.toLowerCase();

                // evitar duplicados
                if (seen.has(text)) return false;
                seen.add(text);

                // filtro por keywords
                return KEYWORDS_GPU.some(k => text.includes(k));
            })
            .slice(0, 5)
            .map(item => ({
                title: item.title,
                link: item.link
            }));

        return filtered;

    } catch (err) {
        console.error("RSS error:", err.message);
        return [];
    }
}

module.exports = { getDeals };