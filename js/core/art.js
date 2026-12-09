/* Presentation shared by the harbour series, system transitions and canvas games. */
(function () {
  'use strict';
  var NS = window.NovaOS, U = NS.Util;
  var cabinet = [
    {
      ground: '#25454d', road: '#37465a', rail: '#668a81', line: '#a4a99e', accent: '#64e2a8',
      shadow: '#123a1e', pool: '#2c7a3e',
      pinball: { top: '#1a4260', middle: '#12213b', bottom: '#2b183a', rail: '#70b4d7', bumper: '#f27962', flipper: '#c03030' }
    },
    { ground: '#20454e', road: '#324f64', rail: '#73acae', line: '#c4f6dd', accent: '#6be7d4', shadow: '#102432', pool: '#237668' },
    { ground: '#263d43', road: '#364d53', rail: '#7fa7ab', line: '#f6dfbd', accent: '#ff974d', shadow: '#14282d', pool: '#287269' },
    { ground: '#2c2d49', road: '#47475f', rail: '#a99dbf', line: '#f1e7ff', accent: '#c6a9ff', shadow: '#201b34', pool: '#47617f' }
  ];

  function backdrop(element, era) {
    if (!element) return;
    if (!era) {
      element.dataset.liveArt = '';
      era = NS.Catalog.ERAS[NS.State.get().meta.era] || NS.Catalog.ERAS[0];
    }
    if (element.dataset.artEra === era.id) return;
    if (era.id === 'classic') {
      element.style.removeProperty('--harbour-art');
      delete element.dataset.artEra;
      return;
    }
    var wallpaper = NS.Assets.walls['harbour-' + era.id];
    if (wallpaper) {
      element.style.setProperty('--harbour-art', 'url("' + wallpaper.src + '")');
      element.dataset.artEra = era.id;
    }
  }

  function brand(element) {
    var mark = U.el('span', { class: 'art-mark', 'aria-hidden': 'true' });
    for (var i = 0; i < 4; i++) mark.appendChild(U.el('i'));
    element.appendChild(mark);
  }

  NS.Art = {
    backdrop: backdrop,
    brand: brand,
    refresh: function () { U.$$('[data-live-art]').forEach(function (element) { backdrop(element); }); },
    arcade: function () { return cabinet[NS.State.get().meta.era] || cabinet[0]; }
  };
})();
