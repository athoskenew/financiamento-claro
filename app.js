/* Financiamento Claro 2.0.0 — 100% client-side, sem persistência de entradas. */
(function () {
  'use strict';

  var mode = 'comparar';
  var $ = function (id) { return document.getElementById(id); };
  var brl = function (n) {
    return 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };
  var num = function (id) {
    var el = $(id);
    if (!el) return NaN;
    var raw = String(el.value == null ? '' : el.value).trim().replace(/\./g, '').replace(',', '.');
    if (raw === '') return NaN;
    var v = Number(raw);
    return isFinite(v) ? v : NaN;
  };
  var numDec = function (id) {
    var el = $(id);
    if (!el) return NaN;
    var raw = String(el.value == null ? '' : el.value).trim().replace(',', '.');
    if (raw === '') return NaN;
    var v = Number(raw);
    return isFinite(v) ? v : NaN;
  };
  var setVal = function (id, val) {
    var el = $(id);
    if (el) el.value = String(val);
  };

  function calcSac(pv, i, n) {
    var amort = pv / n;
    var p1 = amort + pv * i;
    var pn = amort + amort * i;
    var juros = pv * i * (n + 1) / 2;
    return { amort: amort, p1: p1, pn: pn, juros: juros, total: pv + juros };
  }

  function calcPrice(pv, i, n) {
    var p;
    if (i === 0) p = pv / n;
    else {
      var f = Math.pow(1 + i, n);
      p = pv * (i * f) / (f - 1);
    }
    var total = p * n;
    return { p: p, juros: total - pv, total: total };
  }

  function runComparar() {
    var pv = num('f-valor');
    var taxa = numDec('f-taxa');
    var n = Math.round(num('f-meses'));
    if (!(pv > 0 && taxa >= 0 && n >= 1)) {
      $('res-main').textContent = '—';
      $('res-sub').textContent = 'Preencha valor financiado, taxa mensal (% a.m.) e prazo em meses.';
      $('res-grid').innerHTML = '';
      Kit.show({ mode: 'comparar', r: null });
      return;
    }
    var i = taxa / 100;
    var sac = calcSac(pv, i, n);
    var pr = calcPrice(pv, i, n);
    var econ = Math.max(0, pr.juros - sac.juros);
    var anual = (Math.pow(1 + i, 12) - 1) * 100;

    $('res-main').textContent = 'SAC economiza ' + brl(econ);
    $('res-sub').textContent = 'Taxa equivalente: ' + anual.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '% a.a. · ' + n + ' meses.';
    $('res-grid').innerHTML =
      '<div class="res-tile"><span>SAC (1ª → última parcela)</span><strong>' + brl(sac.p1) + ' → ' + brl(sac.pn) + '</strong></div>' +
      '<div class="res-tile"><span>Price (parcela fixa)</span><strong>' + brl(pr.p) + '</strong></div>' +
      '<div class="res-tile"><span>Total de juros (SAC)</span><strong>' + brl(sac.juros) + '</strong></div>' +
      '<div class="res-tile"><span>Total de juros (Price)</span><strong>' + brl(pr.juros) + '</strong></div>';

    Kit.show({
      mode: 'comparar',
      r: { pv: pv, jSac: sac.juros, tSac: sac.total, jPrice: pr.juros, tPrice: pr.total }
    });
  }

  function runAmortizar() {
    var saldo = num('a-saldo');
    var taxa = numDec('a-taxa');
    var n = Math.round(num('a-meses'));
    var extra = num('a-extra');
    var sis = ($('a-sistema') && $('a-sistema').value) || 'sac';
    if (!(saldo > 0 && taxa >= 0 && n >= 2 && extra > 0 && extra < saldo)) {
      $('res-main').textContent = '—';
      $('res-sub').textContent = 'Informe saldo devedor, taxa mensal, meses restantes e valor extra menor que o saldo.';
      $('res-grid').innerHTML = '';
      Kit.show({ mode: 'amortizar', r: null });
      return;
    }
    var i = taxa / 100;
    var novoSaldo = saldo - extra;
    var jOrig, jPrazo, jParc, nNovo, mesesMenos, reducaoParc;

    if (sis === 'price') {
      var orig = calcPrice(saldo, i, n);
      jOrig = orig.juros;
      var novoP = calcPrice(novoSaldo, i, n);
      jParc = novoP.juros;
      reducaoParc = orig.p - novoP.p;
      if (i === 0) nNovo = Math.ceil(novoSaldo / orig.p);
      else if (orig.p <= novoSaldo * i) nNovo = n;
      else nNovo = Math.max(1, Math.ceil(-Math.log(1 - (novoSaldo * i) / orig.p) / Math.log(1 + i)));
      jPrazo = calcPrice(novoSaldo, i, nNovo).juros;
    } else {
      var origS = calcSac(saldo, i, n);
      jOrig = origS.juros;
      var novoS = calcSac(novoSaldo, i, n);
      jParc = novoS.juros;
      reducaoParc = origS.p1 - novoS.p1;
      nNovo = Math.max(1, Math.ceil(novoSaldo / origS.amort));
      jPrazo = calcSac(novoSaldo, i, nNovo).juros;
    }
    mesesMenos = Math.max(0, n - nNovo);
    var econPrazo = Math.max(0, jOrig - jPrazo);
    var econParc = Math.max(0, jOrig - jParc);

    $('res-main').textContent = 'Economia de ' + brl(econPrazo);
    $('res-sub').textContent = 'Reduzindo o prazo (' + sis.toUpperCase() + '): elimina ' + mesesMenos + ' parcelas (' + n + ' → ' + nNovo + ' meses).';
    $('res-grid').innerHTML =
      '<div class="res-tile"><span>Economia reduzindo prazo</span><strong>' + brl(econPrazo) + ' (−' + mesesMenos + ' m)</strong></div>' +
      '<div class="res-tile"><span>Economia reduzindo parcela</span><strong>' + brl(econParc) + '</strong></div>' +
      '<div class="res-tile"><span>Alívio na parcela seguinte</span><strong>−' + brl(reducaoParc) + '/mês</strong></div>' +
      '<div class="res-tile"><span>Novo saldo devedor</span><strong>' + brl(novoSaldo) + '</strong></div>';

    Kit.show({
      mode: 'amortizar',
      r: { jOrig: jOrig, jPrazo: jPrazo, n: n, nNovo: nNovo, mesesMenos: mesesMenos }
    });
  }

  function update() {
    if (mode === 'amortizar') runAmortizar();
    else runComparar();
  }

  function setMode(m) {
    mode = m === 'amortizar' ? 'amortizar' : 'comparar';
    $('panel-comparar').hidden = mode !== 'comparar';
    $('panel-amortizar').hidden = mode !== 'amortizar';
    update();
  }

  function loadExample() {
    if (mode === 'amortizar') {
      setVal('a-saldo', '150000');
      setVal('a-taxa', '0,80');
      setVal('a-meses', '180');
      setVal('a-extra', '20000');
      setVal('a-sistema', 'sac');
    } else {
      setVal('f-valor', '200000');
      setVal('f-taxa', '0,80');
      setVal('f-meses', '240');
    }
    update();
  }

  function clearAll() {
    if (mode === 'amortizar') {
      setVal('a-saldo', ''); setVal('a-taxa', ''); setVal('a-meses', ''); setVal('a-extra', '');
    } else {
      setVal('f-valor', ''); setVal('f-taxa', ''); setVal('f-meses', '');
    }
    update();
  }

  function init() {
    var seg = $('modo');
    if (seg) {
      seg.addEventListener('change', function (e) { setMode((e.detail && e.detail.value) || seg.value); });
      seg.addEventListener('ct-change', function (e) { setMode((e.detail && e.detail.value) || seg.value); });
    }
    ['f-valor', 'f-taxa', 'f-meses', 'a-saldo', 'a-taxa', 'a-meses', 'a-extra', 'a-sistema'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', update);
      el.addEventListener('change', update);
      el.addEventListener('ct-change', update);
    });
    if ($('btn-ex')) $('btn-ex').addEventListener('click', loadExample);
    if ($('btn-limpar')) $('btn-limpar').addEventListener('click', clearAll);

    var params = new URLSearchParams(location.search);
    if (params.get('modo') === 'amortizar') {
      if (seg) seg.value = 'amortizar';
      setMode('amortizar');
    } else {
      setMode('comparar');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
