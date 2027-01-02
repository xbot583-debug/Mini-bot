const store = require('../lib/sticker_react');

const unwrap = (m) => {
    while (m?.ephemeralMessage || m?.viewOnceMessage || m?.viewOnceMessageV2 || m?.lottieStickerMessage || m?.documentWithCaptionMessage) {
        m = (m.ephemeralMessage || m.viewOnceMessage || m.viewOnceMessageV2 || m.lottieStickerMessage || m.documentWithCaptionMessage).message;
    }
    return m || {};
};

function status(socket, cfg) {
    const mode = cfg.AUTO_REACT === 'true' ? (cfg.AUTO_REACT_MODE || 'public') : 'off';
    const type = cfg.AUTO_REACT_TYPE || 'emoji';
    return `🔸 Mode: *${mode.toUpperCase()}*\n🎨 Type: *${type.toUpperCase()}*${type === 'sticker' ? ` (${store.listSlots(socket).length} saved)` : ''}`;
}

module.exports = [
    {
        cmd: 'react',
        desc: 'Auto-react settings',
        owner: true,
        run: async ({ socket, sessionConfig, pfx, sendButtons }) => {
            await sendButtons({
                caption: `✨ *AUTO-REACT SETTINGS* ✨\n\n${status(socket, sessionConfig)}\n\n👇 _තෝරන්න_`,
                buttons: [
                    { id: `${pfx}setreact public`, text: '🌐 Public (All)' },
                    { id: `${pfx}setreact inbox`, text: '👤 Inbox Only' },
                    { id: `${pfx}setreact group`, text: '👥 Group Only' },
                    { id: `${pfx}setreact off`, text: '🔴 Turn Off' },
                    { id: `${pfx}setreact type`, text: '🎨 React Type' }
                ]
            });
        }
    },
    {
        cmd: 'setreact',
        desc: 'Auto-react mode / type',
        owner: true,
        run: async ({ args, sessionConfig, saveConfig, reply, pfx, sendButtons }) => {
            const [mode, type] = args.map((a) => a.toLowerCase());
            if (['public', 'inbox', 'group', 'off'].includes(mode)) {
                sessionConfig.AUTO_REACT = mode === 'off' ? 'false' : 'true';
                sessionConfig.AUTO_REACT_MODE = mode === 'off' ? 'public' : mode;
                await saveConfig();
                return reply(`✅ *Auto-React Mode: ${mode.toUpperCase()}*`);
            }
            if (mode === 'type' && ['sticker', 'emoji'].includes(type)) {
                sessionConfig.AUTO_REACT_TYPE = type;
                await saveConfig();
                return reply(`✅ *Auto-React Type: ${type === 'sticker' ? 'STICKER 🎭' : 'EMOJI 😀'}*`);
            }
            if (mode === 'type') {
                return sendButtons({
                    caption: '🎨 *REACT TYPE*\n\n👇 _තෝරන්න_',
                    buttons: [
                        { id: `${pfx}setreact type sticker`, text: '🎭 Sticker Reaction' },
                        { id: `${pfx}setreact type emoji`, text: '😀 Emoji Reaction' }
                    ]
                });
            }
            return reply(`📌 ${pfx}setreact public | inbox | group | off | type`);
        }
    },
    {
        cmd: 'addrcs',
        desc: 'Reply කරපු sticker එක save කරන්න',
        owner: true,
        run: async ({ socket, msg, args, reply, pfx }) => {
            const quoted = Object.values(unwrap(msg.message)).find((v) => v?.contextInfo)?.contextInfo?.quotedMessage;
            const sticker = unwrap(quoted).stickerMessage;
            if (!sticker) return reply(`❌ *Sticker එකකට reply කරලා ${pfx}addrcs ගහන්න!*`);
            const slot = await store.saveSlot(socket, sticker, parseInt(args[0], 10) || 0);
            await reply(`✅ *Slot #${slot} එකට save වුණා!*\n\n💡 ON කරන්න: ${pfx}setreact type sticker`);
        }
    },
    {
        cmd: 'listrcs',
        desc: 'Save කරපු stickers',
        owner: true,
        run: async ({ socket, reply, pfx }) => {
            const slots = store.listSlots(socket);
            await reply(slots.length
                ? `🎭 *Saved Stickers (${slots.length}/${store.MAX_SLOTS})*\n\n${slots.map((n) => `#${n}`).join(', ')}\n\n🗑️ ${pfx}delrcs <slot>`
                : `📦 Save කරපු stickers නෑ. Sticker එකකට reply කරලා ${pfx}addrcs ගහන්න.`);
        }
    },
    {
        cmd: 'delrcs',
        desc: 'Save කරපු sticker එකක් මකන්න',
        owner: true,
        run: async ({ socket, args, reply, pfx }) => {
            const slot = parseInt(args[0], 10);
            if (!store.deleteSlot(socket, slot)) return reply(`❌ හරි slot number එකක් දෙන්න (උදා: ${pfx}delrcs 1)`);
            await reply(`🗑️ *Slot #${slot} මැකුවා!*`);
        }
    }
];
