// Cand vine George (de doua ori pe fiecare nivel), Boon ii spune lui Killer si Killer raspunde (8 decembrie 2026,
// tools/voci/george.py, GEORGE_VOICE, STR gtalk.<nivel>.<mid|nest>.b / .k, Snd.georgeSay, drawGeorgeTalk).
// 1. Fiecare nivel are cate doua dialoguri (la jumatate si la cuib), in romana si engleza, cu clipuri: intai Boon, apoi Killer.
// 2. Toate replicile sunt diferite (alta replica de fiecare data cand vine George).
// 3. Textele din STR sunt aceleasi ca in tools/voci/george.py.
// 4. Cand vine George pe nivelul 1, se spune intai replica lui Boon, apoi a lui Killer, fiecare in difuzorul eroului ei,
//    cu balonul deasupra celui care vorbeste; intre timp ceilalti nu vorbesc; la cuib vine dialogul de cuib.
// Scrie OK sau NEREUSIT, apoi "errors N".
const { chromium } = require('./pw.js');
const { execSync } = require('child_process');
(async () => {
  const browser = await chromium.launch({ executablePath: require('./pw.js').chrome, headless: true, args: ['--no-sandbox', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, permissions: ['microphone'] });
  const page = await ctx.newPage();
  const errs = []; let fails = 0;
  const check = (name, ok, info) => { console.log((ok ? 'OK        ' : 'NEREUSIT  ') + name + (ok ? '' : '  ' + JSON.stringify(info))); if (!ok) fails++; };
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  await page.goto(require('./pw.js').url);
  await page.waitForTimeout(800);
  await page.mouse.click(900, 500); await page.waitForTimeout(500);
  const py = JSON.parse(execSync("python3 -c \"import sys,json; sys.path.insert(0,'tools/voci'); import george as G; print(json.dumps(G.GEORGE, ensure_ascii=False))\"", { cwd: require('path').join(__dirname, '..') }).toString());
  const t1 = await page.evaluate((py) => {
    const out = { levels: [], missing: [], wrong: [], texts: [] };
    const keep = Opt.lang;
    for (const ch of chapters()) {
      if (ch.kind !== 'level') continue;
      const key = ch.def.key; out.levels.push(key);
      for (const kind of ['mid', 'nest']) for (const lang of ['ro', 'en']) {
        const v = (GEORGE_VOICE[lang] || {})[key + '.' + kind];
        if (!v || v.length !== 2 || v[0].w !== 0 || v[1].w !== 1 || !v[0].d || !v[1].d) out.missing.push(key + '.' + kind + '/' + lang);
        Opt.lang = lang;
        for (const w of ['b', 'k']) { const s = T('gtalk.' + key + '.' + kind + '.' + w); out.texts.push(lang + ':' + s); if (!s || s.indexOf('gtalk.') === 0) out.missing.push('STR ' + key + '.' + kind + '.' + w + '/' + lang); }
      }
    }
    for (const [key, kind, B, K] of py) for (const [w, X] of [['b', B], ['k', K]]) for (const [lang, i] of [['ro', 0], ['en', 2]]) {
      Opt.lang = lang; const s = T('gtalk.' + key + '.' + kind + '.' + w); if (s !== X[i]) out.wrong.push([key, kind, w, lang, s, X[i]]);
    }
    Opt.lang = keep;
    return out;
  }, py);
  check('fiecare nivel (' + t1.levels.length + ') are doua dialoguri cu voce, in romana si engleza, Boon si apoi Killer', t1.levels.length >= 10 && t1.missing.length === 0, t1.missing.slice(0, 8));
  check('toate replicile sunt diferite', new Set(t1.texts).size === t1.texts.length, t1.texts.length);
  check('textele din joc sunt cele din tools/voci/george.py', t1.wrong.length === 0 && py.length === 2 * t1.levels.length, t1.wrong.slice(0, 3));
  const t2 = await page.evaluate(async () => {
    const G = __game, S = G.Snd, out = {};
    const res = await S.listOutputs(true);
    if (res && res.list.length) for (let k = 0; k < 2; k++) await S.setSink(k, res.list[Math.min(k, res.list.length - 1)]);
    const d = S.debug();
    const meter = bus => { if (!bus) return () => 0; const an = bus.context.createAnalyser(); an.fftSize = 2048; bus.connect(an); const b = new Float32Array(2048); return () => { an.getFloatTimeDomainData(b); let m = 0; for (const v of b) m = Math.max(m, Math.abs(v)); return m; }; };
    const m = [meter(d.outs[0]), meter(d.outs[1])], peak = [[0, 0], [0, 0]];
    const chIdx = (kind, n) => chapters().findIndex(c => c.kind === kind && c.n === n);
    const orig = G.Input.poll; G.Input.poll = function (dt) { orig(dt); G.Input.slots[0].joined = G.Input.slots[1].joined = true; };      // two players, nobody touches anything
    const play = async (i) => {           // the chapter, past its loading and its start card, as a child would (a click)
      G.Game.goLevel(i); const t0 = performance.now();
      while (G.Game.state !== 'play' && performance.now() - t0 < 20000) { await new Promise(r => setTimeout(r, 50)); if (G.Game.state === 'intro') { G.UI.introT = 2; G.UI.click = { x: 960, y: 540 }; } }
      S.introStop(); for (const h of G.P.heroes) h.inv = 999;
    };
    await play(chIdx('level', 0));
    const listen = async (ms, until) => {
      const seen = [], boxes = []; let quiet = true; const t0 = performance.now();
      while (performance.now() - t0 < ms) {
        await new Promise(r => setTimeout(r, 60));
        const ln = S.georgeLine();
        if (ln && ln.idx >= 0) {
          if (seen[seen.length - 1] !== ln.w) seen.push(ln.w);
          peak[ln.w][0] = Math.max(peak[ln.w][0], m[0]()); peak[ln.w][1] = Math.max(peak[ln.w][1], m[1]());
          if (G.P.gtalkBox) boxes.push(G.P.gtalkBox.w);
          if (S.talk(ln.w, 'hurt') >= 0) quiet = false;
        }
        if (until && until(ln, seen)) break;
      }
      return { seen, boxes: [...new Set(boxes)], quiet, key: G.P.gtalk };
    };
    startDuel('mid');
    out.mid = await listen(20000, (ln, seen) => !ln && seen.length >= 2);
    out.after = S.georgeLine();
    G.P.duel = null; startDuel('nest');
    out.nest = await listen(4000, (ln, seen) => seen.length >= 1);
    S.georgeStop();
    await play(chIdx('level', 9)); startDuel('mid'); out.cave = G.P.gtalk; S.georgeStop();
    out.sinks = !!(d.outs[0] && d.outs[1]); out.peak = peak.map(p => p.map(v => +v.toFixed(3)));
    return out;
  });
  check('la jumatate, pe nivelul 1: intai Boon, apoi Killer', t2.mid.key === 'glade.mid' && t2.mid.seen.join() === '0,1', t2.mid);
  check('balonul e deasupra celui care vorbeste', t2.mid.boxes.join() === '0,1', t2.mid.boxes);
  check('cat vorbesc despre George, alt cuvant nu se aude', t2.mid.quiet, t2.mid);
  check('dialogul se termina', t2.after === null, t2.after);
  check('la cuib vine dialogul de cuib', t2.nest.key === 'glade.nest' && t2.nest.seen[0] === 0, t2.nest);
  check('pe alt nivel, alt dialog', t2.cave === 'cave.mid', t2.cave);
  if (t2.sinks) check('Boon vorbeste din difuzorul lui, Killer din al lui', t2.peak[0][0] > 0.01 && t2.peak[1][1] > 0.01 && t2.peak[0][0] > t2.peak[0][1] * 2 && t2.peak[1][1] > t2.peak[1][0] * 2, t2.peak);
  console.log(fails ? 'george-voci NEREUSIT' : 'george-voci OK');
  console.log('errors ' + errs.length); errs.slice(0, 5).forEach(e => console.log('  ' + e));
  await browser.close();
})();
