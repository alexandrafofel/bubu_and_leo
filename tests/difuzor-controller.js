// "Caută difuzorul controllerului" (2 decembrie 2026): cand Chrome stie deja difuzoarele nu intreaba nimic; altfel spune de ce
// intreaba de microfon; un difuzor care se numeste controller e ales singur; fara controller, ecranul spune ce a gasit si ca trebuie
// cablu USB; un controller bagat sau scos in timpul jocului e gasit singur (fara nicio intrebare). Unde exista alegatorul de difuzoare
// (selectAudioOutput), el e folosit in locul microfonului. Iesirile audio sunt false (--use-fake-device-for-media-stream).
const { chromium } = require('./pw.js');
let bad = 0;
const check = (name, ok, data) => { console.log((ok ? 'ok     ' : 'NEREUSIT ') + name + (data !== undefined ? '  ' + JSON.stringify(data) : '')); if (!ok) bad++; };
async function open(browser, perm) {
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, permissions: perm ? ['microphone'] : [] });
  const page = await ctx.newPage(), errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  // a spy on the microphone question, and a way to rename (or hide) the fake speakers
  await page.addInitScript(() => {
    const md = navigator.mediaDevices, gum = md.getUserMedia.bind(md), en = md.enumerateDevices.bind(md);
    // __locked: like a real Chrome before the microphone permission (the fake UI here shows the names at once): no speaker names
    window.__gum = 0; window.__ren = {}; window.__hide = {}; window.__locked = false;
    md.getUserMedia = c => { window.__gum++; window.__locked = false; return gum(c); };
    md.enumerateDevices = async () => {
      const ds = await en(), out = [];
      for (const d of ds) {
        if (d.kind !== 'audiooutput') { out.push(d); continue; }
        if (window.__hide[d.deviceId]) continue;
        out.push({ kind: d.kind, deviceId: d.deviceId, groupId: d.groupId, label: d.label && !window.__locked ? (window.__ren[d.deviceId] || d.label) : '' });
      }
      return out;
    };
  });
  await page.goto(require('./pw.js').url);
  await page.waitForTimeout(800);
  await page.mouse.click(900, 500); await page.waitForTimeout(600);
  return { page, ctx, errs };
}
const state = page => page.evaluate(() => { const G = __game, s = G.UI.set; return { msg: s ? s.msg : null, list: s && s.spk.list ? s.spk.list.map(d => d.label) : null, i: s ? s.spk.i.slice() : null, sink: G.Opt.sink.slice(), gum: window.__gum, outs: G.Snd.debug().outs.map(o => !!o) }; });
const find = async (page, k) => { await page.evaluate(k => { const G = __game; G.openSettings(); G.UI.set.page = 'pad'; G.UI.set.p = k; G.findSpeakers(k); }, k); await page.waitForTimeout(1500); return state(page); };
(async () => {
  const browser = await chromium.launch({ executablePath: require('./pw.js').chrome, headless: true, args: ['--no-sandbox', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const errs = [];

  // 1. Chrome already knows the speakers (microphone allowed): nothing is asked. No controller among them: the screen says what it found.
  let { page, ctx, errs: e1 } = await open(browser, true);
  const ids = await page.evaluate(async () => (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audiooutput' && d.deviceId !== 'default' && d.deviceId !== 'communications').map(d => d.deviceId));
  check('0. Chrome are difuzoare false (cel putin doua)', ids.length >= 2, ids.length);
  let s = await find(page, 0);
  check('1a. difuzoarele se vad deja: nicio intrebare de microfon', s.gum === 0 && s.list && s.list.length >= 2, s);
  check('1b. fara controller: spune ce a gasit si ca trebuie cablu USB', /USB/.test(s.msg) && s.list.every(l => s.msg.includes(l)) && s.sink[0] === '', s.msg);

  // 2. a controller plugged in while Settings is open: found by itself and chosen for the hero, still nothing asked
  await page.evaluate(id => { window.__ren[id] = 'Wireless Controller'; navigator.mediaDevices.dispatchEvent(new Event('devicechange')); }, ids[1]);
  await page.waitForTimeout(1500); s = await state(page);
  check('2a. controller bagat: ales singur pentru erou', s.sink[0] === 'Wireless Controller' && s.outs[0], s);
  check('2b. tot fara intrebare de microfon', s.gum === 0, s.gum);
  const outOk = await page.evaluate(() => __game.Snd.debug().outs[0].context.state);
  check('2c. iesirea controllerului merge', outOk === 'running', outOk);

  // 3. the controller pulled out: its sounds go to the computer, nothing asked; plugged in again: back on the controller
  await page.evaluate(id => { window.__hide[id] = true; navigator.mediaDevices.dispatchEvent(new Event('devicechange')); }, ids[1]);
  await page.waitForTimeout(1500); s = await state(page);
  check('3a. controller scos: sunetele lui merg in calculator, fara intrebare', !s.outs[0] && s.gum === 0 && s.sink[0] === 'Wireless Controller', s);
  await page.evaluate(id => { delete window.__hide[id]; navigator.mediaDevices.dispatchEvent(new Event('devicechange')); }, ids[1]);
  await page.waitForTimeout(1500); s = await state(page);
  const back = await page.evaluate(() => { const o = __game.Snd.debug().outs[0]; return o ? o.context.state : null; });
  check('3b. controller bagat din nou: sunetele se intorc in el', s.outs[0] && back === 'running' && s.gum === 0, { s, back });
  errs.push(...e1); await ctx.close();

  // 4. Chrome does not know the speakers yet: the screen says why it asks about the microphone, then asks once
  ({ page, ctx, errs: e1 } = await open(browser, false));
  await page.evaluate(() => { window.__locked = true; });
  const names0 = await page.evaluate(async () => (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audiooutput').map(d => d.label));
  check('4a. fara voie: Chrome nu arata numele difuzoarelor', names0.every(l => !l), names0);
  await page.evaluate(() => { const md = navigator.mediaDevices, g = md.getUserMedia; md.getUserMedia = c => { window.__askMsg = __game.UI.set.msg; return g(c); }; });
  s = await find(page, 1);
  const askMsg = await page.evaluate(() => window.__askMsg), want = await page.evaluate(() => __game.T('spk.ask'));
  check('4b. inainte de intrebare: ecranul spune ca e doar pentru difuzoare', askMsg === want, askMsg);
  check('4c. o singura intrebare, apoi difuzoarele se vad', s.gum === 1 && s.list && s.list.length >= 2, s);
  s = await find(page, 1);
  check('4d. a doua cautare: nicio intrebare noua', s.gum === 1, s.gum);
  errs.push(...e1); await ctx.close();

  // 5. a browser with a speaker chooser: it is used instead of the microphone, and the chosen speaker goes to the hero
  ({ page, ctx, errs: e1 } = await open(browser, false));
  await page.evaluate(() => {
    window.__locked = true;
    navigator.mediaDevices.selectAudioOutput = async () => {      // the chooser: picks the second fake speaker and calls it a controller
      window.__sel = (window.__sel || 0) + 1; window.__locked = false;
      const ds = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audiooutput' && d.deviceId !== 'default' && d.deviceId !== 'communications');
      window.__ren[ds[1].deviceId] = 'DUALSHOCK 4'; return { kind: 'audiooutput', deviceId: ds[1].deviceId, label: 'DUALSHOCK 4' };
    };
  });
  s = await find(page, 0);
  const sel = await page.evaluate(() => window.__sel);
  check('5. alegatorul de difuzoare in loc de microfon; difuzorul ales merge la erou', sel === 1 && s.gum === 0 && s.sink[0] === 'DUALSHOCK 4' && s.outs[0], { sel, s });
  errs.push(...e1); await ctx.close();

  console.log(bad ? 'NEREUSIT' : 'difuzor-controller OK');
  console.log('errors', errs.length); errs.slice(0, 6).forEach(e => console.log(e));
  await browser.close();
})();
