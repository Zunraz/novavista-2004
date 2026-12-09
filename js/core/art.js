/* Presentation shared by the harbour series, system transitions and canvas games. */
(function () {
  'use strict';
  var NS = window.NovaOS, U = NS.Util;
  var cabinet = [
    { ground: '#303c46', road: '#4b4d55', rail: '#9b826b', line: '#ffe2ac', accent: '#ffac62', shadow: '#141b25', pool: '#326f62' },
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
    var wallpaper = NS.Assets.walls[era.wallpaper];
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
