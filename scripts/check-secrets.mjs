// Scans every file Git tracks or would track. The repository is public.
import { execSync } from 'node:child_process';
import fs from 'node:fs';
const files = execSync('git ls-files -co --exclude-standard', { encoding: 'utf8' }).trim().split('\n').filter((f) => fs.existsSync(f) && f !== 'package-lock.json');
const RULES = { 'private key': /-----BEGIN [A-Z ]*PRIVATE KEY/, 'GitHub token': /\bgh[pousr]_[A-Za-z0-9]{30,}/, 'AWS key': /\bAKIA[0-9A-Z]{16}\b/, 'API key': /\b(sk|pk|rk)[-_](live|proj|ant|test)[-_][\w-]{16,}/, 'Vercel token': /VERCEL_TOKEN\s*=\s*\S+/, 'personal e-mail': /[\w.+-]+@(gmail|outlook|hotmail|icloud|yahoo|my-digital-school)\.\w+/i, 'e-mail in a WordPress slug': /gmail-?com/i, 'home folder path': /\/Users\/[a-z]+\// };
let bad = 0;
for (const f of files) { if (/^(private|drafts)\//.test(f)) { console.error('PRIVATE FILE TRACKED', f); bad++; continue; } const b = fs.readFileSync(f); if (b.includes(0)) continue; const t = b.toString('utf8'); for (const [k, r] of Object.entries(RULES)) if (r.test(t) && f !== 'scripts/check-secrets.mjs') { console.error(`${k}: ${f}`); bad++; } }
console.log(`${files.length} files scanned, ${bad} problems`); process.exit(bad ? 1 : 0);
