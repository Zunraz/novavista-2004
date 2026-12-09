/* Original vector glyphs, four material families. Shared by desktop, windows and menus. */
(function () {
  'use strict';
  var NS = window.NovaOS, cache = {};
  var shapes = {
    'ic-logo':['#bb7953','<path d="M6 8v17m0-16 20 15m0-10v12"/><circle cx="26" cy="6" r="2"/>'],
    'ic-circuit':['#1b7c75','<path d="M5 8h22L15 25H5l8-10h-8zM21 7v9m-4-4h9M6 22l6-8"/>'],
    'ic-wallet':['#358960','<rect x="4" y="8" width="24" height="16" rx="2"/><circle cx="16" cy="16" r="3.5"/><path d="M7 12l3-1m12 10 3-1"/>'],
    'ic-montapc':['#b28242','<path d="M4 10l12-6 12 6v14l-12 5-12-5zM4 10l12 6 12-6M16 16v13M10 7l12 6v5"/>'],
    'ic-download':['#4094b4','<path d="M16 4v15m-5-5 5 5 5-5M6 17v9h20v-9"/>'],
    'ic-wifi':['#419c87','<path d="M4 11a18 18 0 0 1 24 0M8 16a12 12 0 0 1 16 0M12 21a6 6 0 0 1 8 0"/><circle cx="16" cy="25" r="1.3"/>'],
    'ic-volume':['#6879b2','<path d="M5 12h5l7-6v20l-7-6H5zM21 12a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>'],
    'ic-power':['#bb6057','<path d="M16 5v10M11 8a10 10 0 1 0 10 0"/>'],
    'ic-restart':['#4c967d','<path d="M24 10a10 10 0 1 0 1 12M24 5v7h-7"/>'],
    'ic-logout':['#ad7f4b','<path d="M16 6H5v22h11M12 17h15m-5-5 5 5-5 5"/>'],
    'ic-doc':['#6081ad','<path d="M8 4h11l6 6v18H8zM19 4v7h6M12 16h9m-9 5h9"/>'],
    'ic-folder':['#c49039','<path d="M4 10V7h10l4 4h10v15H4z"/>'],
    'ic-warning':['#c58a38','<path d="m16 5 12 22H4zM16 12v7"/><circle cx="16" cy="23" r=".7"/>'],
    'ic-error':['#b65b67','<circle cx="16" cy="16" r="11"/><path d="m12 12 8 8m0-8-8 8"/>'],
    'ic-info':['#5680b8','<circle cx="16" cy="16" r="11"/><path d="M16 15v7"/><circle cx="16" cy="10" r=".7"/>'],
    'ic-save':['#6e75a2','<path d="M6 5h17l4 4v18H6zM11 5v8h10V5M11 27v-9h11v9"/>'],
    'ic-ranking':['#a88343','<path d="M5 26v-8h6v8m2 0V7h6v19m2 0V13h6v13zM4 27h24"/>'],
    'ic-settings':['#547aa5','<circle cx="16" cy="16" r="5"/><path d="M16 5v4m0 14v4M5 16h4m14 0h4M8 8l3 3m10 10 3 3M8 24l3-3m10-10 3-3"/>'],
    'ic-files':['#d99b24','<path d="M5 11V8h9l3 3h10v15H5z"/><path d="M5 15h22l-3 11H5z"/>'],
    'ic-terminal':['#358d65','<rect x="4" y="6" width="24" height="20" rx="2"/><path d="m9 12 5 4-5 4m9 0h5"/>'],
    'ic-mail':['#b88042','<rect x="4" y="8" width="24" height="17" rx="1"/><path d="m4 9 12 9L28 9m-24 16 8-8m16 8-8-8"/>'],
    'ic-bank':['#588491','<path d="m4 12 12-7 12 7zM5 26h22M8 15v8m8-8v8m8-8v8"/><circle cx="16" cy="10" r="1"/>'],
    'ic-users':['#b56485','<circle cx="12" cy="11" r="4"/><path d="M4 26v-4a8 8 0 0 1 16 0v4zM22 8a4 4 0 0 1 0 8m1 3a6 6 0 0 1 5 6"/>'],
    'ic-browser':['#348cbb','<circle cx="16" cy="16" r="11"/><ellipse cx="16" cy="16" rx="5" ry="11"/><path d="M5 16h22M7 10h18M7 22h18"/>'],
    'ic-shield':['#5d9854','<path d="m16 4 11 4v9c0 6-7 10-11 12C12 27 5 23 5 17V8z"/><path d="m10 16 4 4 8-9"/>'],
    'ic-net':['#6551aa','<rect x="5" y="6" width="18" height="14" rx="2"/><path d="M10 26h13m-7-6v6M9 10l4 3-4 3"/><circle cx="24" cy="22" r="4"/><path d="m27 25 3 3"/>'],
    'ic-book':['#489c9c','<path d="M5 6h9l2 2 2-2h9v21h-9l-2 2-2-2H5zM16 8v21M8 11h4m-4 5h4m8-5h4m-4 5h4"/>'],
    'ic-msn':['#d29335','<path d="M4 6h18v13H11l-5 5v-5H4zM25 12h3v14h-6l-4 4v-4h-4v-4"/><circle cx="10" cy="12" r="1"/><circle cx="16" cy="12" r="1"/>'],
    'ic-game':['#8b64ab','<path d="M10 9h12l6 13-3 3-7-5h-4l-7 5-3-3zM11 12v7m-3-3h6"/><circle cx="21" cy="14" r="1"/><circle cx="24" cy="18" r="1"/>'],
    'ic-pinball':['#9d5a99','<path d="M9 4h14l4 24H5zM10 23l4-3m8 3-4-3"/><circle cx="16" cy="11" r="3"/><circle cx="21" cy="17" r="1"/>'],
    'ic-pool':['#3e9274','<rect x="4" y="7" width="24" height="19" rx="3"/><path d="M7 10h18v13H7zM22 4 10 19"/><circle cx="19" cy="19" r="2"/>'],
    'ic-mine':['#72818e','<circle cx="16" cy="16" r="7"/><path d="M16 3v5m0 16v5M3 16h5m16 0h5M7 7l4 4m10 10 4 4M7 25l4-4M25 7l-4 4"/>'],
    'ic-trophy':['#be902b','<path d="M10 5h12v10a6 6 0 0 1-12 0zM10 8H5v4a5 5 0 0 0 5 5m12-9h5v4a5 5 0 0 1-5 5M16 21v5m-6 2h12"/>'],
    'ic-taskmgr':['#488e98','<rect x="4" y="5" width="24" height="20" rx="2"/><path d="M7 18h4l3-8 4 11 3-7h4M12 29h8m-4-4v4"/>'],
    'ic-notepad':['#78946b','<path d="M7 4h19v25H7zM11 10h11m-11 5h11m-11 5h7M4 7h6M4 13h6M4 19h6M4 25h6"/>'],
    'ic-calc':['#768ca6','<rect x="7" y="3" width="18" height="27" rx="2"/><path d="M10 7h12v5H10zM10 17h3m5 0h3m-11 5h3m5 0h3m-11 4h3m5 0h3"/>'],
    'ic-player':['#ba7c40','<circle cx="16" cy="16" r="12"/><path d="m13 9 9 7-9 7z"/>'],
    'ic-trash':['#8293a5','<path d="M7 9h18l-2 20H9zM5 6h22M12 6V3h8v3M13 13v11m6-11v11"/>'],
    'ic-lab':['#59999c','<path d="M12 4h8m-6 0v10L5 27c-1 2 1 3 3 3h16c2 0 4-1 3-3l-9-13V4M10 21h12"/><circle cx="15" cy="24" r="1"/>']
  };
  // Some apps share historical catalog aliases.
  var aliases = { 'ic-social':'ic-users', 'ic-mines':'ic-mine', 'ic-achievements':'ic-trophy', 'ic-minesweeper':'ic-mine', 'ic-media':'ic-player', 'ic-music':'ic-player', 'ic-calculator':'ic-calc', 'ic-shutdown':'ic-power' };
  // Classic apps are little objects, with recognizable silhouettes at tray size.
  var classicObjects = {
    'ic-ranking': '<path d="M4 27v-9h7v9z" fill="#d39a61" stroke="#6b4c37"/><path d="M12 27V6h8v21z" fill="#f3c65a" stroke="#7d652f"/><path d="M21 27V13h7v14z" fill="#b5cbe4" stroke="#4c6484"/><path d="M3 28h26" stroke="#3b516e"/>',
    'ic-circuit': '<path d="m3 17 4-6h15l5 6 3 2v5H2v-5z" fill="#67cb8f" stroke="#1b5449"/><path d="m8 12-3 5h20l-4-5z" fill="#d2f3ed" stroke="#1b5449"/><circle cx="7" cy="24" r="3" fill="#2a3b46"/><circle cx="24" cy="24" r="3" fill="#2a3b46"/><path d="M13 18h6" stroke="#fff4c2" stroke-width="2"/>',
    'ic-wallet': '<path d="m3 13 19-9 7 11-19 10z" fill="#95ce7a" stroke="#285b54"/><path d="M3 13h26v12H3z" fill="#d4ed9e" stroke="#285b54"/><circle cx="16" cy="19" r="4" fill="#7cac62" stroke="#285b54"/><path d="M5 16h4m14 6h4" stroke="#3b775c"/>',
    'ic-net': '<rect x="2" y="3" width="23" height="19" rx="3" fill="#435780" stroke="#1b2849"/><rect x="5" y="6" width="17" height="12" rx="1" fill="#14284c"/><path d="m8 10 3 2-3 2m6 0h4" stroke="#8fdffe" stroke-width="1.5"/><path d="M7 25h14l2 3H5z" fill="#9eaed0" stroke="#41537a"/><circle cx="23" cy="21" r="5" fill="#c6edff" stroke="#293b60" stroke-width="2"/><path d="m27 25 3 4" stroke="#293b60" stroke-width="3"/>',
    'ic-browser': '<circle cx="15" cy="16" r="11" fill="#3989bb" stroke="#123962"/><path d="M6 17c0-6 4-10 9-11l2 4-5 3 1 4-5 3zM23 15l-6 4 2 6 4-3z" fill="#89c76c"/><path d="M4 20C1 16 24 6 28 11s-14 16-21 15" stroke="#f7be55" stroke-width="2.5"/><path d="m26 5 1 4 4 1-4 1-1 4-1-4-4-1 4-1z" fill="#fff5c3"/>',
    'ic-files': '<path d="M3 9V6h11l3 4h12v17H3z" fill="#cc872a" stroke="#714b21"/><path d="M5 12h21v11H5z" fill="#fff8d5"/><path d="M3 15h27l-4 12H3z" fill="#f3be55" stroke="#8e5925"/><path d="M5 17h21" stroke="#ffe597" stroke-width="2"/>',
    'ic-terminal': '<rect x="2" y="4" width="28" height="23" rx="3" fill="#c2c0ae" stroke="#524e43"/><rect x="5" y="7" width="22" height="16" rx="2" fill="#17342d" stroke="#666d5e"/><path d="m9 12 4 3-4 3m7 0h6" stroke="#a9ec96" stroke-width="2"/><circle cx="25" cy="25" r="1" fill="#70aa42"/>',
    'ic-mail': '<path d="M3 9h26v17H3z" fill="#fbdda3" stroke="#86562f"/><path d="m3 25 10-10m16 10L19 15" stroke="#ad793c"/><path d="m3 9 13 10L29 9z" fill="#fff1cb" stroke="#9c6834"/><circle cx="16" cy="18" r="3" fill="#ad4337"/>',
    'ic-lab': '<path d="M11 3h10v3h-2v8l9 12c1 2-1 3-3 3H7c-2 0-4-1-3-3l9-12V6h-2z" fill="#ceebec" stroke="#325a68"/><path d="m8 22 17-1 3 6H5z" fill="#589a8c"/><circle cx="15" cy="23" r="1.5" fill="#eaffc6"/><circle cx="18" cy="18" r="1.5" fill="#589a8c"/><path d="M15 7v7" stroke="#fff" stroke-width="2"/>'
  };
  function era() { var m = /era-(classic|aero|metro|nova)/.exec(document.body.className); return m ? m[1] : 'classic'; }
  function data(name) {
    var original = name;
    name = aliases[name] || name;
    var def = shapes[name]; if (!def) return null;
    var e = era(), key = e + name;
    if (cache[key]) return cache[key];
    var color = def[0], frame, ink;
    if (e === 'classic' && classicObjects[name]) {
      frame = '';
      ink = classicObjects[name];
    } else if (e === 'classic') {
      if (NS.Assets && NS.Assets.icons[original]) return null;
      frame = '<defs><linearGradient id="plate" x2="0" y2="1"><stop stop-color="#fff5d5"/><stop offset=".48" stop-color="#e8ddbd"/><stop offset="1" stop-color="#b3a78a"/></linearGradient></defs><path d="M4 2h24v27H4z" fill="#17283d" opacity=".25" transform="translate(1 2)"/><rect x="3" y="1" width="25" height="28" rx="3" fill="url(#plate)" stroke="#716852"/><path d="M5 27V3h21" fill="none" stroke="#fff" opacity=".9"/>';
      ink = '<g transform="translate(3 3) scale(.73)" color="' + color + '" stroke-width="2.3">' + def[1] + '</g><path d="M23 23h7v7h-7z" fill="' + color + '" stroke="#fff"/><path d="m25 27 2-2 2 2" stroke="#fff" fill="none" stroke-width="1"/>';
    } else if (e === 'aero') {
      frame = '<defs><linearGradient id="glass" x2="0" y2="1"><stop stop-color="#f1ffff" stop-opacity=".95"/><stop offset=".5" stop-color="' + color + '" stop-opacity=".6"/><stop offset="1" stop-color="' + color + '"/></linearGradient></defs><rect x="2" y="2" width="28" height="28" rx="7" fill="url(#glass)" stroke="#f2fbff"/><path d="M4 14V9a5 5 0 0 1 5-5h14a5 5 0 0 1 5 5v5c-10-4-14 3-24 0" fill="#fff" opacity=".4"/>';
      ink = '<g transform="translate(4 4) scale(.75)" color="#173d57">' + def[1] + '</g>';
    } else if (e === 'metro') {
      frame = '<rect x="1" y="1" width="30" height="30" fill="#173039"/><path d="M1 1h4v30H1z" fill="' + color + '"/>';
      ink = '<g transform="translate(5 5) scale(.69)" color="#f0fcf8" stroke-width="1.7">' + def[1] + '</g>';
    } else {
      frame = '<rect x="1" y="2" width="30" height="29" rx="9" fill="#120d23" opacity=".42"/><rect x="1" y="1" width="30" height="29" rx="9" fill="#3c314e"/><circle cx="26" cy="6" r="2" fill="' + color + '"/>';
      ink = '<g transform="translate(5 4) scale(.7)" color="#f3e5ff" stroke-width="2.2">' + def[1] + '</g>';
    }
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><g stroke="none">' + frame + '</g>' + ink + '</svg>';
    return cache[key] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  NS.EraIcons = { data:data, era:era };
})();
