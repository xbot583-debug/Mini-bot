// ═══════════════════════════════════════════════════════════════════
// 🛡️ Bad MAC self-heal helpers (adapted from a snippet a friend shared)
// Safe parts (bounded cache, session pruning, error classifiers, filtered
// logger) have no Baileys-internals dependency and are always safe to use.
// createSafeSignalRepositoryFactory pokes at Baileys internals
// (DEFAULT_CONNECTION_CONFIG.makeSignalRepository) that can differ between
// Baileys forks/versions — pair.js wraps the call to it in try/catch and
// falls back to normal behaviour if this fork doesn't expose that hook.
// ═══════════════════════════════════════════════════════════════════
const pino = require('pino');

// ───────────────────────────────────────────────────────────
// Bounded LRU + TTL cache for Signal keys
// ───────────────────────────────────────────────────────────
function createBoundedKeyCache(maxEntries = 500, ttlMs = 10 * 60 * 1000) {
    const store = new Map();
    return {
        _store: store,
        get(key) {
            const entry = store.get(key);
            if (!entry) return undefined;
            if (entry.expiresAt && Date.now() > entry.expiresAt) {
                store.delete(key);
                return undefined;
            }
            store.delete(key);
            store.set(key, entry); // refresh LRU order
            return entry.value;
        },
        set(key, value) {
            if (store.has(key)) store.delete(key);
            const effectiveTtl = (value === null || value === undefined) ? Math.min(ttlMs, 60 * 1000) : ttlMs;
            store.set(key, { value, expiresAt: effectiveTtl > 0 ? Date.now() + effectiveTtl : 0 });
            if (store.size > maxEntries) store.delete(store.keys().next().value);
        },
        del(key) { store.delete(key); },
        deleteBySubstring(substr) {
            if (!substr) return 0;
            let removed = 0;
            for (const k of Array.from(store.keys())) {
                if (k.includes(substr)) { store.delete(k); removed++; }
            }
            return removed;
        },
        flushAll() { store.clear(); }
    };
}

// ───────────────────────────────────────────────────────────
// Trim old closed sub-sessions from one session record (keeps it small)
// ───────────────────────────────────────────────────────────
function pruneSessionRecord(sessionVal, maxClosed = 5) {
    if (!sessionVal || typeof sessionVal !== 'object' || !sessionVal._sessions || typeof sessionVal._sessions !== 'object') {
        return sessionVal;
    }
    const entries = Object.entries(sessionVal._sessions);
    if (entries.length <= maxClosed + 2) return sessionVal;

    const open = [], closed = [];
    for (const [k, s] of entries) {
        if (s && s.indexInfo && s.indexInfo.closed === -1) open.push([k, s]);
        else closed.push([k, s]);
    }
    closed.sort((a, b) => (b[1]?.indexInfo?.used || b[1]?.indexInfo?.closed || 0) - (a[1]?.indexInfo?.used || a[1]?.indexInfo?.closed || 0));

    const prunedSessions = {};
    for (const [k, s] of open) prunedSessions[k] = s;
    for (const [k, s] of closed.slice(0, maxClosed)) prunedSessions[k] = s;
    return { ...sessionVal, _sessions: prunedSessions };
}

// ───────────────────────────────────────────────────────────
// Error classification
// ───────────────────────────────────────────────────────────
const SESSION_DECRYPT_ERR_PATTERNS = ['Bad MAC', 'bad mac', 'No matching sessions', 'No session record',
    'No sessions available', 'MessageCounterError', 'Key used already', 'Invalid WhisperMessage', 'SessionError', 'Incompatible version number'];
const GROUP_DECRYPT_ERR_PATTERNS = ['InvalidMessageException', 'old counter', 'messages into the future',
    'No sender message key', 'Expected Buffer instead of', 'Bad MAC', 'bad mac'];

function isSessionDecryptError(err) {
    const msg = String(err?.message || err || ''), name = String(err?.name || '');
    return SESSION_DECRYPT_ERR_PATTERNS.some((p) => msg.includes(p) || name.includes(p));
}
function isGroupDecryptError(err) {
    const msg = String(err?.message || err || '');
    return GROUP_DECRYPT_ERR_PATTERNS.some((p) => msg.includes(p));
}

const recentHealedBySignalRepo = new Map();
function markHealedRecently(botNumber, idStr) {
    const digits = String(idStr || '').match(/(\d{7,18})/)?.[1];
    if (!digits) return;
    recentHealedBySignalRepo.set(`${botNumber}:${digits}`, Date.now());
    if (recentHealedBySignalRepo.size > 2000) {
        const cutoff = Date.now() - 60000;
        for (const [k, ts] of recentHealedBySignalRepo.entries()) if (ts < cutoff) recentHealedBySignalRepo.delete(k);
    }
}
function wasHealedRecentlyByRepo(digits, windowMs = 5000) {
    const now = Date.now();
    for (const [k, ts] of recentHealedBySignalRepo.entries()) if (k.endsWith(`:${digits}`) && (now - ts) < windowMs) return true;
    return false;
}

