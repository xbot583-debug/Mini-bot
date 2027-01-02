module.exports = {
    cmd: ['hello', 'hi2'],
    desc: 'Test plugin',
    run: async ({ reply, text }) => {
        await reply(`👋 Hello${text ? ' ' + text : ''}! Plugin එක වැඩ.`);
    }
};
