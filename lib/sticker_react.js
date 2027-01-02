'use strict';

const axios = require('axios');
const crypto = require('crypto');

const STICKER_CATALOG_URL = 'https://static.whatsapp.net/sticker?cat=all';
const CATALOG_CACHE_TTL_MS = 10 * 60 * 1000;
const NOLOG = {
  trace() {}, debug() {}, info() {}, warn() {}, error() {}, fatal() {},
  child() { return NOLOG; },
  level: 'silent'
};

const loadBaileys = async () => require('baileys');

const ctxObject = (key) => {
  const k = { remoteJid: key.remoteJid, fromMe: !!key.fromMe, id: key.id };
  if (key.participant) k.participant = key.participant;
  return { messageAssociation: { associationType: 11, parentMessageKey: k } };
};

let _catalogCache = [];
let _catalogFetchedAt = 0;

function extractStickerUrls(data) {
  const packs = Array.isArray(data) ? data : (data?.packs || data?.sticker_packs || []);
  const items = [];

  for (const pack of packs) {
    if (!pack || typeof pack !== 'object') continue;
    const isAnimatedPack = Boolean(pack.animated || pack['animated-sticker-pack']);

    // 1. Official WhatsApp format: preview-image-ids array (?img=<id>)
    if (Array.isArray(pack['preview-image-ids'])) {
      for (const id of pack['preview-image-ids']) {
        if (!id || typeof id !== 'string') continue;
        const url = `https://static.whatsapp.net/sticker?img=${encodeURIComponent(id)}`;
        items.push({
          url,
          hash: id,
          animated: isAnimatedPack
        });
      }
    }

    // 2. Fallback: stickers array with url or file-name
    if (Array.isArray(pack.stickers)) {
      for (const s of pack.stickers) {
        let url = s?.url || s?.sticker_url || null;
        if (!url && s?.id) {
          url = `https://static.whatsapp.net/sticker?img=${encodeURIComponent(s.id)}`;
        } else if (!url && s?.['file-name']) {
          url = `https://static.whatsapp.net/sticker?file=${encodeURIComponent(s['file-name'])}`;
        }
        if (url && typeof url === 'string' && url.startsWith('http')) {
          items.push({
            url,
            hash: s?.['file-hash'] || s?.hash || s?.id || crypto.createHash('md5').update(url).digest('hex'),
            animated: Boolean(s?.animated ?? isAnimatedPack)
          });
        }
      }
    }
  }
  return items;
}

async function getStickerCatalog() {
  if (_catalogCache.length > 0 && (Date.now() - _catalogFetchedAt) < CATALOG_CACHE_TTL_MS) {
    return _catalogCache;
  }
  try {
    const { data } = await axios.get(STICKER_CATALOG_URL, {
      timeout: 15000,
      headers: { 'User-Agent': 'WhatsApp/2.24.10.81 Android/14' }
    });
    const parsed = typeof data === 'string' ? JSON.parse(data) : data;
    const items = extractStickerUrls(parsed);
    if (items.length > 0) {
      _catalogCache = items;
      _catalogFetchedAt = Date.now();
    }
  } catch (err) {
    console.warn('[StickerReact] Catalog fetch failed:', err?.message || err);
  }
  return _catalogCache;
}

function isWebpBuffer(buf) {
  return Buffer.isBuffer(buf) && buf.length > 12 &&
    buf.toString('ascii', 0, 4) === 'RIFF' &&
    buf.toString('ascii', 8, 12) === 'WEBP';
}

function isAnimatedWebp(buf) {
  try {
    return buf.toString('ascii', 12, 16) === 'VP8X' && (buf[20] & 0x02) !== 0;
  } catch {
    return false;
  }
}

async function toWebpStickerBuffer(buf) {
  if (isWebpBuffer(buf)) return buf;
  try {
    const { Sticker, StickerTypes } = require('wa-sticker-formatter');
    const st = new Sticker(buf, { type: StickerTypes.DEFAULT, quality: 80 });
    const out = await st.toBuffer();
    if (isWebpBuffer(out)) return out;
  } catch {}
  try {
    const sharp = require('sharp');
    const out = await sharp(buf).resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp().toBuffer();
    if (isWebpBuffer(out)) return out;
  } catch {}
  return null;
}

const preparedStickerCache = new Map();

async function getPreparedRandomSticker(socket) {
  const b = await loadBaileys();
  const catalog = await getStickerCatalog();
  if (!catalog.length) {
    console.warn('[StickerReact] Catalog is empty! Check https://static.whatsapp.net/sticker?cat=all');
    return null;
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const pick = catalog[Math.floor(Math.random() * catalog.length)];
    const cached = preparedStickerCache.get(pick.hash);
    if (cached) {
      return b.proto.Message.StickerMessage.decode(cached);
    }

    try {
      const res = await axios.get(pick.url, {
        responseType: 'arraybuffer',
        timeout: 15000,
        headers: { 'User-Agent': 'WhatsApp/2.24.10.81 Android/14' }
      });
      const rawBuf = Buffer.from(res.data);
      const buf = await toWebpStickerBuffer(rawBuf);
      if (!buf) {
        console.warn(`[StickerReact] Could not convert/use (${res.headers['content-type'] || 'unknown'}, ${rawBuf.length} bytes) from ${pick.url}`);
        continue;
      }

      const animated = isAnimatedWebp(buf);
      const prepared = await b.prepareWAMessageMedia(
        { sticker: buf, mimetype: 'image/webp', width: 512, height: 512, isAnimated: animated },
        { upload: socket.waUploadToServer, logger: NOLOG }
      );

      const encoded = Buffer.from(
        b.proto.Message.StickerMessage.encode(prepared.stickerMessage).finish()
      );
      preparedStickerCache.set(pick.hash, encoded);

      if (preparedStickerCache.size > 60) {
        preparedStickerCache.delete(preparedStickerCache.keys().next().value);
      }

      return prepared.stickerMessage;
    } catch (e) {
      console.warn(`[StickerReact] Fetch/prepare failed for ${pick.url}:`, e?.response?.status || e?.message || e);
    }
  }
  return null;
}

