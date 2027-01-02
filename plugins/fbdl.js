const axios = require('axios');

module.exports = {
    cmd: ['fbdl', 'fbvideo'],
    desc: 'Facebook video download (HD)',
    run: async ({ socket, msg, from, text, reply, pfx, command, ytdlpFetch }) => {
        const url = text.match(/https?:\/\/\S+/i)?.[0];
        let host = '';
        try { host = new URL(url).hostname; } catch (_) {}
        if (!/(^|\.)(facebook\.com|fb\.watch|fb\.me)$/i.test(host)) {
            return reply(`📌 *Facebook video link එකක් දෙන්න!*\n💡 ${pfx}${command} https://www.facebook.com/...`);
        }
        const react = (e) => socket.sendMessage(from, { react: { text: e, key: msg.key } }).catch(() => {});
        await react('⏳');

        let video, title = '';
        try {
            // engine 1: yt-dlp + the bot's own backup API
            ({ buffer: video, title } = await ytdlpFetch(url, { height: 1080 }));
        } catch (first) {
            // engine 2: Siputzx API
            try {
                const res = await axios.get(`https://api.siputzx.my.id/api/d/facebook?url=${encodeURIComponent(url)}`, { timeout: 20000 });
                const list = res.data?.data || [];
                const pick = list.find((x) => /hd/i.test(x.resolution || '')) || list[0];
                if (!pick?.url) throw new Error('no link');
                const file = await axios.get(pick.url, { responseType: 'arraybuffer', timeout: 90000, maxContentLength: 95 * 1024 * 1024 });
                video = Buffer.from(file.data);
                if (video.length < 10000 || /json|text\/html/i.test(String(file.headers['content-type'] || ''))) throw new Error('bad file');
            } catch (second) {
                console.log('[FBDL]', first.message, '|', second.message);
                await react('❌');
                return reply('❌ *Video එක ගන්න බැරි වුණා.* Link එක private ද, වැරදිද බලන්න.');
            }
        }

        await socket.sendMessage(from, {
            video,
            mimetype: 'video/mp4',
            fileName: `DESHAN_MD_FB_${Date.now()}.mp4`,
            caption: `╭━━〔 📘 *FACEBOOK DOWNLOADER* 📘 〕━━⬣\n┃\n┃ 🎬 *Title:* ${(title || 'Facebook Video').slice(0, 150)}\n┃ 📦 *Size:* ${(video.length / 1048576).toFixed(1)} MB\n╰━━━━━━━━━━━━━━━⬣\n\n> ⚡ *DESHAN MD*`
        }, { quoted: msg });
        await react('✅');
    }
};
