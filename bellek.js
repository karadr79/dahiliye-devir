/* Deneme modu: kayıtlar yalnızca bu sekmenin belleğinde durur, yenilenince silinir. */
var BELLEK = function () {
  var T = {}, al = function (t) { return T[t] = T[t] || []; }, k = function (o) { var r = {}; for (var a in o) r[a] = o[a] == null ? '' : String(o[a]); return r; };
  return {
    T: T, oku: function (t) { return al(t).map(k); }, tek: function (t, id) { var r = al(t).filter(function (x) { return x.id === id; })[0]; return r ? k(r) : null; },
    ekle: function (t, o) { al(t).push(k(o)); }, guncelle: function (t, id, o) { var L = al(t); for (var i = 0; i < L.length; i++) if (L[i].id === id) { L[i] = k(o); return; } throw new Error('kayıt yok'); },
    temizle: function (t, f) { T[t] = al(t).filter(function (x) { return !f(x); }); }
  };
};
if (typeof module !== 'undefined') module.exports = BELLEK;