async function sendStickerReact(socket, chatJid, targetKey, relayOpts = {}) {
  const b = await loadBaileys();
  const stickerMessage = await getPreparedRandomSticker(socket);
  if (!stickerMessage) return null;

  const gen = b.generateMessageIDV2 || b.generateMessageID;
  const messageId = gen(socket.user && socket.user.id);
  const msg = { stickerMessage, messageContextInfo: ctxObject(targetKey) };

  try { socket._ownMessageIds?.add(messageId); } catch (_) {}
  await socket.relayMessage(chatJid, msg, { messageId, ...relayOpts });
  return messageId;
}

module.exports = {
  sendStickerReact,
  getStickerCatalog
};

// ── saved sticker reactions (.addrcs) — kept on disk in data/stickerreacts/<number>/ ──
const fs = require('fs');
const path = require('path');
const MAX_SLOTS = 20;
const prepared = new Map();      // file → { at, socket, stickerMessage }
const lastAuto = new Map();      // chat → time of the last automatic sticker react

const slotDir = (socket) => path.join(__dirname, '..', 'data', 'stickerreacts', String(socket.user.id).split(':')[0].split('@')[0]);

function listSlots(socket) {
  const dir = slotDir(socket);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => /^\d+\.webp$/.test(f)).map((f) => parseInt(f, 10)).sort((a, b) => a - b);
}

async function saveSlot(socket, stickerMessage, wanted) {
  const b = await loadBaileys();
  if (Number(stickerMessage.fileLength || 0) > 2 * 1024 * 1024) throw new Error('Sticker එක ලොකු වැඩියි');
  const used = listSlots(socket);
  const slot = wanted || Array.from({ length: MAX_SLOTS }, (_, i) => i + 1).find((n) => !used.includes(n));
  if (!slot || slot < 1 || slot > MAX_SLOTS) throw new Error(`Slot 1-${MAX_SLOTS} විතරයි`);
  const parts = [];
  for await (const chunk of await b.downloadContentFromMessage(stickerMessage, 'sticker')) parts.push(chunk);
  const dir = slotDir(socket);
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${slot}.webp`);
  fs.writeFileSync(file, Buffer.concat(parts));
  fs.writeFileSync(file + '.json', JSON.stringify({ isAnimated: !!stickerMessage.isAnimated, isLottie: !!stickerMessage.isLottie, mimetype: stickerMessage.mimetype || 'image/webp' }));
  prepared.delete(file);
  return slot;
}

function deleteSlot(socket, slot) {
  if (!listSlots(socket).includes(slot)) return false;
  const file = path.join(slotDir(socket), `${slot}.webp`);
  fs.unlinkSync(file);
  if (fs.existsSync(file + '.json')) fs.unlinkSync(file + '.json');
  prepared.delete(file);
  return true;
}

// one of the saved stickers; the built-in random ones when nothing is saved
async function autoStickerReact(socket, key) {
  const chat = key.remoteJid;
  if (chat.endsWith('@newsletter') || Date.now() - (lastAuto.get(chat) || 0) < 3000) return null;
  lastAuto.set(chat, Date.now());
  const slots = listSlots(socket);
  if (!slots.length) return sendStickerReact(socket, chat, key);

  const b = await loadBaileys();
  const file = path.join(slotDir(socket), `${slots[Math.floor(Math.random() * slots.length)]}.webp`);
  let hit = prepared.get(file);
  if (!hit || hit.socket !== socket || Date.now() - hit.at > 60 * 60 * 1000) {
    const media = await b.prepareWAMessageMedia({ sticker: fs.readFileSync(file) }, { upload: socket.waUploadToServer });
    let extra = {};
    try { extra = JSON.parse(fs.readFileSync(file + '.json', 'utf8')); } catch (_) {}
    hit = { at: Date.now(), socket, stickerMessage: { ...media.stickerMessage, ...extra } };
    prepared.set(file, hit);
  }
  const gen = b.generateMessageIDV2 || b.generateMessageID;
  const messageId = gen(socket.user.id);
  try { socket._ownMessageIds?.add(messageId); } catch (_) {}
  await socket.relayMessage(chat, { stickerMessage: hit.stickerMessage, messageContextInfo: ctxObject(key) }, { messageId });
  return messageId;
}

Object.assign(module.exports, { listSlots, saveSlot, deleteSlot, autoStickerReact, MAX_SLOTS });
