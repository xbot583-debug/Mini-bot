const { sendStickerReact } = require('../lib/sticker_react');

const MAX = 20;   // very large counts can get the WhatsApp number banned

module.exports = {
    cmd: ['stickerreact', 'sreact', 'stkreact', 'sreaction'],
    desc: 'Reply කරපු message එකට random sticker react',
    owner: true,
    run: async ({ socket, msg, from, args, reply, pfx, command }) => {
        let m = msg.message || {};
        while (m.ephemeralMessage || m.viewOnceMessage || m.viewOnceMessageV2 || m.documentWithCaptionMessage) {
            m = (m.ephemeralMessage || m.viewOnceMessage || m.viewOnceMessageV2 || m.documentWithCaptionMessage).message || {};
        }
        const ctx = Object.values(m).find((v) => v?.contextInfo)?.contextInfo;
        if (!ctx?.stanzaId || !ctx.quotedMessage) {
            return reply(`⚠️ Message එකකට reply කරලා *${pfx}${command} 5* වගේ දෙන්න.`);
        }

        const count = Math.min(Math.max(parseInt(args[0], 10) || 1, 1), MAX);
        const num = (jid) => String(jid || '').split(':')[0].split('@')[0];
        const mine = [socket.user?.id, socket.user?.lid].map(num).filter(Boolean);
        const fromMe = mine.includes(num(ctx.participant));
        const key = { remoteJid: from, fromMe, id: ctx.stanzaId };
        if (from.endsWith('@g.us') && !fromMe && ctx.participant) key.participant = ctx.participant;

        await socket.sendMessage(from, { react: { text: '🌚', key: msg.key } }).catch(() => {});
        let ok = 0, fails = 0;
        for (let i = 0; i < count && fails < 3; i++) {
            try {
                if (await sendStickerReact(socket, from, key)) { ok++; fails = 0; } else fails++;
            } catch (e) { fails++; console.log('[SREACT]', e.message); }
            if (i < count - 1) await new Promise((r) => setTimeout(r, 300));
        }

        await socket.sendMessage(from, { react: { text: ok ? '✅' : '❌', key: msg.key } }).catch(() => {});
        if (!ok) return reply('❌ Sticker react යවන්න බැරි වුණා.');
        if (count > 5) await reply(`✅ Sticker react *${ok}/${count}* ක් යැව්වා!`);
    }
};
