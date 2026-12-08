// "Caută difuzorul controllerului" (2 decembrie 2026): cand Chrome stie deja difuzoarele nu intreaba nimic; altfel spune de ce
// intreaba de microfon; un difuzor care se numeste controller e ales singur; fara controller, ecranul spune ce a gasit si ca trebuie
// cablu USB; un controller bagat sau scos in timpul jocului e gasit singur (fara nicio intrebare). Unde exista alegatorul de difuzoare
// (selectAudioOutput), el e folosit in locul microfonului. Iesirile audio sunt false (--use-fake-device-for-media-stream).
// Partea a sasea: comanda WebHID care porneste difuzorul DualShock 4 (cu un navigator.hid fals).
const { chromium } = require('./pw.js');
let bad = 0;
const check = (name, ok, data) => { console.log((ok ? 'ok     ' : 'NEREUSIT ') + name + (data !== undefined ? '  ' + JSON.stringify(data) : '')); if (!ok) bad++; };
async function open(browser, perm, hid) {
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, permissions: perm ? ['microphone'] : [] });
  const page = await ctx.newPage(), errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  // a spy on the microphone question, and a way to rename (or hide) the fake speakers
  await page.addInitScript(() => {
    const md = navigator.mediaDevices, gum = md.getUserMedia.bind(md), en = md.enumerateDevices.bind(md);
    // __locked: like a real Chrome before the microphone permission (the fake UI here shows the names at once): no speaker names
    window.__gum = 0; window.__ren = {}; window.__hide = {}; window.__locked = false;
    // __liveOnly: like Chrome on a page opened from a file: the names show only while a microphone stream is open
    window.__live = 0; window.__liveOnly = false; window.__sinkLive = [];
    md.getUserMedia = async c => { window.__gum++; window.__locked = false; const st = await gum(c);
      window.__live++; let on = true; for (const t of st.getTracks()) { const stop = t.stop.bind(t); t.stop = () => { if (on) { on = false; window.__live--; } stop(); }; } return st; };
    const ss = AudioContext.prototype.setSinkId;
    AudioContext.prototype.setSinkId = function (id) { window.__sinkLive.push(window.__live); return ss.call(this, id); };
    md.enumerateDevices = async () => {
      const ds = await en(), out = [];
      for (const d of ds) {
        if (d.kind !== 'audiooutput') { out.push(d); continue; }
        if (window.__hide[d.deviceId]) continue;
        const hidden = window.__locked || (window.__liveOnly && window.__live <= 0);
        out.push({ kind: d.kind, deviceId: hidden ? '' : d.deviceId, groupId: d.groupId, label: d.label && !hidden ? (window.__ren[d.deviceId] || d.label) : '' });
      }
      return out;
    };
  });
  // a fake WebHID with one DualShock 4 (second model): on a cable it has output report 5, over Bluetooth it has not
  if (hid) await page.addInitScript(() => {
    const hidT = new EventTarget(); window.__hidLog = []; window.__hidMode = 'usb'; window.__hidGranted = [];
    const mk = usb => ({ vendorId: 0x054c, productId: 0x09cc, productName: 'Wireless Controller', opened: false,
      collections: [{ usagePage: 1, usage: 5, outputReports: usb ? [{ reportId: 5 }] : [{ reportId: 17 }] }],
      async open() { this.opened = true; },
      async sendReport(id, data) { window.__hidLog.push(['out', id, Array.from(data)]); },
      async sendFeatureReport(id, data) { window.__hidLog.push(['feat', id, Array.from(data)]); } });
    hidT.getDevices = async () => window.__hidGranted.slice();
    hidT.requestDevice = async o => {
      window.__hidReq = o.filters;
      if (window.__hidMode === 'gesture') throw new DOMException('Must be handling a user gesture to show a permission request.', 'SecurityError');
      const d = mk(window.__hidMode === 'usb'); window.__hidDev = d; window.__hidGranted = [d]; return [d];
    };
    Object.defineProperty(navigator, 'hid', { value: hidT, configurable: true });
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

  // 6. WebHID: "Pornește difuzorul din controller" sends the DualShock 4 the speaker volume (report 0x05) and the route (feature 0xE0 00 03)
  ({ page, ctx, errs: e1 } = await open(browser, true, true));
  const H = () => page.evaluate(() => ({ log: window.__hidLog, req: window.__hidReq, msg: __game.UI.set ? __game.UI.set.msg : null }));
  const rowHas = await page.evaluate(() => { const G = __game, sl = G.Input.slots[0], was = sl.pad; G.openSettings(); G.UI.set.page = 'pad'; G.UI.set.p = 0; sl.pad = 0;
    const r = G.settingsRows().map(x => x.label); sl.pad = was; return r.includes(G.T('spk.hid')); });
  check('6a. pagina controllerului are "Pornește difuzorul din controller"', rowHas);
  await page.evaluate(() => { window.__hidLog = []; window.__hidMode = 'usb'; padSpeakerOn(0); }); await page.waitForTimeout(600);
  let h = await H();
  const r5 = h.log.find(x => x[0] === 'out'), fe = h.log.find(x => x[0] === 'feat');
  check('6b. fereastra Chrome cere doar DualShock 4 (Sony 054C)', h.req && h.req.every(f => f.vendorId === 0x054c) && h.req.some(f => f.productId === 0x09cc), h.req);
  check('6c. raportul 0x05: 31 de octeti, 0x80 / volum 0x4F / 0x85', r5 && r5[1] === 5 && r5[2].length === 31 && r5[2][0] === 0x80 && r5[2][21] === 0x4F && r5[2][22] === 0x85 && r5[2].filter(v => v).length === 3, r5);
  check('6d. raportul 0xE0: 00 03 (canalul drept in difuzor), dupa 0x05', fe && fe[1] === 0xE0 && fe[2].join(',') === '0,3' && h.log.indexOf(r5) < h.log.indexOf(fe), fe);
  const list6 = await page.evaluate(() => __game.UI.set.spk.list);
  check('6e. dupa comanda, jocul cauta singur difuzorul controllerului', Array.isArray(list6) && list6.length > 0, h.msg);
  await page.evaluate(() => { window.__hidLog = []; navigator.hid.dispatchEvent(Object.assign(new Event('connect'), { device: window.__hidDev })); }); await page.waitForTimeout(400);
  h = await H();
  check('6f. controllerul bagat din nou: comanda pleaca singura', h.log.filter(x => x[0] === 'out').length === 1 && h.log.filter(x => x[0] === 'feat').length === 1, h.log.length);
  await page.evaluate(() => { window.__hidLog = []; __game.restoreSpeakers(); }); await page.waitForTimeout(400);
  h = await H();
  check('6g. la pornirea jocului: comanda pleaca singura (controller deja permis)', h.log.some(x => x[0] === 'feat'), h.log.length);
  await page.evaluate(() => { window.__hidLog = []; window.__hidMode = 'bt'; padSpeakerOn(0); }); await page.waitForTimeout(500);
  h = await H();
  check('6h. pe Bluetooth: nimic trimis, mesajul spune cablu USB', !h.log.length && h.msg === (await page.evaluate(() => __game.T('spk.hid.bt'))), h);
  await page.evaluate(() => { window.__hidLog = []; window.__hidMode = 'gesture'; padSpeakerOn(0); }); await page.waitForTimeout(500);
  h = await H();
  check('6i. fara clic sau tasta: mesajul spune mouse sau Enter', !h.log.length && h.msg === (await page.evaluate(() => __game.T('spk.hid.gesture'))), h.msg);
  errs.push(...e1); await ctx.close();

  // 7. a page opened from a file (as on the owner's Mac): the speakers show only while the microphone stream is open.
  //    The game keeps it open while it lists and chooses, then closes it by itself.
  ({ page, ctx, errs: e1 } = await open(browser, false));
  const ids7 = await page.evaluate(async () => (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audiooutput' && d.deviceId !== 'default' && d.deviceId !== 'communications').map(d => d.deviceId));
  await page.evaluate(id => { window.__liveOnly = true; window.__ren[id] = 'Wireless Controller'; __game.CONFIG.padSpeaker.hold = 2; }, ids7[1]);
  const noNames = await page.evaluate(async () => (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audiooutput').every(d => !d.label && !d.deviceId));
  check('7a. fara flux de microfon: Chrome nu da nici nume, nici id (ca in consola de pe Mac)', noNames);
  s = await find(page, 0);
  const sl7 = await page.evaluate(() => ({ sinkLive: window.__sinkLive.slice(), live: window.__live, held: __game.Snd.held() }));
  check('7b. difuzoarele se vad si controllerul e ales', s.gum === 1 && s.list && s.list.includes('Wireless Controller') && s.sink[0] === 'Wireless Controller' && s.outs[0], s);
  check('7c. setSinkId e chemat cat fluxul e deschis', sl7.sinkLive.length > 0 && sl7.sinkLive.every(n => n > 0), sl7);
  await page.waitForTimeout(2600);
  const after7 = await page.evaluate(() => ({ live: window.__live, held: __game.Snd.held(), out: __game.Snd.debug().outs[0] ? __game.Snd.debug().outs[0].context.state : null }));
  check('7d. dupa cateva secunde fluxul se inchide singur, iar controllerul ramane difuzorul eroului', after7.live === 0 && !after7.held && after7.out === 'running', after7);
  errs.push(...e1); await ctx.close();

  // 8. I7 (3 December 2026): two DualShock 4 on cables have the same name. Each hero gets his own controller, never both the same one;
  //    each hero's sounds (and his pet's) go only to his controller; a player on the keyboard is heard from the computer.
  ({ page, ctx, errs: e1 } = await open(browser, true));
  const ids8 = await page.evaluate(async () => (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audiooutput' && d.deviceId !== 'default' && d.deviceId !== 'communications').map(d => d.deviceId));
  const PADN = 'Wireless Controller (054c:09cc)';
  await page.evaluate(([a, b, n]) => { window.__ren[a] = n; window.__ren[b] = n; }, [ids8[0], ids8[1], PADN]);
  const who = () => page.evaluate(() => { const G = __game, d = G.Snd.debug(); return { id: G.Opt.sinkId.slice(), sink: G.Opt.sink.slice(), out: [0, 1].map(k => Object.keys(d.sinks).find(id => d.outs[k] && d.sinks[id].bus === d.outs[k]) || null), msg: G.UI.set ? G.UI.set.msg : null }; });
  await find(page, 0); s = await find(page, 1);
  let w = await who();
  check('8a. doua controllere cu acelasi nume: fiecare erou are controllerul lui', w.out[0] && w.out[1] && w.out[0] !== w.out[1] && w.id[0] === w.out[0] && w.id[1] === w.out[1], w);
  check('8b. in lista se deosebesc: al doilea e "(2)"', s.list && s.list.includes(PADN) && s.list.includes(PADN + ' (2)'), s.list);
  const r8 = await page.evaluate(() => { const S = __game.Snd; return { step: [S.route('step', 0), S.route('step', 1)], voice: [S.route(null, 0), S.route(null, 1)], pet: [S.route('woof', 1), S.route('meow', 0), S.route('psst', 1), S.route('pop', 0), S.route('gift', 1)], no: S.route('no', 0), world: [S.route('click', 0), S.route('plate', 1), S.route('pop')] }; });
  check('8c. sunetele lui Boon doar in controllerul lui, ale lui Killer doar in al lui (si vocea)', r8.step.join() === 'hero0,hero1' && r8.voice.join() === 'hero0,hero1', r8);
  check('8d. sunetele animalelor: Lola la Boon, Caine la Killer', r8.pet.join() === 'hero1,hero0,hero1,hero0,hero1' && r8.no === 'hero0', r8);
  check('8e. sunetele lumii (mecanisme) raman in calculator', r8.world.join() === 'amb,amb,amb', r8.world);
  const kb8 = await page.evaluate(() => { const G = __game, S = G.Snd, was = G.Opt.ctrl[0]; G.Opt.ctrl[0] = 'kb'; const r = [S.route('step', 0), S.route(null, 0), S.route('psst', 0), S.route('step', 1)]; G.Opt.ctrl[0] = was; return r; });
  check('8f. Boon la tastatura: sunetele lui si ale Lolei in calculator; ale lui Killer tot in controllerul lui', kb8.join() === 'chr,chr,amb,hero1', kb8);
  // saved and started again: each hero back on his own controller (by id); an old save with only the name: still two different ones
  await page.evaluate(() => { const G = __game; G.Save.write(); G.Snd.setSink(0, null); G.Snd.setSink(1, null); G.restoreSpeakers(); }); await page.waitForTimeout(1200);
  const w2 = await who();
  check('8g. dupa pornire: fiecare pe controllerul lui (dupa id)', w2.out[0] === w.out[0] && w2.out[1] === w.out[1], w2);
  await page.evaluate(n => { const G = __game; G.Opt.sinkId[0] = G.Opt.sinkId[1] = ''; G.Opt.sink[0] = G.Opt.sink[1] = n; G.Snd.setSink(0, null); G.Snd.setSink(1, null); G.restoreSpeakers(); }, PADN); await page.waitForTimeout(1200);
  const w3 = await who();
  check('8h. salvare veche (doar numele): tot doua controllere diferite', w3.out[0] && w3.out[1] && w3.out[0] !== w3.out[1], w3);
  // the two the wrong way round: Boon picks Killer's controller, they trade
  await page.evaluate(() => { const G = __game; G.openSettings(); G.UI.set.page = 'pad'; G.UI.set.p = 0; }); await find(page, 0);
  const before = await who();
  await page.evaluate(() => { const G = __game, sp = G.UI.set.spk, j = sp.list.findIndex(d => d.id === G.Opt.sinkId[1]); sp.i[0] = j - 1; pickSpeaker(0, 1); }); await page.waitForTimeout(1200);
  const tr = await who();
  check('8i. Boon alege controllerul lui Killer: fac schimb, niciodata acelasi in amandoua', tr.out[0] === before.out[1] && tr.out[1] === before.out[0] && tr.out[0] !== tr.out[1], { before, tr });
  // only one controller left: Killer does not get Boon's, the screen says whose it is
  await page.evaluate(id => { window.__hide[id] = true; navigator.mediaDevices.dispatchEvent(new Event('devicechange')); }, tr.out[1]); await page.waitForTimeout(1500);
  s = await find(page, 1); const w4 = await who(), takenMsg = await page.evaluate(() => __game.T('spk.taken', __game.CONFIG.heroes[0].name));
  check('8j. un singur controller: Killer nu-l ia pe al lui Boon, ecranul spune al cui e', w4.out[0] && !w4.out[1] && w4.msg === takenMsg, w4);
  errs.push(...e1); await ctx.close();

  // 9. (8 December 2026) Seen on the owner's Mac: both controllers on cables, the music and all sounds came out of one controller.
  //    9a: the Mac made a controller its sound output: the music and the world go to the computer's own speakers anyway.
  ({ page, ctx, errs: e1 } = await open(browser, true));
  const ids9 = await page.evaluate(async () => (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audiooutput' && d.deviceId !== 'default' && d.deviceId !== 'communications').map(d => d.deviceId));
  await page.evaluate(([a, b, n]) => { window.__ren.default = 'Default - ' + n; window.__ren[a] = n; window.__ren[b] = 'MacBook Pro Speakers'; __game.restoreSpeakers(); }, [ids9[0], ids9[1], PADN]);
  await page.waitForTimeout(1200);
  const m9 = await page.evaluate(id => { const S = __game.Snd; return { main: S.mainOut(), sink: S.debug().ac.sinkId === id, music: S.route('step', 0) }; }, ids9[1]);
  check('9a. Mac-ul are controllerul ca iesire: muzica merge in boxele calculatorului', m9.main === 'MacBook Pro Speakers' && m9.sink, m9);
  await page.evaluate(() => { window.__ren.default = 'Default - MacBook Pro Speakers'; navigator.mediaDevices.dispatchEvent(new Event('devicechange')); }); await page.waitForTimeout(1200);
  const m9b = await page.evaluate(() => { const S = __game.Snd; return { main: S.mainOut(), sink: S.debug().ac.sinkId }; });
  check('9b. iesirea Mac-ului inapoi pe boxe: muzica merge iar dupa Mac', m9b.main === 'MacBook Pro Speakers' && m9b.sink === '', m9b);
  errs.push(...e1); await ctx.close();
  //    9c: two controllers, nothing chosen before: one search gives each hero his own controller (the second one too).
  ({ page, ctx, errs: e1 } = await open(browser, true));
  const ids9c = await page.evaluate(async () => (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audiooutput' && d.deviceId !== 'default' && d.deviceId !== 'communications').map(d => d.deviceId));
  await page.evaluate(([a, b, n]) => { window.__ren[a] = n; window.__ren[b] = n; }, [ids9c[0], ids9c[1], PADN]);
  await find(page, 0); await page.waitForTimeout(800);
  const w9 = await who(), where = await page.evaluate(() => __game.UI.set.msg);
  check('9c. o singura cautare: fiecare erou primeste controllerul lui', w9.out[0] && w9.out[1] && w9.out[0] !== w9.out[1] && w9.id[0] === w9.out[0] && w9.id[1] === w9.out[1], w9);
  check('9d. ecranul spune unde se aude muzica si fiecare erou', /^Muzica: Fake Default Audio Output\. Boon: Wireless Controller.*\. Killer: Wireless Controller/.test(where), where);
  errs.push(...e1); await ctx.close();
  //    9e: WebHID: Chrome's window gives one controller at a time; with two on cables the screen asks for the second one.
  ({ page, ctx, errs: e1 } = await open(browser, true, true));
  await page.evaluate(() => {
    const pad = i => ({ id: 'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)', index: i, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })) });
    navigator.getGamepads = () => [pad(0), pad(1)];
    const G = __game; G.openSettings(); G.UI.set.page = 'pad'; G.UI.set.p = 0; padSpeakerOn(0);
  });
  await page.waitForTimeout(800);
  const h9 = await page.evaluate(() => ({ msg: __game.UI.set.msg, want: __game.T('spk.hidMore') }));
  check('9e. doua controllere, unul ales in fereastra Chrome: ecranul cere si al doilea', h9.msg === h9.want, h9);
  errs.push(...e1); await ctx.close();

  console.log(bad ? 'NEREUSIT' : 'difuzor-controller OK');
  console.log('errors', errs.length); errs.slice(0, 6).forEach(e => console.log(e));
  await browser.close();
})();