// ───────────────────────────────────────────────────────────
// Per-bot safe signal repository factory — purges a broken session's keys
// on a real decrypt error (Bad MAC etc.), and only reconnects the socket on
// a genuine silent hang (timeout), never on an ordinary Bad MAC.
// purgeKey(kind, idOrAddr) is supplied by pair.js and must delete that key
// from BOTH the bounded cache and the real Mongo-backed store.
// ───────────────────────────────────────────────────────────
function createSafeSignalRepositoryFactory({ botNumber, purgeKey, getSocket }) {
    const baileys = require('baileys');
    const baseMakeSignalRepository = baileys.DEFAULT_CONNECTION_CONFIG?.makeSignalRepository;
    if (typeof baseMakeSignalRepository !== 'function') {
        throw new Error('Baileys DEFAULT_CONNECTION_CONFIG.makeSignalRepository not found (this fork may not expose it)');
    }
    const jidDecode = baileys.jidDecode;

    const logThrottle = new Map();
    function shouldLogHeal(tag) {
        const now = Date.now();
        const prev = logThrottle.get(tag) || 0;
        if (now - prev < 15000) return false;
        logThrottle.set(tag, now);
        if (logThrottle.size > 500) for (const [k, ts] of logThrottle.entries()) if (now - ts > 60000) logThrottle.delete(k);
        return true;
    }

    return (auth, logger, pnToLIDFunc) => {
        const repo = baseMakeSignalRepository(auth, logger, pnToLIDFunc);
        const peerLocks = new Map();
        let consecutiveTimeouts = [];
        let lastFullHealAt = 0;
        let fullHealInProgress = false;

        // 🚑 A Bad MAC never forces a reconnect — only a genuine silent hang (TIMEOUT) does.
        async function triggerBotSoftHeal(reason) {
            if (!reason.includes('TIMEOUT')) return;
            const now = Date.now();
            consecutiveTimeouts.push(now);
            consecutiveTimeouts = consecutiveTimeouts.filter((ts) => now - ts < 60000);
            if (consecutiveTimeouts.length < 2 || fullHealInProgress) return;
            if (now - lastFullHealAt < 120000) return; // 2 min cooldown
            fullHealInProgress = true;
            lastFullHealAt = now;
            consecutiveTimeouts = [];
            try {
                peerLocks.clear();
                console.log(`🚑 [AUTO-HEAL:${botNumber}] Triggered (${reason})! Reconnecting cleanly...`);
                const sock = (typeof getSocket === 'function' ? getSocket() : null);
                if (sock && typeof sock.end === 'function') {
                    setTimeout(() => { try { sock.end(new Error(`Auto-Heal: ${reason}`)); } catch (_) {} }, 300);
                } else {
                    console.log(`⚠️ [AUTO-HEAL:${botNumber}] Socket reference not found.`);
                }
            } catch (e) {
                console.error(`[AUTO-HEAL:${botNumber}] Error:`, e.message);
            } finally {
                fullHealInProgress = false;
            }
        }

        function runWithPeerLock(lockKey, fn, timeoutMs = 15000) {
            const prev = peerLocks.get(lockKey) || Promise.resolve();
            const current = prev.then(async () => {
                let timer;
                try {
                    return await Promise.race([
                        fn(),
                        new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`SIGNAL_LOCK_TIMEOUT (${timeoutMs}ms) on ${lockKey}`)), timeoutMs); })
                    ]);
                } catch (err) {
                    if (String(err?.message).includes('SIGNAL_LOCK_TIMEOUT')) {
                        console.log(`⏰ [SILENT-HANG:${botNumber}] Operation hung >${timeoutMs}ms on ${lockKey}!`);
                        triggerBotSoftHeal('SIGNAL_LOCK_TIMEOUT').catch(() => {});
                    }
                    throw err;
                } finally { clearTimeout(timer); }
            });
            const tail = current.catch(() => {});
            peerLocks.set(lockKey, tail);
            tail.finally(() => { if (peerLocks.get(lockKey) === tail) peerLocks.delete(lockKey); });
            return current;
        }

        async function resolveCanonicalAddresses(jid) {
            const addrs = new Set();
            let rawAddr = null;
            try { rawAddr = repo.jidToSignalProtocolAddress(jid); if (rawAddr) addrs.add(rawAddr); } catch (_) {}
            let lidJid = null;
            try {
                const decoded = jidDecode ? jidDecode(jid) : null;
                if (decoded?.user) {
                    const lidDomain = (decoded.domainType === 2 || decoded.server === 'hosted') ? 'hosted.lid' : 'lid';
                    const cachedLidUser = repo.lidMapping?.mappingCache?.get?.(`pn:${decoded.user}`);
                    if (cachedLidUser && typeof cachedLidUser === 'string') {
                        const dev = decoded.device || 0;
                        lidJid = `${cachedLidUser}${dev ? `:${dev}` : ''}@${lidDomain}`;
                    } else if (!jid.endsWith('@lid') && !jid.endsWith('@hosted.lid')) {
                        const stored = await auth.keys.get('lid-mapping', [decoded.user]).catch(() => null);
                        const lidUser = stored?.[decoded.user];
                        if (lidUser && typeof lidUser === 'string') {
                            const dev = decoded.device || 0;
                            lidJid = `${lidUser}${dev ? `:${dev}` : ''}@${lidDomain}`;
                        }
                    }
                }
                if (lidJid) { const lidAddr = repo.jidToSignalProtocolAddress(lidJid); if (lidAddr) addrs.add(lidAddr); }
            } catch (_) {}
            let lockKey = rawAddr || jid;
            if (lidJid) { try { lockKey = repo.jidToSignalProtocolAddress(lidJid); } catch (_) {} }
            return { addrs: Array.from(addrs), lockKey };
        }

        async function purgeBotSessionAddrs(addrs) {
            if (!addrs.length) return;
            for (const addr of addrs) {
                try { await purgeKey('session', addr); } catch (_) {}
            }
        }
        async function purgeBotSenderKey(group, authorJid) {
            try {
                const authorAddr = repo.jidToSignalProtocolAddress(authorJid);
                await purgeKey('sender-key', `${group}::${authorAddr}`);
            } catch (_) {}
        }

        const origDecryptMessage = repo.decryptMessage.bind(repo);
        const origEncryptMessage = repo.encryptMessage.bind(repo);
        const origDecryptGroupMessage = repo.decryptGroupMessage.bind(repo);
        const origInjectE2ESession = repo.injectE2ESession ? repo.injectE2ESession.bind(repo) : null;

        if (origInjectE2ESession) {
            repo.injectE2ESession = async (params) => {
                const { lockKey } = await resolveCanonicalAddresses(params?.jid);
                return runWithPeerLock(lockKey, () => origInjectE2ESession(params));
            };
        }

        repo.decryptMessage = async (params) => {
            const { addrs, lockKey } = await resolveCanonicalAddresses(params?.jid);
            return runWithPeerLock(lockKey, async () => {
                try {
                    const out = await origDecryptMessage(params);
                    consecutiveTimeouts = [];
                    return out;
                } catch (err) {
                    if (isSessionDecryptError(err)) {
                        for (const addr of addrs) markHealedRecently(botNumber, addr);
                        await purgeBotSessionAddrs(addrs);
                        if (shouldLogHeal(`sess:${botNumber}:${lockKey}`)) console.log(`🛡️ [AUTO-HEAL:${botNumber}] Purged broken Signal session (${addrs.join(', ')})`);
                    }
                    throw err;
                }
            });
        };
        repo.encryptMessage = async (params) => {
            const { lockKey } = await resolveCanonicalAddresses(params?.jid);
            return runWithPeerLock(lockKey, () => origEncryptMessage(params));
        };
        repo.decryptGroupMessage = async (params) => {
            const { group, authorJid } = params || {};
            const groupLockKey = `grp:${group}:${authorJid}`;
            return runWithPeerLock(groupLockKey, async () => {
                try {
                    return await origDecryptGroupMessage(params);
                } catch (err) {
                    if (isGroupDecryptError(err)) {
                        markHealedRecently(botNumber, authorJid);
                        await purgeBotSenderKey(group, authorJid);
                        if (shouldLogHeal(`grp:${botNumber}:${groupLockKey}`)) console.log(`🛡️ [AUTO-HEAL:${botNumber}] Purged broken group sender-key (${group} / ${authorJid})`);
                    }
                    throw err;
                }
            });
        };
        return repo;
    };
}

// ───────────────────────────────────────────────────────────
// Pino logger that drops noisy Bad-MAC-family lines from stdout
// ───────────────────────────────────────────────────────────
function createBotLogger() {
    const stream = {
        write(data) {
            const logText = String(data);
            if (
                logText.includes('Bad MAC') || logText.includes('bad mac') || logText.includes('Session error') ||
                logText.includes('failed to decrypt message') || logText.includes('Failed to decrypt message') ||
                logText.includes('messages into the future') || logText.includes('SessionError') ||
                logText.includes('MessageCounterError') || logText.includes('Key used already') ||
                logText.includes('status@broadcast') || logText.includes('error in sending message again') ||
                logText.includes('jidDecode') || logText.includes("transaction failed, rolling back") ||
                logText.includes('No session found to decrypt message') || logText.includes('PreKeyError') ||
                logText.includes('Decrypted message with closed session')
            ) return;
            process.stdout.write(logText);
        }
    };
    return pino({ level: 'silent' }, stream);
}

module.exports = {
    createBoundedKeyCache,
    pruneSessionRecord,
    isSessionDecryptError,
    isGroupDecryptError,
    createSafeSignalRepositoryFactory,
    createBotLogger,
    wasHealedRecentlyByRepo
};
