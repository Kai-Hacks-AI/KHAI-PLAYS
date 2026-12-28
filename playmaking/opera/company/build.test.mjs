import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildDist } from './build.mjs';

const companyDir = dirname(fileURLToPath(import.meta.url));
const operaDir = resolve(companyDir, '..');
const sharedDir = join(operaDir, 'shared');
const distDir = join(companyDir, 'dist');
const isWindows = process.platform === 'win32';

function copyRuntimeDeps(destNodeModules) {
  mkdirSync(destNodeModules, { recursive: true });
  const sources = [
    join(sharedDir, 'lang-check', 'node_modules'),
    join(operaDir, 'skills', 'khai-dramaturg', 'node_modules'),
  ];
  for (const srcRoot of sources) {
    if (!existsSync(srcRoot)) continue;
    for (const entry of readdirSync(srcRoot, { withFileTypes: true })) {
      if (entry.name.startsWith('.') || entry.name === '@types' || entry.name === 'typescript') continue;
      const target = join(destNodeModules, entry.name);
      if (!existsSync(target)) {
        cpSync(join(srcRoot, entry.name), target, { recursive: true });
      }
    }
  }
}

function quoteCmdArg(arg) {
  const s = String(arg);
  if (!/[\s"&|<>^()%]/.test(s)) return s;
  return `"${s.replaceAll('%', '%%').replaceAll('"', '""')}"`;
}

function runNpm(args, options = {}) {
  const candidates = [
    process.env.npm_execpath,
    join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js'),
    join(dirname(process.execPath), '..', 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js'),
  ].filter(Boolean);
  const npmCli = candidates.find(candidate => candidate.endsWith('.js') && existsSync(candidate));
  if (npmCli) {
    return execFileSync(process.execPath, [npmCli, ...args], { ...options, encoding: 'utf8', windowsHide: true });
  }
  return execFileSync(isWindows ? 'npm.cmd' : 'npm', args, { ...options, encoding: 'utf8', windowsHide: true });
}

function runBin(binDir, binName, args, options = {}) {
  if (isWindows) {
    const cmdLine = [join(binDir, `${binName}.cmd`), ...args].map(quoteCmdArg).join(' ');
    return spawnSync(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', `"${cmdLine}"`], {
      ...options,
      encoding: 'utf8',
      windowsVerbatimArguments: true,
      windowsHide: true,
    });
  }
  return spawnSync(join(binDir, binName), args, { ...options, encoding: 'utf8', windowsHide: true });
}

function assertInstalledBins(tmp, binDir, appDir, label) {
  // Zero-argument usage strings must reference installed bin names, never source paths
  const objUsage = runBin(binDir, 'khai-check-object', []);
  assert.match(objUsage.stderr, /Usage: khai-check-object /);
  assert.doesNotMatch(objUsage.stderr, /\.ts\b/);
  const perUsage = runBin(binDir, 'khai-check-persona', []);
  assert.match(perUsage.stderr, /Usage: khai-check-persona /);
  assert.doesNotMatch(perUsage.stderr, /\.ts\b/);
  const langUsage = runBin(binDir, 'khai-lang-check', []);
  assert.match(langUsage.stderr, /usage: khai-lang-check /);
  assert.doesNotMatch(langUsage.stderr, /lang-check\.mjs/);
  assert.match(langUsage.stderr, /\[--root <folder>\]/);

  const playRepo = join(tmp, `play-repo-${label}`);
  const specs = makeFixtures(playRepo);
  const git = (...args) => execFileSync('git', args, { cwd: playRepo, encoding: 'utf8', windowsHide: true }).trim();
  git('init', '-q');
  git('config', 'user.name', 'Smoke Test');
  git('config', 'user.email', 'smoke@example.invalid');
  git('config', 'commit.gpgsign', 'false');
  git('add', '.');
  git('commit', '-qm', 'Smoke fixtures (en, de, da)');
  const rev = git('rev-parse', 'HEAD');

  for (const s of specs) {
    const objRes = runBin(binDir, 'khai-check-object', [`plays/${s.dir}/play.md`, `plays/${s.dir}/persona.md`], { cwd: playRepo });
    assert.equal(objRes.status, 0, `${label} ${s.lang} khai-check-object: ${objRes.stderr}${objRes.stdout}`);

    const perRes = runBin(binDir, 'khai-check-persona', [`plays/${s.dir}/persona.md`], { cwd: playRepo });
    assert.equal(perRes.status, 0, `${label} ${s.lang} khai-check-persona: ${perRes.stderr}${perRes.stdout}`);

    const langPlay = runBin(binDir, 'khai-lang-check', ['--gate-detection', `plays/${s.dir}/play.md`], { cwd: playRepo });
    assert.equal(langPlay.status, 0, `${label} ${s.lang} khai-lang-check play: ${langPlay.stderr}${langPlay.stdout}`);
    const playReport = JSON.parse(langPlay.stdout);
    assert.ok(Array.isArray(playReport.files) && playReport.files.length >= 2, `${label} ${s.lang} expected Play + linked elements JSON`);
    assert.equal(playReport.files[0].structural, 'PASS', `${label} ${s.lang} Play structural`);
    assert.equal(playReport.files[0].detection, 'PASS', `${label} ${s.lang} Play detection`);

    const langBook = runBin(binDir, 'khai-lang-check', ['--gate-detection', `plays/${s.dir}/sourcebook.md`], { cwd: playRepo });
    assert.equal(langBook.status, 0, `${label} ${s.lang} khai-lang-check sourcebook: ${langBook.stderr}${langBook.stdout}`);
    const bookReport = JSON.parse(langBook.stdout);
    assert.equal(bookReport.files?.length, 1, `${label} ${s.lang} expected Sourcebook JSON`);
    assert.equal(bookReport.files[0].structural, 'PASS', `${label} ${s.lang} Sourcebook structural`);
    assert.equal(bookReport.files[0].detection, 'PASS', `${label} ${s.lang} Sourcebook detection`);
  }

  // Faulty language-mismatch file must exit 1 AND emit parsed JSON detection FAIL (cannot pass if silent)
  const mismatchFile = join(tmp, `mismatch-${label}.md`);
  writeFileSync(
    mismatchFile,
    readFileSync(join(playRepo, 'plays', 'harbor-en', 'persona.md'), 'utf8').replace('language: en', 'language: de'),
  );
  const mismatchRes = runBin(binDir, 'khai-lang-check', ['--gate-detection', mismatchFile]);
  assert.equal(mismatchRes.status, 1, `${label} mismatch should exit 1, got ${mismatchRes.status}: ${mismatchRes.stdout}${mismatchRes.stderr}`);
  const mismatchJson = JSON.parse(mismatchRes.stdout);
  assert.equal(mismatchJson.files?.[0]?.detection, 'FAIL', `${label} expected detection FAIL in JSON`);

  // Broken Persona (missing Tell) must exit 1
  const brokenPersona = join(tmp, `broken-persona-${label}.md`);
  writeFileSync(
    brokenPersona,
    readFileSync(join(playRepo, 'plays', 'harbor-en', 'persona.md'), 'utf8').replace(/## Tell[\s\S]*$/, ''),
  );
  const brokenRes = runBin(binDir, 'khai-check-persona', [brokenPersona]);
  assert.equal(brokenRes.status, 1, `${label} broken Persona should exit 1`);

  // The casting script has no short name. It is called by its path, as the shipped guide says, once the Dramaturg brings it.
  const casting = join(binDir, '..', '@kaihacksai', 'khai-plays-opera', 'skills', 'khai-dramaturg', 'scripts', 'casting.js');
  if (existsSync(join(operaDir, 'skills', 'khai-dramaturg', 'scripts', 'casting.ts'))) {
    const runCasting = (...args) => spawnSync(process.execPath, [casting, ...args], { cwd: playRepo, encoding: 'utf8', windowsHide: true });
    const usage = runCasting();
    assert.equal(usage.status, 2, `${label} casting: ${usage.stderr}`);
    assert.match(usage.stderr, /usage: node casting\.js /);
    const across = runCasting('--repo', playRepo, '--across');
    assert.equal(across.status, 0, `${label} casting --across: ${across.stderr}${across.stdout}`);
  }

  // LORE index & query via short bins over all 3 Plays
  const loreRes = runBin(binDir, 'khai-build-lore-index', ['--repo', playRepo, '--revision', rev], { cwd: appDir });
  assert.equal(loreRes.status, 0, `${label} lore-index: ${loreRes.stderr}${loreRes.stdout}`);
  const index = JSON.parse(loreRes.stdout);
  assert.deepEqual(index.diagnostics, []);
  const indexFile = join(tmp, `lore-index-${label}.json`);
  writeFileSync(indexFile, loreRes.stdout);

  const queryRes = runBin(
    binDir,
    'khai-query-lore',
    ['--index', indexFile, '--kind', 'claim', '--key', 'plays/havn-da/sourcebook.md#vandstand-vindue'],
    { cwd: appDir },
  );
  assert.equal(queryRes.status, 0, `${label} query-lore: ${queryRes.stderr}${queryRes.stdout}`);
  const q = JSON.parse(queryRes.stdout);
  assert.ok(q.reverse.definite.includes('authored:plays/havn-da/play.md'), `${label} expected reverse edge in query-lore`);
}

function makeFixtures(playRepo) {
  const specs = [
    {
      dir: 'harbor-en',
      lang: 'en',
      title: 'Harbor Crossing',
      desc: 'A short English smoke-test Play for verifying installed OPERA tools.',
      pTitle: '"Maren: Harbor Watchkeeper"',
      pName: 'Maren',
      pBody: {
        tax: 'Human',
        owner: 'Harbor smoke test.',
        proj: 'She stands by the bollard watching the tide gauge with a steady voice and a folded schedule.',
        act: 'She hangs the departure board once the water clears the lower stone.',
        shad: 'She assumes a quiet crossing means an empty landing.',
        tell: 'Her fingers tap the brass clasp of the lantern.',
      },
      arc: 'The watchkeeper waits for slack water and opens the ferry gate before dusk.',
      trig: 'When the tide gauge touches the lower mark, the watchkeeper hangs the board.',
      stakes: 'Leaving early risks grounding the boat; waiting too long misses the last train.',
      claimId: 'tide-window',
      pubId: 'url:https://example.invalid/harbor-note',
      pubTitle: 'Harbor Note',
      originNote: 'Invented English fixture note for offline package smoke test.',
      claimText: 'Established for this fixture only: the ferry waits until slack water.',
      encText: 'Links the ferry schedule condition to the watchkeeper projection.',
    },
    {
      dir: 'hafen-de',
      lang: 'de',
      title: 'Am Hafensteg',
      desc: 'A short German smoke-test Play for verifying installed OPERA tools.',
      pTitle: '"Greta: Hafenwärterin"',
      pName: 'Greta',
      pBody: {
        tax: 'Mensch',
        owner: 'Hafen-Prüfstück.',
        proj: 'Sie steht ruhig am alten Poller und beobachtet die dunkle Strömung mit klarer Stimme und einem gefalteten Fahrplan.',
        act: 'Sie hängt die hölzerne Tafel erst auf, wenn das Wasser den unteren Stein freigibt.',
        shad: 'Sie hält eine stille Überfahrt immer für eine leere Landestelle.',
        tell: 'Ihr Daumen streicht nervös über den Messingverschluss der Laterne.',
      },
      arc: 'Die Wärterin wartet auf das ruhige Wasser und öffnet das Tor rechtzeitig vor dem Einbruch der Dunkelheit.',
      trig: 'Sobald der Pegel die untere Markierung erreicht, hängt sie die Tafel sichtbar an den Pfahl.',
      stakes: 'Wer zu früh ablegt, riskiert die Grundberührung; wer zu lange wartet, verliert den letzten Zug.',
      claimId: 'pegel-fenster',
      pubId: 'url:https://example.invalid/hafen-notiz',
      pubTitle: 'Hafennotiz',
      originNote: 'Erfundene deutsche Prüfanmerkung für den Paketschnelltest.',
      claimText: 'Nur für diesen Test festgelegt: die Fähre wartet auf ruhiges Wasser.',
      encText: 'Verbindet die Pegelbedingung mit der Erscheinung der Wärterin.',
    },
    {
      dir: 'havn-da',
      lang: 'da',
      title: 'Ved Havnebroen',
      desc: 'A short Danish smoke-test Play for verifying installed OPERA tools.',
      pTitle: '"Freja: Havnevagt"',
      pName: 'Freja',
      pBody: {
        tax: 'Menneske',
        owner: 'Havne-prøvestykke.',
        proj: 'Hun står roligt ved pullerten og følger den mørke strøm med en klar stemme og en sammenfoldet køreplan.',
        act: 'Hun hænger det lille træskilt op, så snart vandet slipper den nederste sten.',
        shad: 'Hun tror altid, at en stille overfart betyder en tom landingsplads.',
        tell: 'Hendes fingre trommer ganske svagt mod lanternens messinglås.',
      },
      arc: 'Havnevagten venter på det rolige vand og åbner lågen til færgen, før mørket falder helt på.',
      trig: 'Når måleren når den nederste streg, hænger hun skiltet op på stolpen.',
      stakes: 'Sejler båden for tidligt, risikerer den at gå på grund; venter de for længe, misser de det sidste tog.',
      claimId: 'vandstand-vindue',
      pubId: 'url:https://example.invalid/havne-note',
      pubTitle: 'Havnenote',
      originNote: 'Opdigtet dansk testnote til pakkekontrol uden for lageret.',
      claimText: 'Kun fastsat til denne test: færgen venter på roligt vand.',
      encText: 'Forbinder vandstandskravet med havnevagtens fremtræden.',
    },
  ];

  for (const s of specs) {
    const d = join(playRepo, 'plays', s.dir);
    mkdirSync(d, { recursive: true });
    writeFileSync(
      join(d, 'sourcebook.md'),
      [
        '---',
        'lore: 1',
        `language: ${s.lang}`,
        'publications:',
        `  - id: ${s.pubId}`,
        `    title: ${s.pubTitle}`,
        '    year: 2024',
        '    authors:',
        '      - name: Example, Alex',
        'claims:',
        `  - id: ${s.claimId}`,
        '    evidence:',
        `      - ${s.pubId}`,
        'encodings:',
        '  - id: arrival-timing',
        `    target: plays/${s.dir}/persona.md#projection`,
        '    basis:',
        `      - plays/${s.dir}/sourcebook.md#${s.claimId}`,
        '---',
        '',
        `# ${s.pubTitle}`,
        '',
        '## Line of Work',
        '',
        s.originNote,
        '',
        '## Origin',
        '',
        `- Language: ${s.lang}`,
        '- Edition: 2024',
        '',
        s.originNote,
        '',
        '## Restrictions',
        '',
        `### ${s.claimId}`,
        '',
        s.claimText,
        '',
        '## Encoding',
        '',
        '### arrival-timing',
        '',
        s.encText,
        '',
      ].join('\n'),
    );
    writeFileSync(
      join(d, 'persona.md'),
      [
        '---',
        `title: ${s.pTitle}`,
        'type: persona',
        `language: ${s.lang}`,
        '---',
        '',
        `# ${s.pName}`,
        '',
        '## Taxonomy',
        '',
        s.pBody.tax,
        '',
        '## Owner',
        '',
        s.pBody.owner,
        '',
        '## Projection',
        '',
        s.pBody.proj,
        '',
        '## Action',
        '',
        s.pBody.act,
        '',
        '## Shadow',
        '',
        s.pBody.shad,
        '',
        '## Tell',
        '',
        s.pBody.tell,
        '',
      ].join('\n'),
    );
    writeFileSync(
      join(d, 'play.md'),
      [
        '---',
        `title: ${s.title}`,
        'type: play',
        `description: ${s.desc}`,
        `language: ${s.lang}`,
        '---',
        '',
        `# ${s.title}`,
        '',
        '## Estate',
        '',
        `Source: [${s.pubTitle}](sourcebook.md#origin)`,
        '',
        '## Name',
        '',
        s.title,
        '',
        '## Arc',
        '',
        s.arc,
        '',
        '## Company',
        '',
        `- Uses (required) [${s.pName}](persona.md#projection)`,
        '',
        '## Triggers',
        '',
        s.trig,
        '',
        '## Stakes',
        '',
        s.stakes,
        '',
      ].join('\n'),
    );
  }

  return specs;
}

test('build is deterministic, places identical shared sourcebook, rewrites shipped docs, and excludes dev/eval/10-intent files', t => {
  const tmp = mkdtempSync(join(tmpdir(), 'khai-opera-dist-det-'));
  t.after(() => rmSync(tmp, { recursive: true, force: true }));

  const first = buildDist(distDir);
  const secondDir = join(tmp, 'second');
  const second = buildDist(secondDir);
  assert.deepEqual(first, second);

  for (const rel of first) {
    assert.ok(
      readFileSync(join(distDir, rel)).equals(readFileSync(join(secondDir, rel))),
      `non-deterministic file: ${rel}`,
    );
  }

  const canonicalSourcebook = readFileSync(join(sharedDir, 'sourcebook', 'sourcebook.md'));
  for (const skill of ['khai-director', 'khai-dramaturg', 'khai-playwright']) {
    const placed = readFileSync(join(distDir, 'skills', skill, 'references', 'sourcebook.md'));
    assert.ok(placed.equals(canonicalSourcebook), `sourcebook mismatch in ${skill}`);
  }

  // No shipped page or script of the Dramaturg names a source file, and each command names a script that is there
  const dramaturg = first.filter(rel => rel.startsWith('skills/khai-dramaturg/'));
  const scripts = readdirSync(join(operaDir, 'skills', 'khai-dramaturg', 'scripts')).filter(name => name.endsWith('.ts') && !name.endsWith('.test.ts'));
  for (const rel of dramaturg) {
    const text = readFileSync(join(distDir, rel), 'utf8');
    for (const name of scripts) assert.ok(!new RegExp(`(?<![\\w-])${name.replace('.', '\\.')}\\b`).test(text), `${rel} names ${name}`);
    for (const [, path] of text.matchAll(/node node_modules\/@kaihacksai\/khai-plays-opera\/(\S+?\.m?js)\b/g)) {
      assert.ok(first.includes(path), `${rel} calls ${path}, which isn't in the package`);
    }
  }

  // Verify AGENTS.md opens with role framing suitable for #363 agents arm
  const agents = readFileSync(join(distDir, 'AGENTS.md'), 'utf8');
  assert.match(agents, /^# Working with OPERA/u);
  assert.match(agents, /## If the package is installed/u);

  // Verify shipped README carries zero repo build commands
  const readme = readFileSync(join(distDir, 'README.md'), 'utf8');
  assert.doesNotMatch(readme, /build\.mjs|build\.test\.mjs/);

  // Verify all 5 bin scripts start with node shebang
  const distPkg = JSON.parse(readFileSync(join(distDir, 'package.json'), 'utf8'));
  for (const [binName, relPath] of Object.entries(distPkg.bin)) {
    const content = readFileSync(join(distDir, relPath), 'utf8').replaceAll('\r\n', '\n');
    assert.ok(content.startsWith('#!/usr/bin/env node\n'), `${binName} missing shebang`);
  }

  for (const rel of first) {
    assert.doesNotMatch(rel, /\.ts$|\.test\.|fixtures\/|10-intent\/|evaluation\/|rehearsals\/|material\/|foundations\/|architecture\/|shared\.json|node_modules\//);
  }
});

test('buildDist refuses temp root, non-empty temp dir, and symlink escape without deleting sentinels', t => {
  const sandbox = mkdtempSync(join(tmpdir(), 'khai-opera-safedel-'));
  t.after(() => rmSync(sandbox, { recursive: true, force: true }));
  const sandboxTmp = join(sandbox, 'tmp');
  const outsideDir = join(sandbox, 'outside');
  const foreignDir = join(sandboxTmp, 'other');
  const escapeLink = join(sandboxTmp, 'escape-link');
  const outsideSub = join(outsideDir, 'sub');
  mkdirSync(foreignDir, { recursive: true });
  mkdirSync(outsideSub, { recursive: true });
  symlinkSync(outsideDir, escapeLink, 'junction');

  const cases = [
    ['temp root', sandboxTmp, join(sandboxTmp, 'sentinel.txt')],
    ['non-empty dir inside temp', foreignDir, join(foreignDir, 'keep.txt')],
    ['symlink escaping temp', join(escapeLink, 'sub'), join(outsideSub, 'keep.txt')],
  ];
  const buildUrl = new URL('./build.mjs', import.meta.url).href;
  for (const [label, target, sentinel] of cases) {
    writeFileSync(sentinel, 'KEEP');
    const probe = spawnSync(
      process.execPath,
      ['--input-type=module', '-e', `import { buildDist } from ${JSON.stringify(buildUrl)}; buildDist(${JSON.stringify(target)});`],
      {
        env: { ...process.env, TMPDIR: sandboxTmp, TEMP: sandboxTmp, TMP: sandboxTmp },
        encoding: 'utf8',
        windowsHide: true,
      },
    );
    assert.notEqual(probe.status, 0, `${label}: buildDist must refuse unsafe target`);
    assert.ok(existsSync(sentinel), `${label}: sentinel file was deleted!`);
    assert.equal(readFileSync(sentinel, 'utf8'), 'KEEP', `${label}: sentinel file changed!`);
  }
});

test('real npm install of packed tarball links all 5 commands and passes en/de/da + faulty checks', t => {
  const tmp = mkdtempSync(join(tmpdir(), 'khai-opera-npminstall-'));
  t.after(() => rmSync(tmp, { recursive: true, force: true }));

  buildDist(distDir);
  const packDir = join(tmp, 'pack');
  mkdirSync(packDir, { recursive: true });
  const tgzName = runNpm(['pack', '--pack-destination', packDir, distDir]).trim().split(/\r?\n/).at(-1);
  const tgzPath = join(packDir, tgzName);

  const tarEntries = execFileSync('tar', ['-tzf', tgzName], { cwd: packDir, encoding: 'utf8', windowsHide: true })
    .trim()
    .split(/\r?\n/);
  for (const entry of tarEntries) {
    assert.doesNotMatch(entry, /\.ts$|\.test\.|fixtures\/|10-intent\/|evaluation\/|rehearsals\/|material\/|foundations\/|architecture\/|shared\.json|node_modules\//);
  }

  const consumerDir = join(tmp, 'consumer');
  mkdirSync(consumerDir, { recursive: true });
  writeFileSync(join(consumerDir, 'package.json'), JSON.stringify({ name: 'opera-consumer-smoke', private: true, version: '0.0.0' }, null, 2));
  runNpm(['install', '--prefer-offline', '--no-audit', '--no-fund', '--ignore-scripts', tgzPath], { cwd: consumerDir });

  assertInstalledBins(tmp, join(consumerDir, 'node_modules', '.bin'), consumerDir, 'npminstall');
});

test('retained offline manual-extract smoke test checks all 5 bins using installed files only', t => {
  const tmp = mkdtempSync(join(tmpdir(), 'khai-opera-smoke-'));
  t.after(() => rmSync(tmp, { recursive: true, force: true }));

  buildDist(distDir);
  const packDir = join(tmp, 'pack');
  mkdirSync(packDir, { recursive: true });
  const tgzName = runNpm(['pack', '--pack-destination', packDir, distDir]).trim().split(/\r?\n/).at(-1);

  const appDir = join(tmp, 'app');
  const pkgRoot = join(appDir, 'node_modules', '@kaihacksai', 'khai-plays-opera');
  const binDir = join(appDir, 'node_modules', '.bin');
  mkdirSync(pkgRoot, { recursive: true });
  mkdirSync(binDir, { recursive: true });
  cpSync(join(packDir, tgzName), join(pkgRoot, tgzName));
  execFileSync('tar', ['-xzf', tgzName, '--strip-components=1'], { cwd: pkgRoot, windowsHide: true });
  rmSync(join(pkgRoot, tgzName));
  copyRuntimeDeps(join(appDir, 'node_modules'));

  const pkgJson = JSON.parse(readFileSync(join(pkgRoot, 'package.json'), 'utf8'));
  for (const [binName, relPath] of Object.entries(pkgJson.bin)) {
    const target = join(pkgRoot, relPath);
    if (isWindows) {
      writeFileSync(join(binDir, `${binName}.cmd`), `@echo off\r\n"${process.execPath}" "${target}" %*\r\n`);
    } else {
      chmodSync(target, 0o755);
      symlinkSync(target, join(binDir, binName));
    }
  }

  assertInstalledBins(tmp, binDir, appDir, 'manual');
});
