// Real build with a draft placed where it should never be: it must not appear anywhere in the output.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execSync } from 'node:child_process';
test('drafts never reach a build', { timeout: 120000 }, () => {
  const f = 'src/content/articles/zz-secret-draft.md', out = '.astro/draft-test';
  try {
    fs.writeFileSync(f, `---\ntitle: Zebra confidential draft\nslug: zz-secret-draft\ndescription: ${'x'.repeat(60)}\nauthor: vincent-leguide\ndatePublished: 2026-01-01\ntopic: silicon-valley\nformat: essay\nstatus: draft\n---\n\nZebra confidential.\n`);
    execSync(`npx astro build --outDir ${out}`, { stdio: 'pipe' });
    const hit = fs.readdirSync(out, { recursive: true, withFileTypes: true }).filter((e) => e.isFile() && /\.(html|xml|js|json|txt)$/.test(e.name)).filter((e) => /zebra|zz-secret/i.test(fs.readFileSync(`${e.parentPath}/${e.name}`, 'utf8')));
    assert.deepEqual(hit.map((e) => e.name), []); assert.ok(!fs.existsSync(`${out}/zz-secret-draft`)); assert.ok(fs.existsSync(`${out}/feed.xml`));
  } finally { fs.rmSync(f, { force: true }); fs.rmSync(out, { recursive: true, force: true }); }
});
