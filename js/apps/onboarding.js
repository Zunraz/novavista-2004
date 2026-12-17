/* Contextual coaching for the first case. Progress follows real game actions. */
(function () {
  'use strict';
  var NS = window.NovaOS, U = NS.Util;
  var route = 'nova://case/main-source/0';
  var ready = false;
  var panel;
  var highlighted;

  function local(es, en) { return NS.I18n.get() === 'en' ? en : es; }
  function contract() { return NS.State.get().ctf.active; }

  function openContracts(jobId) {
    NS.WM.open('net', function (win) {
      var tab = U.$('[data-tab="ctf"]', win.dom);
      if (tab && !tab.classList.contains('on')) tab.click();
      NS.CTF.showContracts(typeof jobId === 'string' ? jobId : null);
    });
  }

  function visit() {
    NS.WM.open('browser', function () {
      if (!U.$('#win-browser .case-main-source')) NS.Browser.navigate(route);
    });
  }

  function step() {
    var current = contract();
    var dossier = current && current.jobId === 'main-source' && current.stage > 0;
    if (dossier) {
      var browser = U.$('#win-browser.focused .dossier-world');
      var stage = NS.Investigation.target().stage;
      var attached = current.dossierEvidence && current.dossierEvidence[stage.dossier] || [];
      var full = attached.length === NS.Dossiers.limit(stage.dossier);
      if (full) return {
        app: browser ? 'browser' : 'net',
        title: local('Firma el informe', 'Sign the report'),
        text: browser ? local('Comprueba los adjuntos y vuelve a NovaOps para entregar el informe.', 'Check your attachments and return to NovaOps to submit your report.') : local('Escribe las iniciales de quien autorizó la copia, con o sin puntos.', 'Enter the initials of the person who authorized the copy, with or without periods.'),
        target: browser ? '.dossier-return' : '.ctf-answer',
        action: openContracts, hideAction: true
      };
      return {
        app: browser ? 'browser' : 'net',
        title: local('Justifica tu respuesta', 'Support your findings'),
        text: local('Consulta el registro y adjunta los documentos que demuestran tu conclusión.', 'Read the directory and attach the records that support your conclusion.'),
        target: browser ? (U.$('.dossier-attach:not(.dossier-detach)', browser) ? '.dossier-attach' : '.dossier-service, .dossier-folders') : '.dossier-directory-link',
        action: openContracts, hideAction: true
      };
    }
    if (!current || current.jobId !== 'main-source') {
      if (!NS.State.hasApp('email')) return {
        app: 'email', title: local('Instala NovaMail', 'Install NovaMail'),
        text: local('NovaMail es gratuito. Instálalo para leer el primer encargo de N0VA_SYS.', 'NovaMail is free. Install it to read the first case from N0VA_SYS.'),
        action: function () { NS.CaseMail.open('main-source'); }, label: local('Instalar NovaMail', 'Install NovaMail')
      };
      if (U.$('#win-email.focused .case-open-brief')) return {
        app: 'email', title: local('Lee el encargo de N0VA_SYS', 'Read N0VA_SYS’s message'),
        text: local('Abre el expediente en NovaOps cuando termines de leer el correo.', 'Open the case in NovaOps once you finish reading.'),
        target: '.case-open-brief', action: openContracts, hideAction: true
      };
      return {
      app: 'net', title: local('Acepta el caso de NovaCorp', 'Accept the NovaCorp case'),
      text: local('Lee el encargo y pulsa «Aceptar contrato».', 'Read the brief and select “Accept contract”.'),
      target: '.ctf-start', action: function () { NS.CaseMail.open('main-source'); }, label: local('Leer el correo', 'Read the mail')
      };
    }
    if (current.inspectOpen) return {
      app: U.$('#win-net.focused') ? 'net' : 'browser', title: local('Entrega la evidencia', 'Submit your evidence'),
      text: local('Desplázate por el código hasta encontrar «FLAG:». Copia el valor con sus guiones y entrégalo en NovaOps.', 'Scroll through the source until you find “FLAG:”. Copy the value including hyphens and submit it in NovaOps.'),
      target: U.$('#win-net.focused') ? '.ctf-answer' : '.coach-action',
      action: function () { openContracts(); var input = U.$('#win-net .ctf-answer'); if (input) input.focus(); },
      label: local('Volver a NovaOps', 'Return to NovaOps')
    };
    if (U.$('#win-browser .case-main-source')) return {
      app: 'browser', title: local('Investiga la página', 'Investigate the page'),
      text: local('Revisa la portada. Si lo que buscas no está a la vista, prueba el clic derecho sobre la web o el menú Ver.', 'Read the homepage. If what you need is out of sight, try right-clicking the webpage or opening the View menu.'),
      target: '.web-view-menu', action: visit, label: local('Volver a la página', 'Return to the page')
    };
    return {
      app: 'net', title: local('Sigue el enlace del encargo', 'Follow the case link'),
      text: local('Abre la dirección de NovaCorp en NovaNet Explorer. El encargo quedará abierto en NovaOps.', 'Open the NovaCorp address in NovaNet Explorer. The case stays open in NovaOps.'),
      target: '.ctf-target-link', action: visit, label: local('Abrir la página', 'Open the page')
    };
  }

  function highlight(element) {
    if (highlighted === element) return;
    if (highlighted) highlighted.classList.remove('coach-highlight');
    highlighted = element;
    if (element) element.classList.add('coach-highlight');
  }

  function refresh() {
    if (!ready) return;
    var state = NS.State.get();
    if (state.meta.tutorialDismissed) {
      if (panel) panel.remove();
      highlight(null);
      return;
    }
    if (state.ctf.completed['main-source']) {
      if (panel) panel.remove();
      var investigation = NS.Investigation.target();
      var stage = investigation && investigation.stage;
      var target = stage && stage.evidenceRoute && U.$('#win-net.focused .case-support-link');
      if (!target && stage && stage.kind === 'radio') target = U.$('#win-lab.focused .lab-dial');
      if (!target && stage && stage.kind === 'record') target = U.$('#win-browser.focused .world-download-index');
      highlight(target || null);
      return;
    }
    var current = contract();
    if (current && current.jobId !== 'main-source') { if (panel) panel.remove(); highlight(null); return; }
    var next = step();
    var app = U.$('#win-' + next.app + '.focused');
    var host = app || U.$('#desktop-icons');
    if (!panel) panel = U.el('aside', { class: 'first-case-coach', 'aria-label': 'NovaOps' });
    var key = [next.title, next.text, next.label, !!app].join('|');
    if (panel.dataset.step !== key) {
      panel.dataset.step = key;
      var copy = U.el('div', { class: 'coach-copy' });
      copy.appendChild(U.el('b', { text: next.title }));
      copy.appendChild(U.el('p', { text: next.text }));
      var action = U.el('button', { class: 'xp-btn coach-action', text: next.label });
      action.addEventListener('click', next.action);
      var hide = local('Ocultar guía', 'Hide guide');
      var close = U.el('button', { class: 'coach-close', text: '×', title: hide, 'aria-label': hide });
      close.addEventListener('click', function () {
        NS.State.get().meta.tutorialDismissed = true;
        NS.State.saveNow();
        refresh();
      });
      panel.replaceChildren(U.svgIcon('ic-net', 'icon icon-24'), copy, action, close);
      action.classList.toggle('hidden', !!next.hideAction || !!app && (next.app === 'net' || !current || !current.inspectOpen));
    }
    if (panel.parentNode !== host) {
      if (app) app.insertBefore(panel, app.children[1]);
      else host.appendChild(panel);
    }
    panel.classList.toggle('coach-desktop', !app);
    panel.hidden = !app && !!U.$('#windows-layer .window.focused');
    highlight(app ? U.$(next.target, app) : (!panel.hidden ? U.$('.coach-action', panel) : null));
  }

  function preferences(host) {
    var meta = NS.State.get().meta;
    var label = U.el('label', { class: 'guide-preferences', text: local('Ayuda en las investigaciones', 'Investigation guidance') });
    var select = U.el('select', { class: 'xp-input' });
    [['guided', local('Paso a paso', 'Step by step')], ['adaptive', local('Al atascarme', 'When stuck')], ['solo', local('Solo si la pido', 'On request')]].forEach(function (item) {
      select.appendChild(U.el('option', { value: item[0], text: item[1] }));
    });
    select.value = meta.guideMode || (meta.tutorialDismissed ? 'solo' : 'adaptive');
    select.addEventListener('change', function () {
      meta.guideMode = select.value;
      meta.tutorialDismissed = select.value === 'solo';
      NS.State.saveNow();
      NS.CTF.refresh();
    });
    label.appendChild(select);
    host.appendChild(label);
  }
  function begin() { ready = true; refresh(); }
  function start() {
    var state = NS.State.get();
    if (state.ctf.completed['main-source']) {
      openContracts();
      return;
    }
    state.meta.tutorialDismissed = false;
    NS.State.saveNow();
    begin();
    var current = contract();
    if (!current) NS.CaseMail.open('main-source');
    else openContracts(current.jobId);
  }
  function inspected() {
    var current = contract();
    if (current && current.jobId === 'main-source' && !current.inspectOpen) {
      current.inspectOpen = true;
      NS.State.saveNow();
    }
    refresh();
  }
  NS.Tutorial = { preferences: preferences, begin: begin, start: start, refresh: refresh, inspected: inspected, openContracts: openContracts };
})();
