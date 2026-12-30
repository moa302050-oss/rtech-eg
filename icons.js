/* R-TECH v12 icon set — every icon drawn here, nothing borrowed.
   Line-and-fill family: 24x24 box, 1.6 stroke, round caps and joins, 3px corner radius. */
window.RT_ICONS = (function () {
  var s = function (d, extra) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + (extra || '') + '</svg>';
  };
  var I = {};

  /* ---- brand: the single-stroke R whose top is a house roof (direction B) ---- */
  I.mark = function (size) {
    var w = size || 34;
    return '<svg viewBox="0 0 40 40" width="' + w + '" height="' + w + '" aria-hidden="true">'
      + '<defs><linearGradient id="rtg" x1="0" y1="0" x2="1" y2="1">'
      + '<stop offset="0" stop-color="#F0CE8B"/><stop offset="1" stop-color="#C8912F"/></linearGradient></defs>'
      + '<path d="M6 20 20 7l14 13" fill="none" stroke="url(#rtg)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<path d="M12 34V19.5h8.2a6 6 0 0 1 0 12H15" fill="none" stroke="#F6F1E7" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<path d="M19.4 31.5 26 36" fill="none" stroke="#F6F1E7" stroke-width="3.2" stroke-linecap="round"/>'
      + '</svg>';
  };
  I.logo = function (opts) {
    var o = opts || {}, h = o.h || 30;
    return '<svg viewBox="0 0 200 46" height="' + h + '" role="img" aria-label="R-TECH — Real Estate Smarter">'
      + '<defs><linearGradient id="rtg2" x1="0" y1="0" x2="1" y2="1">'
      + '<stop offset="0" stop-color="#F0CE8B"/><stop offset="1" stop-color="#C8912F"/></linearGradient></defs>'
      + '<g transform="translate(2 4)">'
      + '<path d="M2 15 14 3l12 12" fill="none" stroke="url(#rtg2)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<path d="M7 28V14.5h7.4a5.4 5.4 0 0 1 0 10.8H9.6" fill="none" stroke="#F6F1E7" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<path d="M14.6 25.6 20.5 30" fill="none" stroke="#F6F1E7" stroke-width="3" stroke-linecap="round"/>'
      + '</g>'
      + '<text x="46" y="24" font-family="Alexandria,system-ui,sans-serif" font-size="21" font-weight="600" fill="#F6F1E7" letter-spacing="1">R-TECH</text>'
      + '<text x="47" y="37" font-family="Alexandria,system-ui,sans-serif" font-size="6.6" fill="#A6B7CB" letter-spacing="2.4">REAL ESTATE · SMARTER</text>'
      + '</svg>';
  };

  /* ---- seven sectors ---- */
  I.res = s('<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M9.5 21v-5.5h5V21"/>');
  I.com = s('<rect x="4" y="7" width="7" height="14" rx="1"/><rect x="13" y="3" width="7" height="18" rx="1"/><path d="M6.5 10.5h2M6.5 14h2M6.5 17.5h2M15.5 6.5h2M15.5 10h2M15.5 13.5h2"/>');
  I.adm = s('<path d="M3 20h18M5 20V9l7-4 7 4v11"/><path d="M9.5 20v-5h5v5M8 12h2M14 12h2"/>');
  I.med = s('<path d="M4 20V9l8-5 8 5v11z"/><path d="M12 11v6M9 14h6"/>');
  I.coa = s('<path d="M3 17c2.5-2 4.5-2 7 0s4.5 2 7 0 3-1.5 4-1"/><path d="M3 20.5c2.5-2 4.5-2 7 0s4.5 2 7 0 3-1.5 4-1"/><path d="M16 4v7M16 6c-2.5 0-4 1-4.5 3M16 6c2 0 3.2.8 3.8 2.4"/>');
  I.ind = s('<path d="M3 20V11l5 3V11l5 3V9h4l4 4v7z"/><path d="M3 20h18"/><path d="M17.5 9V4"/>');
  I.land = s('<path d="M3.5 6.5h17v11h-17z" stroke-dasharray="2.5 2.2"/><path d="M12 13.4a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4z"/><path d="M12 15.6V19"/>');

  /* ---- ui ---- */
  I.home = s('<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M9.5 21v-6h5v6"/>');
  I.search = s('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>');
  I.heart = s('<path d="M12 20s-7-4.3-7-9a3.9 3.9 0 0 1 7-2.4A3.9 3.9 0 0 1 19 11c0 4.7-7 9-7 9z"/>');
  I.bell = s('<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5L19 18H5z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>');
  I.user = s('<circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c.9-3.4 3.6-5.2 7-5.2s6.1 1.8 7 5.2"/>');
  I.mic = s('<rect x="9.5" y="3.5" width="5" height="10" rx="2.5"/><path d="M6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3.5"/>');
  I.map = s('<path d="M9 4 3.5 6.5v14L9 18l6 2.5 5.5-2.5v-14L15 6.5z"/><path d="M9 4v14M15 6.5v14"/>');
  I.pin = s('<path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z"/><circle cx="12" cy="11" r="2.2"/>');
  I.filter = s('<path d="M4 6.5h16M7 12h10M10 17.5h4"/>');
  I.sliders = s('<path d="M4 8h10M18 8h2M4 16h4M12 16h8"/><circle cx="16" cy="8" r="2"/><circle cx="10" cy="16" r="2"/>');
  I.chev = s('<path d="m9 5 7 7-7 7"/>');
  I.chevL = s('<path d="m15 5-7 7 7 7"/>');
  I.chevD = s('<path d="m5 9 7 7 7-7"/>');
  I.plus = s('<path d="M12 5v14M5 12h14"/>');
  I.camera = s('<path d="M4 8.5h3l1.6-2h6.8L17 8.5h3v11H4z"/><circle cx="12" cy="14" r="3.2"/>');
  I.settings = s('<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M18 6l-1.4 1.4M7.4 16.6 6 18"/>');
  I.help = s('<circle cx="12" cy="12" r="8.5"/><path d="M9.8 9.4a2.3 2.3 0 1 1 3.2 2.2c-.7.4-1 .9-1 1.9"/><path d="M12 17h.01"/>');
  I.info = s('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>');
  I.chart = s('<path d="M4 19V5M4 19h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>');
  I.msg = s('<path d="M20 12.5a7.5 7.5 0 0 1-10.9 6.7L4.5 20.5l1.3-4.4A7.5 7.5 0 1 1 20 12.5z"/>');
  I.eye = s('<path d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.6"/>');
  I.check = s('<path d="m5 12.5 4.5 4.5L19 7"/>');
  I.shield = s('<path d="M12 3.5 19 6v6c0 4.2-3 7.6-7 8.8-4-1.2-7-4.6-7-8.8V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>');
  I.bed = s('<path d="M3 18v-6.5h18V18M3 18v2M21 18v2"/><path d="M6.5 11.5V9h5v2.5"/>');
  I.bath = s('<path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M7 12V6.5a2.5 2.5 0 0 1 4.6-1.3"/>');
  I.area = s('<path d="M4 9V4h5M20 15v5h-5"/><path d="M4 4l5 5M20 20l-5-5"/>');
  I.wa = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a9.9 9.9 0 0 0-8.5 15L2 22l5.2-1.4A10 10 0 1 0 12 2zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20zm4.5-5.8c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.5.1-.6.8-.8 1-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.2-.4.2-.4.6-1.1.1-.2 0-.3 0-.5l-.7-1.7c-.2-.4-.4-.4-.5-.4h-.5a1 1 0 0 0-.7.3 2.9 2.9 0 0 0-.9 2.1 5 5 0 0 0 1 2.6 11 11 0 0 0 4.2 3.7c1.6.6 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2z"/></svg>';
  I.sparkle = s('<path d="M12 3.5 13.6 9 19 10.5 13.6 12 12 17.5 10.4 12 5 10.5 10.4 9z"/><path d="M18 16.5 18.7 19l2.3.8-2.3.7-.7 2.5-.7-2.5-2.3-.7 2.3-.8z"/>');
  I.hot = s('<path d="M4.5 20V6.5A1.5 1.5 0 0 1 6 5h12a1.5 1.5 0 0 1 1.5 1.5V20"/><path d="M3 20h18"/><path d="M8 9h2M14 9h2M8 12.5h2M14 12.5h2"/><path d="M10.2 20v-3.2a1.8 1.8 0 0 1 3.6 0V20"/><path d="M9 5V3.2h6V5"/>');
  I.upload = s('<path d="M12 16V5M8 9l4-4 4 4"/><path d="M4.5 15.5v3A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5v-3"/>');

  I.send = s('<path d="M4 12 20.5 4 14 20l-2.4-6.2L4 12z"/>');
  I.sectors = [
    { key: 'residential', icon: I.res, en: 'Residential', ar: 'سكني' },
    { key: 'commercial', icon: I.com, en: 'Commercial', ar: 'تجاري' },
    { key: 'admin', icon: I.adm, en: 'Administrative', ar: 'إداري' },
    { key: 'medical', icon: I.med, en: 'Medical', ar: 'طبي' },
    { key: 'hotel', icon: I.hot, en: 'Hotel', ar: 'فندقي' },
    { key: 'coastal', icon: I.coa, en: 'Coastal', ar: 'ساحلي' },
    { key: 'industrial', icon: I.ind, en: 'Industrial', ar: 'صناعي' },
    { key: 'land', icon: I.land, en: 'Land', ar: 'أراضي' }
  ];
  /* ---- v15 admin additions: stat, field and row icons ---- */
  I.bolt = s('<path d="M13.2 2.5 5.5 13.5h5.2l-1 8 7.8-11.2h-5.2l.9-7.8Z"/>');
  I.cal = s('<rect x="3.4" y="5.4" width="17.2" height="15.2" rx="3.2"/><path d="M8 3.2v4M16 3.2v4M3.4 10.6h17.2"/>');
  I.mail = s('<rect x="2.8" y="5.4" width="18.4" height="13.2" rx="3.2"/><path d="m4.2 8.2 7.8 5.4 7.8-5.4"/>');
  I.phone = s('<path d="M6.3 3.4h3.1l1.6 4.1-2.1 1.5a11.4 11.4 0 0 0 6.1 6.1l1.5-2.1 4.1 1.6v3.1a2 2 0 0 1-2.2 2A17.6 17.6 0 0 1 4.3 5.6a2 2 0 0 1 2-2.2Z"/>');
  I.pen = s('<path d="M4 20h4.2L20 8.2 15.8 4 4 15.8V20Z"/><path d="m14.4 5.4 4.2 4.2"/>');
  I.lock = s('<rect x="4.4" y="10.4" width="15.2" height="10.2" rx="3.2"/><path d="M8 10.4V8a4 4 0 0 1 8 0v2.4"/>');
  I.x = s('<path d="M6.4 6.4l11.2 11.2M17.6 6.4 6.4 17.6"/>');
  return I;
})();

