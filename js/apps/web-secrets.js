/* Optional errands inside the four NovaNet time capsules. */
(function () {
  'use strict';
  var NS = window.NovaOS, U = NS.Util;
  function tr(es, en) { return NS.I18n.get() === 'en' ? en : es; }
  var secrets = [
    { site: 'nova://club56', id: 'secret-stars', name: 'Cielo del cibercafé', en: 'Cybercafé sky',
      task: 'El webmaster necesita una copia de su página. Solo acepta solicitudes de miembros del Club 56K.',
      taskEn: 'The webmaster needs a backup of the page and only accepts requests from Club 56K members.',
      action: 'Pedir una copia de la web', actionEn: 'Request a backup',
      check: function (prefs, name) { return (prefs.guestbook || []).some(function (entry) { return entry.name === name; }); },
      hint: 'Firma el libro de visitas con tu cuenta y vuelve a pedir la copia.', hintEn: 'Sign the guestbook with your account and ask again.' },
    { site: 'nova://brillame', id: 'secret-gloss', name: 'Reflejo de caramelo', en: 'Candy reflection',
      task: 'LuzPropia ha perdido el original. Dice que todas las copias llevan un filtro, salvo la que conserva el nombre de cámara.',
      taskEn: 'LuzPropia lost the original. Every copy has a filter except the one that still has its camera filename.',
      options: ['sol_final_brillo.jpg', 'IMG_0317.JPG', 'sol_perfil_final2.jpg'], answer: 'IMG_0317.JPG',
      action: 'Enviar el archivo', actionEn: 'Send the file',
      hint: 'Busca el nombre que asignaría una cámara antes de editar la foto.', hintEn: 'Look for the filename a camera would assign before editing.' },
    { site: 'nova://suscribete', id: 'secret-plus', name: 'Edición sin cuota', en: 'Subscription-free edition',
      task: 'Una reclamación pregunta qué plan permite mirar la tostadora sin pagar. Adjunta ese plan y envía el formulario sin aceptar las galletas.',
      taskEn: 'A complaint asks which plan lets you look at your toaster for free. Attach that plan and submit the form without accepting cookies.',
      options: ['Ultra+', 'Plus', 'Basic'], answer: 'Basic',
      check: function (prefs) { return prefs.cookies === 'no'; },
      action: 'Entregar reclamación', actionEn: 'File complaint',
      hint: 'Revisa la tabla de precios y rechaza las galletas del sitio.', hintEn: 'Read the pricing table and reject the site’s cookies.' },
    { site: 'nova://oraculo', id: 'secret-oracle', name: 'Cielo sin nube', en: 'Cloudless sky',
      task: 'La diseñadora escondió un fondo en la consola de privacidad. Pide la opción que deja el asistente funcionando sin servicios externos.',
      taskEn: 'The designer hid a wallpaper in the privacy console. Request the option that lets the assistant run without external services.',
      options: ['Cloud Premium', 'Modo local', 'Sincronización total'], answer: 'Modo local',
      action: 'Solicitar modo de privacidad', actionEn: 'Request privacy mode',
      hint: 'La opción local es la que no necesita servicios externos.', hintEn: 'Local mode requires no external services.' }
  ];
  function rewards() {
    var meta = NS.State.get().meta;
    if (!meta.webRewards) meta.webRewards = {};
    return meta.webRewards;
  }
  function wire(root, route) {
    var quest = secrets.find(function (item) { return item.site === route; });
    var host = U.$('.egg-web', root);
    if (!quest || !host) return;
    var panel = U.el('section', { class: 'web-secret', 'data-secret': quest.id });
    panel.appendChild(U.el('h3', { text: tr('Un favor pendiente', 'An outstanding favor') }));
    panel.appendChild(U.el('p', { text: tr(quest.task, quest.taskEn) }));
    var feedback = U.el('p', { class: 'secret-feedback', role: 'status' });
    var select;
    if (quest.options) {
      select = U.el('select', { class: 'xp-select', 'aria-label': tr('Elige una opción', 'Select an option') });
      quest.options.forEach(function (choice) { select.appendChild(U.el('option', { value: choice, text: choice })); });
      panel.appendChild(select);
    }
    var complete = U.el('button', { type: 'button', class: 'xp-btn secret-complete', text: tr(quest.action, quest.actionEn) });
    panel.append(complete, feedback);
    function showReward() {
      if (select) select.disabled = true;
      complete.disabled = true;
      feedback.textContent = tr('Fondo desbloqueado en Apariencia: ', 'Wallpaper unlocked in Appearance: ') + tr(quest.name, quest.en);
    }
    if (rewards()[quest.id]) showReward();
    complete.addEventListener('click', function () {
      var state = NS.State.get();
      var prefs = state.browser.webPrefs || {};
      if (quest.check && !quest.check(prefs, state.profile.name) || select && select.value !== quest.answer) {
        feedback.textContent = tr(quest.hint, quest.hintEn);
        return;
      }
      rewards()[quest.id] = true;
      NS.State.saveNow();
      NS.Audio.ding();
      showReward();
    });
    if (route === 'nova://suscribete' && (NS.State.get().browser.webPrefs || {}).cookies === 'yes') {
      var reset = U.el('button', { class: 'xp-btn', text: tr('Reabrir preferencias de galletas', 'Reopen cookie preferences') });
      reset.addEventListener('click', function () {
        delete NS.State.get().browser.webPrefs.cookies;
        NS.State.saveNow();
        NS.Browser.navigate(route, false);
      });
      panel.appendChild(reset);
    }
    host.appendChild(panel);
  }
  function renderWallpapers(host, refresh) {
    var state = NS.State.get();
    secrets.forEach(function (quest) {
      if (!rewards()[quest.id]) return;
      var button = U.el('button', {
        class: 'xp-btn small wp-pick secret-wallpaper' + (state.settings.wallpaper === quest.id ? ' on' : ''),
        'data-wallpaper': quest.id, text: tr(quest.name, quest.en)
      });
      button.addEventListener('click', function () {
        state.settings.wallpaper = quest.id;
        NS.State.saveNow();
        NS.Desktop.refresh();
        refresh();
      });
      host.appendChild(button);
    });
  }
  NS.WebSecrets = { wire: wire, renderWallpapers: renderWallpapers };
})();
