const express = require('express');
const app = express();
const __path = process.cwd();
const PORT = process.env.PORT || 8000;
let code = require('./pair'); 

require('events').EventEmitter.defaultMaxListeners = 30;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/code', code);

app.use('/pair', async (req, res, next) => {
    res.sendFile(__path + '/pair.html')
});

app.use('/settings', async (req, res, next) => {
    res.sendFile(__path + '/settings.html')
});

app.get('/movie', (req, res) => {
    res.sendFile(__path + '/movie-request.html');
});

app.use('/', async (req, res, next) => {
    res.sendFile(__path + '/main.html')
});

setInterval(() => {
  const m = process.memoryUsage();
  console.log(`[MEM] rss=${(m.rss/1048576).toFixed(0)}MB heapUsed=${(m.heapUsed/1048576).toFixed(0)}MB`);
}, 10 * 60 * 1000).unref();

app.listen(PORT, () => {
  console.log(`╔═══════════════════════════╗`);
  console.log(`║  DESHAN MD— ONLINE  Port: ${PORT}   ║`);
  console.log(`╚═══════════════════════════╝`);
});

module.exports = app;