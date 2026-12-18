/* User journeys across NovaOps, browser, terminal, files and NovaLab. */
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
const target = require('./helpers/target').offlinePath();
const shots = path.join(__dirname,'shots'); fs.mkdirSync(shots,{recursive:true});
let checks = 0;
function ok(condition, text) { assert.ok(condition,text); checks++; console.log('  ✓ ' + text); }
(async function () {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({viewport:{width:1440,height:900}}), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(pathToFileURL(target).href);
    await page.waitForTimeout(700); await page.click('#boot-screen');
    await page.click('#login-new'); await page.fill('#login-box input','Archivista'); await page.click('#login-box .primary');
    await page.waitForTimeout(200); await page.evaluate(() => NovaOS.UI.closeModals());
    await page.evaluate(() => {
      Object.keys(NovaOS.Catalog.SOFTWARE).forEach(id => { NovaOS.State.get().licenses[id] = true; });
      NovaOS.Desktop.buildIcons();
      NovaOS.Taskbar.buildStartMenu();
      NovaOS.Tutorial.refresh();
    });
    async function focus(id) { await page.evaluate(id => NovaOS.WM.open(id),id); }
    async function start(id) { await page.evaluate(() => NovaOS.UI.closeModals()); await focus('net'); await page.evaluate(id => NovaOS.CTF.start(id),id); }
    async function send(answer) {
      await focus('net'); await page.fill('#win-net .ctf-answer',answer); await page.click('#win-net .ctf-submit-row .primary');
      await page.evaluate(() => NovaOS.UI.closeModals());
    }
    async function download() {
      await focus('net'); await page.click('#win-net .ctf-open-evidence');
      await page.click('#win-files .case-file:last-child');
      await page.waitForSelector('#win-lab .lab-output');
    }
    async function command(text) {
      await focus('terminal'); await page.fill('#win-terminal .term-in',text); await page.press('#win-terminal .term-in','Enter');
    }
    async function navigate(url) {
      await focus('browser'); await page.fill('#win-browser .web-addr',url); await page.press('#win-browser .web-addr','Enter');
      await page.waitForFunction(() => !document.querySelector('#win-browser .web-loading'));
    }
    async function readRecord(folder, name, attach = true) {
      const archive = page.locator('#win-browser .dossier-explorer');
      await archive.getByRole('button', { name: folder, exact:true }).click();
      await archive.getByRole('button', { name, exact:true }).click();
      if (name === 'acta-312.txt') await archive.screenshot({path:path.join(shots,'archivo-aero.png')});
      if (attach) await page.click('.dossier-attach');
    }
    async function dossier(answer, records, decoy) {
      await focus('net');
      await page.click('.dossier-directory-link');
      await page.click('.dossier-service');
      if (decoy) {
        await readRecord(...decoy);
        await send(answer);
        ok(await page.locator('.ctf-flash').innerText().then(text => text.includes('falta')), 'the correct answer without supporting records is rejected');
        await focus('browser');
        await page.click('.dossier-detach');
      }
      for (const [folder,name] of records) await readRecord(folder,name);
      await page.click('.dossier-return');
      await send(answer);
    }
    async function installEra(era) {
      await page.evaluate(() => { NovaOS.WM.close('lab'); NovaOS.WM.close('files'); NovaOS.WM.close('terminal'); NovaOS.WM.close('browser'); NovaOS.WM.close('net'); NovaOS.WM.close('email'); });
      await page.click('#mission-guide');
      const before = await page.evaluate(era => ({
        coins: NovaOS.State.get().currencies.novaCoins,
        required: NovaOS.State.hardwareForEra(era - 1)?.id,
        arriving: NovaOS.State.hardwareForEra(era).id
      }), era);
      ok(await page.locator('.era-upgrade-btn').isDisabled() === Boolean(before.required), 'the upgrade only requires hardware already on sale');
      await page.click('.hardware-shop-link');
      await page.locator('.hardware-store').waitFor();
      ok(await page.locator('[data-product="' + before.arriving + '"]').count() === 0, 'MontaPC hides future hardware');
      async function installPart(id, blocksUpgrade) {
        const stats = () => page.evaluate(() => [NovaOS.State.maxEnergy(), NovaOS.State.get().data.maxMB, NovaOS.State.browserDelay()]);
        const starting = await stats();
        await page.click('.hardware-order[data-part="' + id + '"]');
        await page.click('.hardware-open-system');
        if (blocksUpgrade) ok(await page.locator('.era-upgrade-btn').isDisabled(), 'ordering a component does not install it');
        await page.click('.hardware-install[data-part="' + id + '"]');
        const after = await stats();
        ok(after[0] > starting[0] || after[1] > starting[1] || after[2] < starting[2], 'installed hardware changes a game stat');
      }
      if (before.required) await installPart(before.required, true);
      else await page.click('.hardware-open-system');
      await page.click('.era-upgrade-btn');
      await page.click('.modal-overlay .xp-btn.primary');
      await page.waitForSelector('.era-boot');
      await page.screenshot({path:path.join(shots,'era-boot-'+era+'.png'), animations:'disabled'});
      if (era === 2) await page.waitForSelector('.era-boot', {state:'detached'});
      else await page.click('.era-boot-skip');
      await page.waitForFunction(era => NovaOS.State.get().meta.era === era, era);
      ok(await page.evaluate(coins => NovaOS.State.get().currencies.novaCoins === coins, before.coins), 'the sponsored OS update preserves NovaCoins');
      await page.locator('[data-product="' + before.arriving + '"]').waitFor({state:'attached'});
      ok(true, 'the already open catalogue refreshes when the era arrives');
      if (era === 3) {
        await page.evaluate(() => NovaOS.WM.open('browser'));
        await installPart(before.arriving, false);
      }
    }
    await page.click('.first-case-coach .coach-action');
    ok(await page.locator('.case-open-brief.coach-highlight').isVisible(), 'the first mail gives context and highlights the case link');
    await page.click('.case-open-brief');
    ok(await page.locator('.ctf-start.coach-highlight').isVisible(), 'the tutorial highlights the acceptance control');
    await page.click('.ctf-start');
    ok(await page.locator('#win-net .first-case-coach').isVisible(), 'coach follows the accepted contract into NovaOps');
    ok(await page.locator('#win-net .ctf-inspect-btn').count() === 0,'NovaOps supplies an address, not an instant inspector');
    await page.click('#win-net .ctf-target-link'); await page.waitForSelector('#win-browser .case-site h1');
    ok(!(await page.locator('#win-browser .case-site').innerText()).includes('NOVA-ROOT-01'),'the flag is absent from the visible webpage');
    await page.click('#win-browser .case-site h1',{button:'right'}); await page.click('.ctx-menu button:first-child');
    ok((await page.locator('.web-devtools').innerText()).includes('NOVA-ROOT-01'),'right click opens the real target source');
    ok(await page.locator('#win-browser .coach-action').isVisible(), 'reading the source advances the guide to the handoff');
    await page.click('.web-devtools-head button'); await page.click('.case-site h1'); await page.keyboard.press('F12');
    ok(await page.locator('.web-devtools').isVisible(),'F12 works after focusing the website content');
    ok(await page.locator('#win-browser').evaluate(el => el.querySelector('.web-status').getBoundingClientRect().bottom <= el.getBoundingClientRect().bottom),'browser status and developer tools remain inside the window frame');
    await page.screenshot({path:path.join(shots,'investigation-inspector.png')});
    await send('wrong'); ok(!(await page.evaluate(() => NovaOS.CTF.isCompleted('main-source'))),'wrong evidence does not complete the case');
    await send('second try');
    ok(await page.locator('.case-guide').evaluate(el => el.open) && await page.inputValue('.ctf-answer') === 'second try', 'two misses reveal free help and preserve the draft');
    await page.click('.ctf-hint-btn');
    await page.evaluate(() => NovaOS.CTF.refresh());
    ok(await page.locator('.case-clue').isVisible() && await page.evaluate(() => NovaOS.State.get().ctf.active.hints === 1), 'the unlocked clue survives reopening');
    await send('NOVA-ROOT-01');
    ok(await page.inputValue('.ctf-answer') === '' && !(await page.locator('.case-guide').evaluate(el => el.open)), 'the next stage starts with a fresh answer and guide');
    await dossier('AR', [['Calendario','turnos.txt'],['Actas','acta-041.txt']], ['Actas','acta-018.txt']);
    ok(await page.evaluate(() => NovaOS.CTF.isCompleted('main-source')), 'source inspection and signed records finish the first case');
    await start('main-ftp');
    await focus('net'); await page.click('.ctf-open-evidence');
    await command('ftp main-ftp.ftp'); await command('get role.txt');
    ok((await page.locator('#win-terminal .term-out').innerText()).includes('530 Login required'),'FTP files require authentication');
    await command('user backup'); await command('pass wrong');
    ok((await page.locator('#win-terminal .term-out').innerText()).includes('530 Invalid credentials'),'wrong FTP passwords are rejected');
    await command('pass incremental04'); await command('ls'); await command('get missing.txt');
    ok((await page.locator('#win-terminal .term-out').innerText()).includes('550 File not found'),'FTP rejects filenames absent from the listing');
    await command('get role.txt');
    ok(await page.evaluate(() => NovaOS.State.get().ctf.active.stage === 1),'retrieving the file advances the FTP stage');
    await focus('files'); await page.getByRole('button', { name: 'role.txt', exact: true }).click();
    ok((await page.inputValue('.lab-output')).includes('ARCHITECT-IS-A-ROLE'),'retrieved role.txt can be read from My Files');
    await send('ARCHITECT-IS-A-ROLE');
    await dossier('RELEVO-12', [['Permisos','permisos.txt'],['Bajas','baja-12.txt']]);
    await start('main-null');
    await page.click('.case-support-link');
    await page.waitForSelector('.world-page');
    ok((await page.locator('.world-page').innerText()).includes('03:17 · LARK'), 'the independent studio log identifies the relevant broadcast');
    await download();
    await page.selectOption('.lab-channel','1');
    await page.locator('.lab-dial').evaluate(dial => { dial.value = 7; dial.dispatchEvent(new Event('input',{bubbles:true})); });
    ok(await page.inputValue('.lab-output') === 'LARK / NULL WAS HERE FIRST','the live dial aligns the call sign and message');
    await send('NULL WAS HERE FIRST');
    await dossier('BOBINA-6', [['Cabina','continuidad.txt'],['Fonoteca','copias.txt']]);
    await installEra(1);
    await start('main-fingerprint');
    await send('MOLDE-27');
    ok(!(await page.evaluate(() => NovaOS.CTF.isCompleted('main-fingerprint'))),'the report needs both downloaded sources');
    await download();
    ok((await page.inputValue('.lab-output')).includes('Lote: NORTE'), 'Rita’s report supplies the attributes without the template code');
    await focus('net');
    await page.click('.case-support-link');
    await page.click('.world-download-index');
    await page.getByRole('button', { name: 'wordlist.txt', exact: true }).click();
    ok((await page.inputValue('.lab-output')).includes('MOLDE-27'), 'the factory wordlist opens from My Files');
    await send('MOLDE-27');
    await dossier('ORDEN-516', [['Producción','orden-516.txt'],['Auditoría','acta-calidad.txt']]);
    await start('main-stack');
    await page.click('.case-support-link');
    await page.waitForSelector('.world-page');
    ok((await page.locator('.world-page').innerText()).includes('A12-062'), 'custody sheet distinguishes the launch envelope');
    await download();
    await page.selectOption('.lab-pack-source','A12-090');
    await page.getByRole('button', { name:'Base64 → texto',exact:true }).click();
    ok((await page.inputValue('.lab-output')).includes('CALIBRACION'), 'an unrelated envelope produces plausible but irrelevant data');
    await page.selectOption('.lab-pack-source','A12-062');
    await page.getByRole('button', { name:'Base64 → texto',exact:true }).click();
    await page.getByRole('button', { name:'ROT13',exact:true }).click();
    ok(await page.inputValue('.lab-output') === 'nova://registro/cristal','the official envelope reveals a directory address');
    await page.click('.lab-open-route');
    await page.waitForSelector('.dossier-directory');
    await dossier('ACTA-312', [['Calendario','estreno.txt'],['Operaciones','registro-operador.txt'],['Actas','acta-312.txt']], ['Actas','acta-301.txt']);
    await installEra(2);
    await start('main-packets'); await download(); await page.fill('.lab-port','80'); await page.click('.lab-controls button');
    ok(!(await page.inputValue('.lab-output')).includes('WE-ARE-NOVA'),'unrelated packets do not yield the answer');
    await page.fill('.lab-port','4444'); await page.click('.lab-controls button');
    ok((await page.inputValue('.lab-output')).includes('RADIO-TEST'),'the same port carries decoy traffic in another capture period');
    await page.selectOption('.lab-period','03:17');
    await page.click('.lab-controls button');
    ok((await page.inputValue('.lab-output')).includes('WE-ARE-NOVA'),'filtering the destination port reassembles the intended stream');
    await send('WE-ARE-NOVA');
    await dossier('BAJAS-19', [['Red','turnos-red.txt'],['Bajas','bajas-19.txt']]);
    await installEra(3);
    await start('main-final'); await focus('net'); await page.click('.ctf-target-link'); await page.waitForSelector('.case-main-final');
    await page.click('.case-main-final section',{button:'right'}); await page.click('.ctx-menu button:first-child');
    ok((await page.locator('.web-devtools').innerText()).includes('data-fallback="/mirror"'),'the final recovery page exposes an attribute clue through inspection');
    await send('/mirror'); await command('ftp main-final.ftp'); await command('user null'); await command('pass legacy'); await command('get memory.txt');
    await focus('files'); await page.click('.case-file:last-child'); await page.fill('.lab-candidate','memory'); await page.click('.lab-controls button');
    ok((await page.inputValue('.lab-output')).includes('cd69b4957f06cd818d7bf3d61980e291'),'the recovered final archive can be analyzed independently');
    await send('memory'); await download(); await page.click('.lab-controls button:first-child');
    await page.locator('.lab-controls button').nth(2).click();
    ok(await page.inputValue('.lab-output') === 'WE-REMEMBER-YOU','the final memory package has its own answer');
    await send('WE-REMEMBER-YOU');
    await dossier('PACTO-07', [['Política','politica.txt'],['Actas','pacto-07.txt']]);
    await focus('net'); await page.click('.ctf-ending-card:first-child'); await page.evaluate(() => NovaOS.UI.closeModals());
    ok(await page.evaluate(() => NovaOS.CTF.mainProgress() === 7 && NovaOS.State.get().ctf.ending === 'free'),'the entire campaign remains completable across the new application flow');
    await start('end-photo');
    await download();
    await page.fill('.lab-shift','3');
    await page.click('.lab-controls button');
    ok(await page.inputValue('.lab-output') === 'MUELLE SIETE', 'the photographer left a legible location');
    await send('MUELLE SIETE');
    await dossier('ROLLO-38', [['Barrio','persiana.txt'],['Negativos','contactos.txt']]);
    await start('end-seat');
    await download();
    await page.click('.lab-controls button:first-child');
    await page.locator('.lab-controls button').nth(2).click();
    ok(await page.inputValue('.lab-output') === 'SILLA PARA TI', 'the reunion invitation decodes in NovaLab');
    await send('SILLA PARA TI');
    await dossier('MESA-14', [['Salón','plano.txt'],['Caja','cierre.txt']]);
    ok(await page.evaluate(() => NovaOS.State.get().ctf.completed['end-seat'].independent), 'the second postgame case awards an independent seal');
    const beforeReplay = await page.evaluate(() => {
      NovaOS.Tutorial.openContracts('main-stack');
      const state = NovaOS.State.get();
      return { xp: state.currencies.xp, closed: state.ctf.completed['main-stack'].at };
    });
    await page.click('.case-replay');
    await send('nova://registro/cristal');
    await dossier('ACTA-312', [['Calendario','estreno.txt'],['Operaciones','registro-operador.txt'],['Actas','acta-312.txt']]);
    ok(await page.evaluate(before => {
      const state = NovaOS.State.get();
      const closed = state.ctf.completed['main-stack'];
      return closed.at === before.closed && closed.reviewedRevision === 2 && state.currencies.xp === before.xp;
    }, beforeReplay), 'reinvestigating a closed case preserves its original completion and does not award XP again');
    ok(await page.evaluate(() => NovaOS.CTF.activeDefinition({jobId:'main-stack'}).stages[0].answer === 'THE-ARCHITECT-REPEATS'),
      'an accepted case from a previous save retains its original stage definition');
    await start('side-guestbook'); await navigate('nova://case/side-guestbook/0');
    await page.click('.case-side-guestbook section',{button:'right'}); await page.click('.ctx-menu button:first-child');
    ok((await page.locator('.web-devtools').innerText()).includes('GUESTBOOK-ADMIN'),'the secondary fan website uses the browser inspection flow');
    await send('GUESTBOOK-ADMIN');
    await dossier('RESERVA-8', [['Agenda','agenda.txt'],['Locales','sala-ocho.txt']]);
    await start('side-photos'); await command('ftp side-photos.ftp'); await command('user photo'); await command('pass vacaciones'); await command('get access.txt');
    await dossier('ALBUM-31', [['Pedidos','ticket-ana.txt'],['Álbumes','album-31.txt']]);
    ok(await page.evaluate(()=>NovaOS.CTF.isCompleted('side-photos')),'the recovered access log leads to the correct photo album');
    await page.evaluate(()=>{NovaOS.State.get().inventory.tools.rainbow=1;});
    await start('side-hash'); await download(); await page.click('.lab-controls button:last-child');
    ok((await page.inputValue('.lab-output')).includes('password') && await page.evaluate(()=>NovaOS.State.get().inventory.tools.rainbow===0),'rainbow tables retain their function and consume one item');
    await send('password');
    await dossier('PIEZA-05', [['Visitas','plano.txt'],['Fichas','pieza-05.txt']]);
    await start('side-radio'); await download(); await page.fill('.lab-shift','5'); await page.click('.lab-controls button');
    ok(await page.inputValue('.lab-output')==='RADIO GHOST ONLINE','the secondary radio transmission is solvable in NovaLab');
    await send('RADIO GHOST ONLINE');
    await dossier('HOJA-59', [['Producción','protocolo.txt'],['Hojas','hoja-59.txt']]);
    await start('side-archive'); await download(); await page.click('.lab-controls button:first-child');
    ok(await page.inputValue('.lab-output')==='PACKET-GHOST','the secondary archive attachment decodes correctly');
    await send('PACKET-GHOST');
    await dossier('FONDO-18', [['Entregas','acta-entrega.txt'],['Fondos','fondo-18.txt']]);
    await start('end-daily');
    const daily = await page.evaluate(() => {
      const active = NovaOS.State.get().ctf.active;
      const stages = NovaOS.CTF.activeDefinition(active).stages;
      return { key: active.key, tape: stages[0], radio: stages[1] };
    });
    await focus('net'); await page.click('.case-support-link'); await page.waitForSelector('.world-page');
    ok((await page.locator('.world-page').innerText()).includes(daily.radio.shift + ' posiciones'),'the shift log publishes what the echo needs');
    await download();
    const opButton = { base64: 'Base64 → texto', hex: 'Hex → texto', reverse: 'Invertir', rot13: 'ROT13' };
    for (const op of daily.tape.recipe) await page.getByRole('button', { name: opButton[op], exact: true }).click();
    ok(await page.inputValue('.lab-output') === daily.tape.answer,'today’s generated tape decodes with the recipe from the log');
    await send(daily.tape.answer);
    await download(); await page.fill('.lab-shift', String(daily.radio.shift)); await page.click('.lab-controls button');
    ok(await page.inputValue('.lab-output') === daily.radio.answer,'today’s generated radio message decodes with the logged shift');
    await send(daily.radio.answer);
    await dossier('SELLO-09', [['Turnos','turno.txt'],['Sellos','sello-09.txt']]);
    ok(await page.evaluate(key => !!NovaOS.State.get().ctf.completed[key], daily.key),'the completed echo credits the acceptance date');
    ok(await page.evaluate(() => NovaOS.State.get().ctf.daily.streak === 1 && !!NovaOS.State.get().ctf.daily.best),'the echo keeps a personal record and streak');
    await start('side-exif'); await navigate('nova://case/side-exif/0');
    await page.click('.case-side-exif section',{button:'right'}); await page.click('.ctx-menu button:first-child');
    ok((await page.locator('.web-devtools').innerText()).includes('DateTimeOriginal=2009:06:18'),'the Metro photo case hides its date in the image metadata');
    await send('2009-06-18');
    await dossier('IMG_0618.JPG', [['Cámara','carrete.txt'],['Álbumes','album-2009.txt']]);
    ok(await page.evaluate(() => NovaOS.CTF.isCompleted('side-exif')),'a new Metro case can be finished');
    await focus('net'); await page.getByRole('button', { name: 'Tablero', exact: true }).click();
    await page.locator('.cork-loose').first().click(); await page.locator('.cork-loose').first().click();
    await page.locator('.cork-tie').nth(0).click(); await page.locator('.cork-tie').nth(1).click();
    ok(await page.evaluate(() => NovaOS.State.get().ctf.board.links.length === 1),'two pinned clues can be tied with thread');
    await page.waitForFunction(() => document.querySelectorAll('.cork-threads line').length === 1);
    await page.click('.cork-report');
    ok(await page.evaluate(() => NovaOS.State.get().docs.some(d => d.id === 'board-report' && d.text.includes('CONEXIONES'))),'the board files a report in My Files');
    const themed = [];
    for (let era=0;era<4;era++) {
      await page.evaluate(e => {NovaOS.State.get().meta.era=e;NovaOS.Desktop.refresh();},era);
      themed.push(await page.locator('.desktop-icon img[data-icon="ic-browser"]').getAttribute('src'));
      await navigate(['nova://club56','nova://brillame','nova://suscribete','nova://oraculo'][era]);
      ok(await page.locator('.egg-web').count() === 1,'era '+era+' has an original, independently navigable website');
      await page.screenshot({path:path.join(shots,'internet-era-'+era+'.png')});
      const bounds=await page.locator('.web-content').evaluate(el=>({width:el.clientWidth,scroll:el.scrollWidth}));
      ok(bounds.scroll<=bounds.width+1,'era '+era+' website fits the browser');
    }
    ok(new Set(themed).size===4,'already rendered program icons change in all four eras');
    await navigate('nova://club56'); await page.fill('.egg-guestbook input','<img src=x onerror=alert(1)>'); await page.click('.egg-guestbook button');
    await page.waitForFunction(()=>!!document.querySelector('.egg-guestbook'));
    ok((await page.locator('.egg-56').innerText()).includes('<img src=x onerror=alert(1)>') && await page.locator('.egg-56 img').count()===0,'guestbook input is rendered as text and cannot inject HTML');
    await navigate('nova://suscribete'); await page.click('[data-cookie="no"]'); await page.waitForFunction(()=>!document.querySelector('.egg-cookie'));
    ok(await page.evaluate(()=>NovaOS.State.get().browser.webPrefs.cookies==='no'),'rejecting imaginary cookies is remembered');
    await navigate('nova://oraculo'); await page.fill('#oracle-question','Necesito descansar'); await page.click('.egg-oracle-form button');
    ok((await page.locator('.egg-oracle-answer').innerText()).includes('Siesta-as-a-Service'),'the fictional assistant responds with its scripted satire');
    await page.selectOption('[data-secret="secret-oracle"] select', 'Modo local');
    await page.click('[data-secret="secret-oracle"] .secret-complete');
    await navigate('nova://club56');
    await page.click('[data-secret="secret-stars"] .secret-complete');
    await navigate('nova://brillame');
    await page.selectOption('[data-secret="secret-gloss"] select', 'IMG_0317.JPG');
    await page.click('[data-secret="secret-gloss"] .secret-complete');
    await navigate('nova://suscribete');
    await page.selectOption('[data-secret="secret-plus"] select', 'Basic');
    await page.click('[data-secret="secret-plus"] .secret-complete');
    ok(await page.evaluate(() => Object.keys(NovaOS.State.get().meta.webRewards).length === 4), 'each era website rewards a different side errand');
    await focus('settings');
    await page.click('[data-settings-tab="apariencia"]');
    await page.click('[data-wallpaper="secret-oracle"]');
    ok(await page.locator('#desktop.wp-secret-oracle').count() === 1, 'a discovered wallpaper can be equipped in the Control Panel');
    const md5 = await page.evaluate(()=>NovaOS.CTF.jobs.every(j=>j.stages.every(s=>s.kind!=='hash'||NovaOS.Digest.md5(s.answer)===s.hash)));
    ok(md5,'every authored hash agrees with the actual MD5 algorithm');
    await page.evaluate(()=>{NovaOS.State.saveNow();NovaOS.State.loadGame();});
    ok(await page.evaluate(() => NovaOS.State.get().settings.wallpaper === 'secret-oracle' && NovaOS.State.get().hardware['nova-link'] === 'installed'), 'collected wallpaper and installed hardware survive saving and loading');
    ok(await page.evaluate(()=>NovaOS.State.get().docs.filter(d=>d.ctf).length>=7 && NovaOS.State.get().browser.webPrefs.cookies==='no'),'downloaded evidence and website choices survive save/load');
    ok(errors.length===0,'no uncaught browser errors: '+errors.join('; '));
    const migrated = await page.evaluate(() => {
      const old = NovaOS.State.get();
      delete old.hardware;
      old.docs = old.docs.filter(doc => doc.id !== 'case-main-fingerprint-0');
      old.docs.push({ id:'case-main-fingerprint-0', title:'Ficha antigua', text:'Conservar', ctf:{jobId:'main-fingerprint',stage:0,kind:'hash'} });
      NovaOS.Save.save(old);
      NovaOS.State.loadGame();
      const current = NovaOS.State.get();
      return current.meta.era === 3 && current.hardware['nova-link'] === 'installed'
        && current.docs.some(doc => doc.id === 'case-main-fingerprint-0-legacy' && doc.text === 'Conservar' && doc.ctf.kind === 'reference');
    });
    ok(migrated, 'older saves keep their era and archive their original evidence');
    const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' });
    await mobile.goto(pathToFileURL(target).href);
    await mobile.tap('#boot-screen');
    await mobile.tap('#login-new');
    await mobile.fill('#login-box input','Operadora');
    await mobile.tap('#login-box .primary');
    await mobile.tap('.modal-overlay .primary');
    ok(await mobile.evaluate(() => {
      const state = NovaOS.State.get();
      return Object.keys(state.licenses).sort().join(',') === 'browser,email,net' && state.currencies.cash === 50;
    }), 'starter kit installs only three free apps');
    await mobile.tap('.case-open-brief');
    await mobile.tap('.ctf-start');
    await mobile.screenshot({path:path.join(shots,'first-case-mobile.png')});
    await mobile.tap('.ctf-target-link');
    await mobile.waitForSelector('.case-main-source');
    await mobile.locator('#win-browser button[title="Opciones de página"]').tap();
    await mobile.locator('.ctx-menu button').first().tap();
    ok(await mobile.locator('.web-devtools').isVisible(),'a narrow touch screen can open the inspector using the View menu');
    await mobile.tap('#win-browser .coach-action');
    ok(await mobile.locator('#win-net .ctf-answer').evaluate(input=>document.activeElement===input),'the coach returns to the answer field on a touch screen');
    ok(await mobile.locator('#win-net').evaluate(el=>el.getBoundingClientRect().right<=innerWidth),'NovaOps fits a 390px viewport');
    console.log('\n'+checks+' investigation checks passed');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exit(1);});
