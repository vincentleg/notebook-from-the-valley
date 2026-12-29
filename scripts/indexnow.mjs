// Tells Bing and the other IndexNow engines which pages exist or changed: node scripts/indexnow.mjs [path ...]. Without a path it sends the whole public sitemap.
// Run it after a deployment. The key is public by design: it proves that we can write on the domain. Google does not take part in IndexNow.
const HOST = 'notebookfromthevalley.com', KEY = '532749d79ae5a57310e86eaa5197b4ca', at = (p) => `https://${HOST}${p}`;
const text = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(`${r.status} ${u}`); return r.text(); };
if ((await text(at(`/${KEY}.txt`))).trim() !== KEY) throw new Error('the key is not online');
if (/noindex/.test((await text(at('/'))).match(/<meta name="robots"[^>]*>/)?.[0] ?? 'noindex')) throw new Error('the site still says noindex: nothing sent');
const args = process.argv.slice(2), urlList = args.length ? args.map(at) : [...(await text(at('/sitemap-0.xml'))).matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: HOST, key: KEY, keyLocation: at(`/${KEY}.txt`), urlList }) });
console.log(`${urlList.length} addresses sent. Answer: ${r.status} ${r.statusText} (200 or 202 means received, not indexed).`);
