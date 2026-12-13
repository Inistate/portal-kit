// Run on Windows with Chrome installed. Use a disposable skills root, never the user's profile.
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'portal codex '));
const skills = path.join(temp, '.agents', 'skills');
const target = path.join(skills, 'inistate-portal');
const kit = path.join(target, 'kit');

function install() {
  return spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass',
    '-File', path.join(root, 'codex', 'install.ps1'), '-SkillsRoot', skills], { encoding: 'utf8' });
}

function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? files(file) : [file];
  });
}

try {
  const first = install();
  assert.equal(first.status, 0, first.stderr || String(first.error));
  const skill = path.join(target, 'SKILL.md');
  assert.deepEqual(files(skills).filter(file => path.basename(file) === 'SKILL.md'), [skill]);
  assert.match(fs.readFileSync(skill, 'utf8'), /^---\r?\nname: inistate-portal\r?\ndescription: .+/);
  assert.deepEqual(fs.readFileSync(path.join(kit, 'REFERENCE.md')), fs.readFileSync(path.join(root, 'kit', 'SKILL.md')));
  assert.ok(!fs.existsSync(path.join(kit, 'install.ps1')));
  assert.ok(!files(kit).some(file => file.split(path.sep).includes('shots')));

  fs.writeFileSync(skill, 'old version');
  const other = path.join(skills, 'another-skill');
  fs.mkdirSync(other);
  fs.writeFileSync(path.join(other, 'SKILL.md'), 'keep me');
  const update = install();
  assert.equal(update.status, 0, update.stderr);
  assert.deepEqual(fs.readFileSync(skill), fs.readFileSync(path.join(root, 'codex', 'SKILL.md')));
  assert.equal(fs.readFileSync(path.join(other, 'SKILL.md'), 'utf8'), 'keep me');

  for (const dir of ['dev', 'sdk', 'template', 'samples']) {
    for (const file of files(path.join(root, 'kit', dir))) {
      const relative = path.relative(path.join(root, 'kit'), file);
      if (relative.split(path.sep).some(part => ['shots', 'design', 'node_modules'].includes(part))) continue;
      assert.deepEqual(fs.readFileSync(path.join(kit, relative)), fs.readFileSync(file), relative);
    }
  }
  const check = spawnSync(process.execPath, [path.join(kit, 'dev', 'check.js'),
    path.join(kit, 'samples', 'leave-overview'), '--deploy'], {
    stdio: 'inherit',
    env: { ...process.env, PLAYWRIGHT_CORE: process.env.PLAYWRIGHT_CORE || path.dirname(require.resolve('playwright-core/package.json')) }
  });
  assert.equal(check.status, 0);

  fs.unlinkSync(path.join(target, '.inistate-portal-kit'));
  fs.writeFileSync(skill, 'unmanaged');
  assert.match(install().stderr, /Unmanaged folder/);
  assert.equal(fs.readFileSync(skill, 'utf8'), 'unmanaged');
  console.log('PASS  Codex install, update, shared files, single skill and unmanaged folder protection');
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
