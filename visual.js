/* Figura interativa do Financiamento Claro — estilo Kit Claro 2.0.0. */
(function () {
  'use strict';
  var fig = function (inner, box) {
    var el = document.getElementById('fig');
    if (el) el.innerHTML = '<svg viewBox="0 0 ' + (box || '480 132') + '">' + inner + '</svg>';
  };
  var R = function (x, y, w, h, c, r) {
    var rw = Math.max(0, w);
    var rad = r == null ? 8 : Math.min(r, rw / 2, h / 2);
    return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="' + rad.toFixed(1) + '" class="' + c + '"/>';
  };
  var X = function (x, y, s, c, a) {
    return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '"' + (c ? ' class="' + c + '"' : '') + (a ? ' text-anchor="' + a + '"' : '') + '>' + s + '</text>';
  };
  var brl = function (n) {
    return 'R$ ' + n.toLocaleString('pt-BR', { maximumFractionDigits: 0 });
  };

  function drawComparar(r) {
    var s = R(0, 14, 480, 44, 'fs', 12) + R(0, 74, 480, 44, 'fs', 12);
    if (!r || !r.tPrice) {
      s += R(6, 20, 220, 32, 'f1', 8) + R(230, 20, 140, 32, 'f2', 8);
      s += R(6, 80, 220, 32, 'f1', 8) + R(230, 80, 210, 32, 'fl', 8);
      s += X(14, 10, 'SAC (principal + juros)', '', 'start') + X(14, 70, 'Price (principal + juros)', '', 'start');
      return fig(s, '480 132');
    }
    var maxT = Math.max(r.tSac, r.tPrice, 1);
    var W = 468;
    var wP = (r.pv / maxT) * W;
    var wJS = (r.jSac / maxT) * W;
    var wJP = (r.jPrice / maxT) * W;
    s += R(6, 20, Math.max(4, wP - 2), 32, 'f1', 8);
    if (wJS > 1) s += R(6 + wP, 20, Math.max(3, wJS), 32, 'f2', 8);
    s += X(10, 10, 'SAC: ' + brl(r.tSac) + ' (juros ' + brl(r.jSac) + ')', 'd', 'start');
    s += R(6, 80, Math.max(4, wP - 2), 32, 'f1', 8);
    if (wJP > 1) s += R(6 + wP, 80, Math.max(3, wJP), 32, 'fl', 8);
    s += X(10, 70, 'Price: ' + brl(r.tPrice) + ' (juros ' + brl(r.jPrice) + ')', '', 'start');
    fig(s, '480 132');
  }

  function drawAmortizar(r) {
    var s = R(0, 14, 480, 44, 'fs', 12) + R(0, 74, 480, 44, 'fs', 12);
    if (!r || !r.jOrig) {
      s += R(6, 20, 420, 32, 'fl', 8) + R(6, 80, 280, 32, 'f2', 8);
      s += X(14, 10, 'Juros sem amortização extra', '', 'start') + X(14, 70, 'Juros reduzindo prazo', '', 'start');
      return fig(s, '480 132');
    }
    var maxJ = Math.max(r.jOrig, 1);
    var W = 468;
    var wO = (r.jOrig / maxJ) * W;
    var wN = (r.jPrazo / maxJ) * W;
    s += R(6, 20, Math.max(4, wO), 32, 'fl', 8);
    s += X(10, 10, 'Sem extra: ' + brl(r.jOrig) + ' de juros (' + r.n + ' m)', '', 'start');
    s += R(6, 80, Math.max(4, wN), 32, 'f2', 8);
    s += X(10, 70, 'Reduzindo prazo: ' + brl(r.jPrazo) + ' (' + r.nNovo + ' m · −' + r.mesesMenos + ' m)', 'd', 'start');
    fig(s, '480 132');
  }

  Kit.onCalc(function (d) {
    if (!d) return;
    if (d.mode === 'amortizar') drawAmortizar(d.r);
    else drawComparar(d.r);
  });
})();
