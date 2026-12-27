// Real build with a planted draft and a published control: the draft must not appear anywhere in the output.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execSync } from 'node:child_process';
test('drafts never reach a build', { timeout: 120000 }, () => {
  const dir = 'test-results-content', out = '.astro/draft-test';
  const write = (slug, status) => fs.writeFileSync(`${dir}/${slug}.md`, `---\ntitle: Zebra confidential ${status}\nslug: ${slug}\ndescription: ${'x'.repeat(60)}\nauthor: vincent-leguide\ndatePublished: 2026-01-01\ntopic: entrepreneurship\nformat: essay\nstatus: ${status}\n---\n\nZebra confidential.\n`);
  try {
    fs.mkdirSync(dir, { recursive: true }); write('zz-secret-draft', 'draft'); write('zz-public-control', 'published');
    execSync(`npx astro build --outDir ${out}`, { stdio: 'pipe', env: { ...process.env, TEST_CONTENT_DIR: dir } });
    const hit = fs.readdirSync(out, { recursive: true, withFileTypes: true }).filter((e) => e.isFile() && /\.(html|xml|js|json|txt)$/.test(e.name)).filter((e) => /confidential draft|zz-secret/i.test(fs.readFileSync(`${e.parentPath}/${e.name}`, 'utf8')));
    assert.deepEqual(hit.map((e) => e.name), []); assert.ok(!fs.existsSync(`${out}/zz-secret-draft`)); assert.ok(fs.existsSync(`${out}/zz-public-control/index.html`), 'the control article proves the folder was read');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); fs.rmSync(out, { recursive: true, force: true }); }
});
