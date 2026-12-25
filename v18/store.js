/* R-TECH v16 — what the visitor did, kept on the device.
   No account, no backend: saved units, viewing requests and the profile line live here. */
(function () {
  var K = 'rtech.v16';
  var d;
  try { d = JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { d = {}; }
  d.saved = d.saved || [];
  d.savedAt = d.savedAt || {};
  d.reqs = d.reqs || [];
  d.seen = d.seen || [];
  d.searches = d.searches || [];
  d.profile = d.profile || { name: '', phone: '' };
  function save() { try { localStorage.setItem(K, JSON.stringify(d)); } catch (e) {} }
  function id() { return 'RQ-' + Date.now().toString(36).toUpperCase().slice(-5); }

  window.RT_STORE = {
    saved: function () { return d.saved.slice(); },
    isSaved: function (c) { return d.saved.indexOf(c) >= 0; },
    toggleSave: function (c) {
      var i = d.saved.indexOf(c);
      if (i < 0) { d.saved.push(c); d.savedAt[c] = new Date().toISOString(); }
      else { d.saved.splice(i, 1); delete d.savedAt[c]; }
      save();
      return i < 0;
    },
    savedAt: function (c) { return d.savedAt[c] || ''; },
    reqs: function () { return d.reqs.slice(); },
    addReq: function (o) {
      o.id = id();
      o.when = new Date().toISOString();
      o.status = 'new';
      d.reqs.unshift(o);
      save();
      return o;
    },
    profile: function () { return { name: d.profile.name, phone: d.profile.phone }; },
    setProfile: function (p) { d.profile = p; save(); },
    searches: function () { return d.searches.slice(); },
    addSearch: function (qs, label) {
      if (!qs || d.searches.some(function (x) { return x.qs === qs; })) return;
      d.searches.unshift({ qs: qs, label: label, when: new Date().toISOString() });
      d.searches = d.searches.slice(0, 8);
      save();
    },
    dropSearch: function (qs) {
      d.searches = d.searches.filter(function (x) { return x.qs !== qs; });
      save();
    },
    unseen: function () { return d.reqs.filter(function (r) { return d.seen.indexOf(r.id) < 0; }).length; },
    markSeen: function () {
      d.reqs.forEach(function (r) { if (d.seen.indexOf(r.id) < 0) d.seen.push(r.id); });
      save();
    }
  };
})();
