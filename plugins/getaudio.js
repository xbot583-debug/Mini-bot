module.exports = {
    cmd: 'getaudio',
    desc: 'Link එකකින් mp3 ගන්න',
    run: async ({ socket, msg, from, text, reply, pfx, ytdlpFetch }) => {
        if (!text) return reply(`🔗 ${pfx}getaudio <link>`);
        const media = await ytdlpFetch(text, { audio: 'mp3', bitrate: '192K' });
        await socket.sendMessage(from, {
            audio: media.buffer,
            mimetype: 'audio/mpeg',
            fileName: 'audio.mp3'
        }, { quoted: msg });
    }
};
