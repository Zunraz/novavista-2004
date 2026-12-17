/* NovaLab and the fictional FTP client. Evidence is stored with the player's documents. */
(function () {
  'use strict';
  var NS = window.NovaOS, U = NS.Util;
  var selected = null, ftp = null;
  function tr(es, en) { return NS.I18n && NS.I18n.get() === 'en' ? en : es; }
  function target() {
    var a = NS.State.get().ctf.active;
    var j = NS.CTF.activeDefinition(a);
    return j && j.stages[a.stage] ? { active: a, job: j, stage: j.stages[a.stage] } : null;
  }
  function attachment(t, index) {
    var s = t.job.stages[index], text = '';
    if (s.kind === 'hash') text = 'ACCOUNT=' + (t.job.id === 'main-fingerprint' ? 'NULL' : 'archive') + '\nALGORITHM=MD5\nHASH=' + s.hash + '\n\nWORDLIST\n' + s.candidates.join('\n');
    else if (s.kind === 'packets') text = 'TIME\tSOURCE\tDESTINATION\tPAYLOAD (BASE64)\n' + s.packets.map(function (p) { return [p.time,p.src,p.dst,p.data].join('\t'); }).join('\n');
    else if (s.kind === 'radio') text = s.recordings.map(function (entry) { return entry.join('   '); }).join('\n');
    else if (s.blocks) text = s.blocks.map(function (block) { return block.id + '   ' + block.payload; }).join('\n');
    else text = s.encoded || s.text || '';
    var name = t.job.repeat === 'daily' ? t.active.key : t.job.id;
    var suffix = s.blocks ? '-v2' : '';
    return { id: 'case-' + name + '-' + index + suffix, title: s.filename || name + '-' + (index + 1) + '.txt', text: text, at: Date.now(), ctf: { jobId: t.job.id, stage: index, kind: s.kind, variant: t.active.variant, revision: t.active.revision } };
  }
  function store(doc) {
    var S = NS.State.get();
    if (!S.docs) S.docs = [];
    var existing = S.docs.find(function (d) { return d.id === doc.id; });
    if (existing) Object.assign(existing, doc);
    else S.docs.push(doc);
    NS.State.saveNow();
    if (NS.WM.isOpen('files')) NS.WM.rerender('files');
    return doc;
  }
  function openEvidence() {
    var t = target(); if (!t) return;
    if (t.stage.kind === 'ftp') {
      NS.WM.open('terminal', function () { showFtpStep(); });
    } else {
      store(attachment(t, t.active.stage));
      NS.WM.open('files', function () {
        var activeFile = U.$('.case-file-current');
        if (activeFile) activeFile.focus();
      });
    }
  }
  function renderFiles(host) {
    var docs = (NS.State.get().docs || []).filter(function (d) { return d.ctf; });
    if (!docs.length) return;
    var current = target();
    var box = U.el('div', { class: 'panel case-files' });
    box.appendChild(U.el('div', { class: 'panel-title', text: tr('Expedientes descargados · NovaLab', 'Downloaded evidence · NovaLab') }));
    docs.forEach(function (d) {
      var b = U.el('button', { class: 'case-file', text: d.title });
      if (current && d.ctf.jobId === current.job.id && d.ctf.stage === current.active.stage &&
        (d.ctf.kind === current.stage.kind || d.id === 'aero-template-index')) {
        b.classList.add('case-file-current');
      }
      b.prepend(U.svgIcon('ic-doc'));
      b.addEventListener('click', function () {
        selected = d.id;
        NS.WM.open('lab', function () { NS.WM.rerender('lab'); NS.Tutorial.refresh(); });
      });
      box.appendChild(b);
    });
    if (current && current.stage.kind === 'record') {
      var missingReport = !docs.some(function (d) { return d.id === 'case-main-fingerprint-0'; });
      var missingIndex = !docs.some(function (d) { return d.id === 'aero-template-index'; });
      if (missingReport || missingIndex) {
        var link = U.el('button', { class: 'xp-btn case-missing', text: missingReport
          ? tr('Guardar la ficha de instalación', 'Save the installation report')
          : tr('Buscar wordlist.txt en el catálogo', 'Find wordlist.txt in the catalogue') });
        link.addEventListener('click', function () {
          if (target() && target().stage.kind === 'record') {
            if (missingReport) openEvidence();
            else NS.Browser.open(current.stage.evidenceRoute);
          } else NS.Tutorial.openContracts();
        });
        box.insertBefore(link, box.querySelector('.case-file'));
      }
    }
    host.prepend(box);
  }
  function showFtpStep(download) {
    var row = U.$('#win-terminal .term-inrow');
    if (!row) return;
    var guide = U.$('.ftp-step', row.parentNode);
    if (guide) guide.remove();
    var t = target();
    if (!download && (!t || t.stage.kind !== 'ftp')) return;
    guide = U.el('div', { class: 'ftp-step', role: 'status' });
    row.before(guide);
    if (download) {
      var files = U.el('button', { class: 'xp-btn', text: tr('Ver en Mis Archivos · ', 'Show in My Files · ') + download });
      files.addEventListener('click', function () {
        NS.WM.open('files', function () {
          NS.WM.rerender('files');
          var activeFile = U.$('.case-file-current');
          if (activeFile) activeFile.focus();
        });
      });
      guide.appendChild(files);
      return;
    }
    var connected = ftp && ftp.key === t.job.id + ':' + t.active.stage;
    var help = tr('Escribe ', 'Type ') + 'ftp ' + t.job.id + '.ftp' + tr(' y pulsa Intro.', ' and press Enter.');
    if (connected && !ftp.user) help = tr('Escribe USER seguido de un espacio y el nombre del usuario que aparece arriba.', 'Type USER, a space and the username shown above.');
    if (connected && ftp.user) help = tr('Escribe PASS seguido de un espacio y la clave. ', 'Type PASS, a space and the password. ') +
      (t.job.id === 'main-ftp' ? tr('Une PROJECT en minúsculas y YEAR con dos cifras.', 'Join lowercase PROJECT and two-digit YEAR.') : t.stage.prompt);
    if (connected && ftp.authenticated) help = ftp.listed ? tr('Descarga el informe con GET seguido del nombre del archivo.', 'Download the report with GET followed by the filename.') : tr('Escribe LS para ver los archivos.', 'Type LS to list files.');
    guide.textContent = help;
  }
  function command(cmd, print) {
    var handled = runCommand(cmd, print);
    if (handled && target() && target().stage.kind === 'ftp') showFtpStep();
    return handled;
  }
  function runCommand(cmd, print) {
    var parts = cmd.trim().split(/\s+/), head = parts.shift().toLowerCase(), arg = parts.join(' ');
    if (head === 'ftp') {
      var t = target();
      if (!t || t.stage.kind !== 'ftp' || arg.toLowerCase() !== t.job.id + '.ftp') {
        ftp = null; print(tr('No hay un respaldo autorizado en ese destino. Consulta el contrato activo.', 'No authorized backup at this address. Check the active contract.'), 'err'); return true;
      }
      ftp = { key: t.job.id + ':' + t.active.stage, user: '', authenticated: false };
      print('220 NovaFTP / ' + arg, 'ok');
      print('USER: ' + t.stage.user + ' | PROJECT: ' + (t.job.id === 'side-photos' ? 'vacaciones' : t.job.id === 'main-final' ? 'legacy' : 'incremental') + ' | YEAR: 04');
      print(tr('Acceso anónimo desactivado. USER <nombre>, PASS <clave>, LS, GET <archivo>, BYE.', 'Anonymous access disabled. USER <name>, PASS <password>, LS, GET <file>, BYE.'), 'dim');
      return true;
    }
    if (!/^(user|pass|ls|get|bye|wordlist)$/.test(head)) return false;
    var current = target();
    if (!ftp || !current || current.stage.kind !== 'ftp' || ftp.key !== current.job.id + ':' + current.active.stage) {
      ftp = null; print(tr('Primero conecta con FTP <host>.', 'Connect with FTP <host> first.'), 'err'); return true;
    }
    if (head === 'bye') { ftp = null; print('221 Goodbye.', 'dim'); return true; }
    if (head === 'user') {
      ftp.user = arg;
      ftp.authenticated = false;
      ftp.listed = false;
      if (arg.toLowerCase() !== current.stage.user) {
        ftp.user = '';
        print(tr('Revisa el nombre que figura junto a USER.', 'Check the name shown next to USER.'), 'err');
      } else print(tr('331 Usuario reconocido. Falta la clave.', '331 Password required.'));
      return true;
    }
    if (head === 'wordlist') {
      var inventory = NS.State.get().inventory.tools;
      if ((NS.State.get().upg['ctf-wordlist'] || 0) < 2 && !(inventory.wordlist > 0 && NS.State.useTool('wordlist'))) { print(tr('Requiere wordlist consumible o mejora de wordlist nivel 2.', 'Requires a wordlist consumable or wordlist upgrade level 2.'), 'err'); return true; }
      print(current.stage.candidates.map(function (w) { return w + ' ... ' + (w === current.stage.pass ? 'MATCH' : '530'); }).join('\n'), 'ok'); NS.State.saveNow(); return true;
    }
    if (head === 'pass') {
      ftp.authenticated = ftp.user.toLowerCase() === current.stage.user && arg.toLowerCase() === current.stage.pass;
      print(ftp.authenticated ? '230 Login successful.' : '530 Invalid credentials.', ftp.authenticated ? 'ok' : 'err'); return true;
    }
    if (!ftp.authenticated) { print('530 Login required.', 'err'); return true; }
    var next = current.job.stages[current.active.stage + 1];
    if (next && next.kind === 'dossier') next = null;
    var filename = next ? next.filename || 'memory.txt' : 'access.txt';
    if (head === 'ls') { ftp.listed = true; print('-r--r--r--  1 backup  ' + filename); print('226 Directory complete.', 'ok'); return true; }
    if (arg !== filename && arg !== '/incremental/' + filename) { print('550 File not found. LS lists available files.', 'err'); return true; }
    var doc = next ? attachment(current, current.active.stage + 1) : { id: 'case-' + current.job.id, title: filename, text: 'ACCESS VERIFIED', at: Date.now(), ctf: { jobId: current.job.id, stage: current.active.stage, kind: 'terminal' } };
    store(doc); print('150 ' + filename + '\n226 Transfer complete. ' + tr('Guardado en Mis Archivos.', 'Saved to My Files.'), 'ok');
    ftp = null;
    NS.CTF.submit(current.stage.user + ':' + current.stage.pass);
    showFtpStep(filename);
    return true;
  }
  function render(body) {
    body.className = 'lab-root'; body.innerHTML = '';
    var docs = (NS.State.get().docs || []).filter(function (d) { return d.ctf; });
    var doc = docs.filter(function (d) { return d.id === selected; })[0] || docs[docs.length - 1];
    var head = U.el('div', { class: 'lab-header', html: '<small>NOVALAB / OFFLINE FORENSICS</small><h2>' + tr('Mesa de análisis', 'Analysis desk') + '</h2><p>' + tr('Las herramientas procesan. Tú sacas las conclusiones.', 'Tools process evidence. You draw the conclusions.') + '</p>' });
    body.appendChild(head);
    var choose = U.el('select', { class: 'xp-select lab-file-select', 'aria-label': tr('Expediente', 'Evidence file') });
    docs.forEach(function (d) { choose.appendChild(U.el('option', { value: d.id, text: d.title, selected: doc && doc.id === d.id ? 'selected' : null })); });
    choose.addEventListener('change', function () { selected = choose.value; NS.WM.rerender('lab'); }); body.appendChild(choose);
    if (!doc) { body.appendChild(U.el('p', { class: 'lab-empty', text: tr('Descarga un adjunto de NovaOps o recupera un archivo por FTP para empezar.', 'Download a NovaOps attachment or retrieve an FTP file to begin.') })); return; }
    var original = U.el('details', { class: 'lab-original', open: '' });
    original.appendChild(U.el('summary', { text: doc.title }));
    original.appendChild(U.el('pre', { text: doc.text, 'data-original-text': '' }));
    body.appendChild(original);
    var controls = U.el('div', { class: 'lab-controls' }); body.appendChild(controls);
    var output = U.el('textarea', { class: 'lab-output xp-input', spellcheck: 'false', 'aria-label': tr('Resultado del análisis', 'Analysis result') });
    var payload = doc.text, kind = doc.ctf.kind;
    var job = NS.CTF.activeDefinition(doc.ctf), stage = job && job.stages[doc.ctf.stage];
    function button(text, fn) { var b = U.el('button', { class: 'xp-btn small', text: text }); b.addEventListener('click', fn); controls.appendChild(b); }
    if (kind === 'radio') {
      var recordings = stage.recordings;
      body.insertBefore(U.el('p', { class: 'lab-reading', text: tr('Elige la hora del parte. Ajusta el dial hasta reconocer el indicativo y entrega solo la frase tras la barra.', 'Choose the time from the log. Tune the dial until the call sign matches and submit only the words after the slash.') }), controls);
      var channel = U.el('select', { class: 'xp-select lab-channel', 'aria-label': tr('Hora de grabación', 'Recording time') });
      recordings.forEach(function (entry, i) {
        channel.appendChild(U.el('option', { value: String(i), text: entry[0] }));
      });
      var dial = U.el('input', { class: 'lab-dial', type: 'range', min: '0', max: '25', value: '0', 'aria-label': tr('Desplazamiento', 'Shift') });
      var label = U.el('label', { class: 'lab-tuner' });
      var value = U.el('span');
      label.append(value, dial);
      controls.append(channel, label);
      output.readOnly = true;
      function tune() {
        value.textContent = tr('Dial', 'Dial') + ' · ' + dial.value;
        output.value = NS.CTF.caesar(recordings[Number(channel.value)][1], Number(dial.value));
      }
      channel.addEventListener('change', tune);
      [-1, 1].forEach(function (delta) {
        button(delta < 0 ? '−1' : '+1', function () {
          dial.value = String((Number(dial.value) + delta + 26) % 26);
          tune();
          NS.Audio.tick();
        });
      });
      dial.addEventListener('input', tune);
      dial.addEventListener('change', function () { NS.Audio.tick(); });
      tune();
    } else if (kind === 'caesar') {
      var label = U.el('label', { text: tr('César · desplazamiento ', 'Caesar · shift ') });
      var shift = U.el('input', { class: 'xp-input lab-shift', type: 'number', min: '0', max: '25', value: '0', 'aria-label': tr('Desplazamiento', 'Shift') });
      label.appendChild(shift); controls.appendChild(label);
      button(tr('Aplicar', 'Apply'), function () { output.value = NS.CTF.caesar(payload, Number(shift.value) || 0); });
      if ((NS.State.get().upg['ctf-decoder'] || 0) >= 1) controls.appendChild(U.el('small', { text: tr('Frecuencia probable: ', 'Likely shift: ') + stage.shift }));
    } else if (kind === 'hash') {
      var word = U.el('input', { class: 'xp-input lab-candidate', placeholder: tr('Palabra candidata', 'Candidate word'), 'aria-label': tr('Palabra candidata', 'Candidate word') }); controls.appendChild(word);
      button(tr('Calcular MD5', 'Calculate MD5'), function () { output.value = NS.Digest.md5(word.value) + '\n' + (NS.Digest.md5(word.value) === stage.hash ? tr('COINCIDE: ', 'MATCH: ') : tr('SIN COINCIDENCIA: ', 'NO MATCH: ')) + word.value; });
      var rainbow = NS.State.get().inventory.tools.rainbow || 0, rig = (NS.State.get().upg['ctf-hash'] || 0) >= 3;
      if (rainbow || rig) button(rig ? tr('Ejecutar rig optimizado', 'Run optimized rig') : tr('Consultar tabla arcoíris', 'Query rainbow table') + ' (' + rainbow + ')', function () {
        if (!rig && !NS.State.useTool('rainbow')) return;
        var matches = stage.candidates.filter(function (w) { return NS.Digest.md5(w) === stage.hash; });
        output.value = matches.length ? 'MD5 MATCH: ' + matches.join(', ') : 'NO MATCH'; NS.State.saveNow();
      });
    } else if (kind === 'packets') {
      controls.appendChild(U.el('label', { text: tr('Puerto destino ', 'Destination port ') }));
      var port = U.el('input', { class: 'xp-input lab-port', placeholder: '1–65535', 'aria-label': tr('Puerto destino', 'Destination port') }); controls.appendChild(port);
      var period = null;
      if (stage.periods) {
        period = U.el('select', { class: 'xp-select lab-period', 'aria-label': tr('Tramo de captura', 'Capture period') });
        stage.periods.forEach(function (entry) { period.appendChild(U.el('option', { value: entry, text: entry })); });
        controls.appendChild(period);
      }
      button(tr('Filtrar y reconstruir', 'Filter and reassemble'), function () {
        var rows = stage.packets.filter(function (p) {
          return p.dst.split(':')[1] === port.value.trim() && (!period || p.time.indexOf(period.value) === 0);
        });
        output.value = rows.length ? rows.map(function (p) { return p.time + '  ' + p.data; }).join('\n') + '\n\n' + NS.CTF.transform(rows.map(function (p) { return p.data; }).join(''), 'base64') : tr('Ningún paquete coincide.', 'No matching packets.');
      });
      if ((NS.State.get().inventory.tools.sniffer || 0) > 0) button(tr('Usar capturador', 'Use packet sniffer'), function () { if (!NS.State.useTool('sniffer')) return; port.value = '4444'; output.value = tr('Se detectó actividad en el puerto 4444. Comprueba el tramo de la captura.', 'Activity detected on port 4444. Check the capture period.'); NS.State.saveNow(); });
    } else if (kind === 'layers') {
      var recoveredLink = null;
      function updateLink() {
        if (recoveredLink) recoveredLink.disabled = output.value.trim().toLowerCase() !== stage.answer;
      }
      if (stage.blocks && doc.ctf.revision === 2) {
        var source = U.el('select', { class: 'xp-select lab-pack-source', 'aria-label': tr('Sobre', 'Envelope') });
        stage.blocks.forEach(function (block) { source.appendChild(U.el('option', { value: block.id, text: block.id })); });
        function pickBlock() {
          var block = stage.blocks.find(function (item) { return item.id === source.value; });
          payload = block.payload;
          output.value = payload;
          updateLink();
        }
        source.addEventListener('change', pickBlock);
        controls.appendChild(source);
        pickBlock();
      }
      output.value = payload;
      [['base64','Base64 → texto','Base64 → text'],['rot13','ROT13','ROT13'],['reverse','Invertir','Reverse'],['hex','Hex → texto','Hex → text']].forEach(function (op) {
        button(tr(op[1],op[2]), function () { output.value = NS.CTF.transform(output.value, op[0]); updateLink(); });
      });
      button(tr('Restaurar original', 'Reset to original'), function () { output.value = payload; updateLink(); });
      if (stage.blocks) {
        recoveredLink = U.el('button', { type: 'button', class: 'xp-btn lab-open-route', text: tr('Abrir dirección recuperada', 'Open recovered address') });
        recoveredLink.addEventListener('click', function () {
          var current = target();
          if (current && current.stage === stage) NS.CTF.submit(stage.answer);
          else if (!current || current.stage.evidenceRoute !== stage.answer) return;
          NS.Browser.open(stage.answer);
        });
        output.addEventListener('input', updateLink);
        controls.appendChild(recoveredLink);
        updateLink();
      }
      if (!stage.blocks && (NS.State.get().upg['ctf-decoder'] || 0) >= 1) controls.appendChild(U.el('small', { text: 'Autodetect: ' + stage.recipe.join(' → ') }));
      if (!stage.blocks && (NS.State.get().upg['ctf-decoder'] || 0) >= 4) button(tr('Decodificar automáticamente', 'Auto decode'), function () { output.value = stage.recipe.reduce(function (v, op) { return NS.CTF.transform(v,op); },payload); });
    } else output.value = payload;
    if (kind === 'caesar' || kind === 'hash' || kind === 'packets') output.value = tr('Elige los parámetros de análisis.', 'Choose your analysis parameters.');
    if (kind === 'terminal' || kind === 'reference') {
      original.remove();
      controls.remove();
      output.readOnly = true;
      output.rows = Math.max(6, Math.min(12, doc.text.split('\n').length + 1));
      var investigation = target();
      if (investigation && investigation.job.id === doc.ctf.jobId && investigation.active.stage === doc.ctf.stage) {
        body.appendChild(U.el('p', { class: 'lab-reading', text: kind === 'terminal'
          ? tr('Copia solo el valor que sigue a FLAG= y entrégalo en NovaOps.', 'Copy only the value after FLAG= and submit it in NovaOps.')
          : investigation.stage.prompt }));
      }
    }
    body.appendChild(output);
    var back = U.el('button', { class: 'xp-btn lab-return', text: tr('Volver a NovaOps para entregar la evidencia', 'Return to NovaOps to submit evidence') });
    back.addEventListener('click', function () { NS.Tutorial.openContracts(); }); body.appendChild(back);
  }
  NS.Investigation = { target: target, store: store, openEvidence: openEvidence, renderFiles: renderFiles, command: command };
  NS.Apps.register({ id: 'lab', title: 'NovaLab', icon: 'ic-lab', desktop: true, w: 680, h: 540, minW: 460, minH: 360, render: render });
})();
