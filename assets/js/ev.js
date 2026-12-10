/* 전기차 충전요금 계산기 — 공공 5단계 + 민간 사업자 공시 단가 (2026-12 확인) */
(function () {
  'use strict';
  var WT = window.WT;
  var $ = WT.$;

  var OPERATORS = [
    { id: 'me_slow', name: '환경부 공공 완속', out: '30kW 미만', speed: 'slow', rate: 295.0, non: null, note: '공공 충전기의 약 90%' },
    { id: 'me_mid', name: '환경부 공공 중속', out: '30~50kW', speed: 'slow', rate: 307.2, non: null, note: '공공' },
    { id: 'me_fast', name: '환경부 공공 급속', out: '50~100kW', speed: 'fast', rate: 325.6, non: null, note: '공공' },
    { id: 'me_100', name: '환경부 공공 급속', out: '100~200kW', speed: 'fast', rate: 348.4, non: null, note: '공공' },
    { id: 'me_ultra', name: '환경부 공공 초급속', out: '200kW 이상', speed: 'ultra', rate: 393.1, non: null, note: '고속도로 중심' },
    { id: 'gs_slow', name: 'GS차지비 완속', out: '30kW 미만', speed: 'slow', rate: 295, non: 470, note: '과금형 3kW 259원' },
    { id: 'gs_fast', name: 'GS차지비 급속', out: '50~100kW', speed: 'fast', rate: 325, non: 470, note: '' },
    { id: 'gs_100', name: 'GS차지비 급속', out: '100~200kW', speed: 'fast', rate: 345, non: 470, note: '' },
    { id: 'volt_slow', name: '볼트업(LG U+)', out: '50kW 미만', speed: 'slow', rate: 295, non: null, note: '비회원 단가 별도 표기 없음' },
    { id: 'volt_fast', name: '볼트업(LG U+)', out: '50kW 이상', speed: 'fast', rate: 350, non: null, note: '' },
    { id: 'sk_slow', name: 'SK일렉링크 완속', out: '30kW 이하', speed: 'slow', rate: 295, non: 590, note: '구독 요금제 별도' },
    { id: 'sk_fast', name: 'SK일렉링크 급속', out: '생활권 급속', speed: 'fast', rate: 391, non: 590, note: '구독 시 315~295원' },
    { id: 'chaevi_slow', name: '채비 완속', out: '완속', speed: 'slow', rate: 289, non: 590, note: '2026-10 5% 인상' },
    { id: 'chaevi_fast', name: '채비 급속', out: '100kW 미만', speed: 'fast', rate: 410, non: 590, note: '' },
    { id: 'chaevi_100', name: '채비 급속', out: '100kW 이상', speed: 'fast', rate: 430, non: 590, note: 'V 멤버스 331~315원' },
    { id: 'epit', name: 'E-pit', out: '급속', speed: 'fast', rate: 460, non: 530, note: '고속도로 휴게소' },
    { id: 'tesla', name: '테슬라 수퍼차저', out: '급속', speed: 'fast', rate: 339, non: null, note: '테슬라·회원, 사이트별 차이' },
    { id: 'everon', name: '에버온', out: '급속', speed: 'fast', rate: 296, non: 380, note: '' },
    { id: 'easy', name: '이지차저', out: '급속', speed: 'fast', rate: 289, non: 450, note: '' }
  ];

  var evOp = $('#ev-op'), evFilter = $('#ev-filter');
  var state = { kwh: 0, rate: 295, cost: 0 };

  function opById(id) {
    for (var i = 0; i < OPERATORS.length; i++) if (OPERATORS[i].id === id) return OPERATORS[i];
    return OPERATORS[0];
  }

  function fillOperators() {
    if (!evOp) return;
    var cur = evOp.value || 'me_fast';
    evOp.innerHTML = '';
    OPERATORS.forEach(function (o) {
      var opt = document.createElement('option');
      opt.value = o.id;
      opt.textContent = o.name + ' · ' + o.out + ' · ' + WT.num(o.rate, 1) + '원/kWh';
      evOp.appendChild(opt);
    });
    evOp.value = cur;
  }

  function compute() {
    var cap = parseFloat($('#ev-cap').value) || 0;
    var from = WT.clamp(parseFloat($('#ev-from').value) || 0, 0, 100);
    var to = WT.clamp(parseFloat($('#ev-to').value) || 0, 0, 100);
    var eff = WT.clamp(parseFloat($('#ev-eff').value) || 95, 70, 100);
    var kmPerKwh = parseFloat($('#ev-km').value) || 5.5;
    var monthKm = parseFloat($('#ev-month').value) || 0;
    var op = opById(evOp.value);

    var delta = Math.max(0, to - from);
    var kwh = cap * delta / 100 / (eff / 100);
    var cost = kwh * op.rate;
    state = { kwh: kwh, rate: op.rate, cost: cost, op: op };

    $('#ev-out').textContent = WT.won(cost);
    $('#ev-sub').textContent = op.name + ' (' + op.out + ') · ' +
      (delta > 0 ? Math.round(delta) + '% 충전' : '충전량 없음');
    $('#ev-kwh').textContent = WT.num(kwh, 1) + ' kWh';
    $('#ev-rate').textContent = WT.num(op.rate, 1) + '원/kWh';
    $('#ev-100').textContent = WT.won((100 / kmPerKwh) * op.rate);
    $('#ev-m').textContent = WT.won((monthKm / kmPerKwh) * op.rate);

    /* 같은 속도군에서 가장 싼 곳과 비교 */
    var peers = OPERATORS.filter(function (o) { return o.speed === op.speed; });
    var best = peers.slice().sort(function (a, b) { return a.rate - b.rate; })[0];
    var v = $('#ev-verdict');
    if (best && best.id !== op.id && kwh > 0) {
      var save = (op.rate - best.rate) * kwh;
      v.className = 'verdict';
      v.innerHTML = '<div>💡</div><div><strong>' + best.name + ' (' + best.out + ')</strong>이 ' +
        WT.num(best.rate, 1) + '원/kWh로 이번 충전에서 ' + WT.won(save) + ' 더 쌉니다.</div>';
    } else if (op.speed === 'ultra' && kwh > 0) {
      var slow = opById('me_slow');
      v.className = 'verdict warn';
      v.innerHTML = '<div>🐢</div><div>초급속은 완속보다 ' + WT.num(op.rate - slow.rate, 1) +
        '원 비쌉니다. 이번 충전에서 ' + WT.won((op.rate - slow.rate) * kwh) + ' 차이입니다. 시간이 급할 때만 쓰는 게 좋습니다.</div>';
    } else if (kwh > 0) {
      v.className = 'verdict';
      v.innerHTML = '<div>✅</div><div>이 속도대에서 가장 저렴한 단가입니다.</div>';
    } else {
      v.className = 'verdict';
      v.textContent = '';
    }

    renderTable(kwh);
    runFuel();
  }

  function renderTable(kwh) {
    var tbody = $('#ev-table tbody');
    if (!tbody) return;
    var filter = evFilter.value;
    var rows = OPERATORS.filter(function (o) {
      if (filter === 'all') return true;
      if (filter === 'slow') return o.speed === 'slow';
      if (filter === 'fast') return o.speed === 'fast';
      return o.speed === 'ultra';
    }).slice().sort(function (a, b) { return a.rate - b.rate; });

    var bestRate = rows.length ? rows[0].rate : null;
    tbody.innerHTML = '';
    rows.forEach(function (o) {
      var tr = document.createElement('tr');
      if (o.rate === bestRate) tr.className = 'is-best';
      var cost = kwh > 0 ? WT.won(o.rate * kwh) : '—';
      tr.innerHTML = '<td>' + o.name + '</td><td>' + o.out + '</td>' +
        '<td class="num">' + WT.num(o.rate, 1) + '원</td>' +
        '<td class="num">' + (o.non ? WT.num(o.non, 0) + '원' : '—') + '</td>' +
        '<td class="num">' + cost + '</td>' +
        '<td class="small">' + (o.note || '') + '</td>';
      tbody.appendChild(tr);
    });
  }

  /* ---------- 휘발유 비교 ---------- */
  function runFuel() {
    var price = parseFloat($('#fuel-price').value) || 1852;
    var kmPerL = parseFloat($('#fuel-km').value) || 12;
    var kmPerKwh = parseFloat($('#ev-km').value) || 5.5;
    var monthKm = parseFloat($('#ev-month').value) || 0;

    var ev100 = (100 / kmPerKwh) * state.rate;
    var gas100 = (100 / kmPerL) * price;
    var diff100 = gas100 - ev100;
    var monthSave = diff100 * (monthKm / 100);

    $('#fuel-out').textContent = WT.won(diff100);
    $('#fuel-sub').textContent = '100km 주행 시 휘발유차가 ' + WT.won(gas100) + ', 전기차가 ' + WT.won(ev100);
    $('#fuel-ev').textContent = WT.won(ev100);
    $('#fuel-gas').textContent = WT.won(gas100);
    $('#fuel-save').textContent = WT.won(monthSave);
  }

  if (evOp) {
    fillOperators();
    ['input', 'change'].forEach(function (ev) {
      ['#ev-cap', '#ev-from', '#ev-to', '#ev-eff', '#ev-km', '#ev-month', '#ev-op'].forEach(function (sel) {
        var el = $(sel);
        if (el) el.addEventListener(ev, compute);
      });
    });
    evFilter.addEventListener('change', function () { renderTable(state.kwh); });
    $('#ev-form').addEventListener('submit', function (e) { e.preventDefault(); compute(); });
    ['#fuel-price', '#fuel-km'].forEach(function (sel) {
      $(sel).addEventListener('input', runFuel);
    });
    $('#fuel-form').addEventListener('submit', function (e) { e.preventDefault(); runFuel(); });
    compute();
  }
})();
