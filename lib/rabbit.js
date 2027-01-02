// rabbit-dl ships obfuscated code, so it runs in a separate Node process that gets
// no environment variables and can read only its own package folder.
// (This lowers the risk. It is not a complete sandbox.)
const { execFile } = require('child_process');
const path = require('path');

const FLAG = process.allowedNodeEnvironmentFlags.has('--permission') ? '--permission' : '--experimental-permission';
const SCRIPT = `require(process.argv[1])[process.argv[2]](process.argv[3])
  .then((r) => process.stdout.write('\\n@@' + JSON.stringify(r)))
  .catch((e) => process.stdout.write('\\n@@' + JSON.stringify({ status: false, error: e.message })));`;

// kind: 'tiktok' | 'facebook' | 'instagram'  →  direct video link
function rabbitLink(kind, url) {
    const dir = path.dirname(require.resolve('rabbit-dl/package.json'));
    return new Promise((resolve, reject) => {
        execFile(process.execPath, [FLAG, `--allow-fs-read=${dir}`, `--allow-fs-read=${dir}/*`, '-e', SCRIPT, dir, kind, url],
            { env: {}, cwd: dir, timeout: 45000, maxBuffer: 2 * 1024 * 1024 },
            (err, out, stderr) => {
                let r;
                try { r = JSON.parse(String(out).split('\n@@').pop()); }
                catch (_) { return reject(new Error('rabbit-dl: ' + (String(stderr).split('\n').find((l) => /Error/.test(l)) || err?.message || 'no result'))); }
                const d = r.downloads || {};
                const link = d.hd || d.noWatermark || d.sd || (r.type !== 'image' ? r.url : '');
                if (!r.status || !/^https?:\/\//i.test(link || '')) return reject(new Error('rabbit-dl: ' + (r.error || 'no link')));
                resolve(link);
            });
    });
}

module.exports = { rabbitLink };