/* R-TECH assistant mascot — our own character. Rounded forms, gold and white, built to read
   with depth: gradient body, soft ground shadow, lit visor. Three poses: idle, speaking, pointing. */
(function () {
  var I = window.RT_ICONS;
  function shell(inner, size, id) {
    var h = size || 120;
    return '<svg viewBox="0 0 120 150" width="' + Math.round(h * 120 / 150) + '" height="' + h + '" aria-hidden="true">'
      + '<defs>'
      + '<linearGradient id="b' + id + '" x1="0" y1="0" x2="0.35" y2="1">'
      + '<stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#E8EEF6"/><stop offset="1" stop-color="#BFCEDF"/></linearGradient>'
      + '<linearGradient id="g' + id + '" x1="0" y1="0" x2="0.2" y2="1">'
      + '<stop offset="0" stop-color="#FBE3AE"/><stop offset=".5" stop-color="#E7BC69"/><stop offset="1" stop-color="#B9832A"/></linearGradient>'
      + '<linearGradient id="v' + id + '" x1="0" y1="0" x2="0.4" y2="1">'
      + '<stop offset="0" stop-color="#16324C"/><stop offset="1" stop-color="#081420"/></linearGradient>'
      + '<radialGradient id="s' + id + '" cx=".5" cy=".5" r=".5">'
      + '<stop offset="0" stop-color="#07101D" stop-opacity=".55"/><stop offset="1" stop-color="#07101D" stop-opacity="0"/></radialGradient>'
      + '</defs>'
      + '<ellipse cx="60" cy="140" rx="30" ry="7" fill="url(#s' + id + ')"/>'
      + inner + '</svg>';
  }
  function head(id, eyes, mouth) {
    return '<rect x="27" y="26" width="66" height="52" rx="20" fill="url(#b' + id + ')"/>'
      + '<rect x="27" y="26" width="66" height="52" rx="20" fill="none" stroke="#FFFFFF" stroke-opacity=".55"/>'
      + '<rect x="34" y="34" width="52" height="34" rx="13" fill="url(#v' + id + ')"/>'
      + '<rect x="34" y="34" width="52" height="16" rx="9" fill="#FFFFFF" fill-opacity=".06"/>'
      + eyes + mouth
      + '<path d="M60 26V15" stroke="#DCE6F2" stroke-width="3.2" stroke-linecap="round"/>'
      + '<circle cx="60" cy="11" r="5.4" fill="url(#g' + id + ')"/>'
      + '<circle cx="58.2" cy="9.4" r="1.7" fill="#FFF6E2" fill-opacity=".9"/>';
  }
  function body(id, arms) {
    return '<rect x="32" y="80" width="56" height="46" rx="19" fill="url(#b' + id + ')"/>'
      + '<rect x="32" y="80" width="56" height="46" rx="19" fill="none" stroke="#FFFFFF" stroke-opacity=".5"/>'
      + '<rect x="47" y="91" width="26" height="16" rx="7" fill="url(#g' + id + ')"/>'
      + '<rect x="50" y="94" width="12" height="4" rx="2" fill="#FFF6E2" fill-opacity=".55"/>'
      + arms
      + '<rect x="43" y="123" width="15" height="11" rx="5.5" fill="url(#b' + id + ')"/>'
      + '<rect x="62" y="123" width="15" height="11" rx="5.5" fill="url(#b' + id + ')"/>';
  }
  var eyes = '<circle cx="50" cy="51" r="4.4" fill="#F7D79B"/><circle cx="70" cy="51" r="4.4" fill="#F7D79B"/>'
    + '<circle cx="48.6" cy="49.6" r="1.4" fill="#FFFDF7"/><circle cx="68.6" cy="49.6" r="1.4" fill="#FFFDF7"/>';
  var happy = '<path d="M46 52a5 5 0 0 1 8 0M66 52a5 5 0 0 1 8 0" stroke="#F7D79B" stroke-width="2.8" fill="none" stroke-linecap="round"/>';
  var smile = '<path d="M54 61q6 4.5 12 0" stroke="#F7D79B" stroke-width="2.6" fill="none" stroke-linecap="round"/>';

  I.mascotIdle = function (size) {
    return shell(head('a', eyes, smile) + body('a',
      '<path d="M32 94v13a8 8 0 0 0 16 0" stroke="#DCE6F2" stroke-width="8" fill="none" stroke-linecap="round"/>'
      + '<path d="M88 94v13a8 8 0 0 1-16 0" stroke="#DCE6F2" stroke-width="8" fill="none" stroke-linecap="round"/>'
    ), size, 'a');
  };
  I.mascotSpeak = function (size) {
    return shell(head('b', happy, '<rect x="52" y="57" width="16" height="10" rx="5" fill="#F7D79B"/>'
        + '<rect x="55.5" y="60" width="9" height="4" rx="2" fill="#8A5E14" fill-opacity=".45"/>')
      + '<path d="M94 40a18 18 0 0 1 0 20M101 33a28 28 0 0 1 0 34" stroke="#E7BC69" stroke-width="2.8" fill="none" stroke-linecap="round" opacity=".9"/>'
      + body('b',
        '<path d="M32 94v12a8 8 0 0 0 16 0" stroke="#DCE6F2" stroke-width="8" fill="none" stroke-linecap="round"/>'
        + '<path d="M88 98 99 74" stroke="#DCE6F2" stroke-width="8" fill="none" stroke-linecap="round"/>'
        + '<circle cx="100" cy="71" r="6" fill="url(#gb)"/>'
      ), size, 'b');
  };
  I.mascotPoint = function (size) {
    return shell(head('c', eyes, smile) + body('c',
      '<path d="M32 94v12a8 8 0 0 0 16 0" stroke="#DCE6F2" stroke-width="8" fill="none" stroke-linecap="round"/>'
      + '<path d="M88 92h16" stroke="#DCE6F2" stroke-width="8" fill="none" stroke-linecap="round"/>'
      + '<circle cx="107" cy="92" r="5.6" fill="url(#gc)"/>'
    ), size, 'c');
  };

})();
