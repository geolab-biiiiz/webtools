/* 주차요금 계산기 — 인천공항 / 서울 공영 / 일반 요금표 */
(function () {
  'use strict';
  var WT = window.WT;
  var $ = WT.$;

  function won(n) { return WT.won(n); }
  function hm(minutes) {
    var h = Math.floor(minutes / 60), m = minutes % 60;
    if (h && m) return h + '시간 ' + m + '분';
    if (h) return h + '시간';
    return m + '분';
  }
  function toLocalInput(d) {
    var p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  /* =========================================================
     인천공항
     ========================================================= */
  var LOTS = {
    short: { freeMin: 10, baseMin: 30, baseFee: 1200, unitMin: 15, unitFee: 600, dayCap: 24000, ko: '단기주차장' },
    long: { freeMin: 10, hourFee: 1000, dayCap: 9000, ko: '장기주차장' },
    reserve: { freeMin: 10, hourFee: 1000, dayCap: 9000, ko: '예약주차장' },
    cargo: { freeMin: 45, baseMin: 45, baseFee: 0, unitMin: 15, unitFee: 500, dayCap: 10000, ko: '화물터미널 주차장' }
  };

  function lotPart(lot, rem) {
    if (rem <= 0 || rem <= lot.freeMin) return 0;
    var fee;
    if (lot.hourFee) {
      fee = Math.ceil(rem / 60) * lot.hourFee;
    } else {
      if (rem <= lot.baseMin) fee = lot.baseFee;
      else fee = lot.baseFee + Math.ceil((rem - lot.baseMin) / lot.unitMin) * lot.unitFee;
    }
    return Math.min(fee, lot.dayCap);
  }

  function lotTotal(lot, minutes) {
    if (minutes <= lot.freeMin) return 0;
    var days = Math.floor(minutes / 1440);
    var rem = minutes % 1440;
    return days * lot.dayCap + lotPart(lot, rem);
  }

  var paIn = $('#pa-in'), paOut = $('#pa-out'), paLot = $('#pa-lot'),
      paDiscount = $('#pa-discount'), paPeople = $('#pa-people');

  function runAirport() {
    if (!paIn) return;
    var lot = LOTS[paLot.value] || LOTS.long;
    var d1 = paIn.value ? new Date(paIn.value) : null;
    var d2 = paOut.value ? new Date(paOut.value) : null;
    var out = $('#pa-out-total'), sub = $('#pa-out-sub');

    if (!d1 || !d2 || isNaN(d1) || isNaN(d2) || d2 <= d1) {
      out.textContent = '—';
      sub.textContent = '입차·출차 시각을 넣어 주세요.';
      $('#pa-duration').textContent = '—';
      $('#pa-days').textContent = '—';
      $('#pa-before').textContent = '—';
      $('#pa-discount-out').textContent = '—';
      $('#pa-verdict').className = 'verdict';
      $('#pa-verdict').textContent = '';
      return;
    }

    var minutes = Math.round((d2 - d1) / 60000);
    var before = lotTotal(lot, minutes);
    var disc = parseFloat(paDiscount.value) || 0;
    var total = Math.round(before * (1 - disc));
    var days = Math.ceil(minutes / 1440);

    out.textContent = won(total);
    sub.textContent = lot.ko + ' · ' + hm(minutes) + (disc ? ' · ' + Math.round(disc * 100) + '% 감면' : '');
    $('#pa-duration').textContent = hm(minutes);
    $('#pa-days').textContent = (minutes / 1440).toFixed(1) + '일 (일 최대 ' + won(lot.dayCap) + ')';
    $('#pa-before').textContent = won(before);
    $('#pa-discount-out').textContent = disc ? '-' + won(before - total) : '없음';

    /* 대중교통 비교 */
    var people = WT.clamp(parseInt(paPeople.value, 10) || 1, 1, 8);
    var busRound = 17000 * 2 * people;
    var arexRound = 4750 * 2 * people;
    var v = $('#pa-verdict');
    var cheapest = [
      { name: lot.ko, cost: total },
      { name: '공항버스 왕복', cost: busRound },
      { name: '공항철도 왕복', cost: arexRound }
    ].sort(function (a, b) { return a.cost - b.cost; })[0];

    v.className = 'verdict' + (cheapest.name === lot.ko ? ' warn' : '');
    var other = cheapest.name === lot.ko
      ? '공항버스 왕복 ' + won(busRound) + '(1인 17,000원)'
      : (lot.ko + ' ' + won(total));
    v.innerHTML = '<div>' + (cheapest.name === lot.ko ? '🚗' : '🚌') + '</div><div><strong>' +
      cheapest.name + ' ' + won(cheapest.cost) + '</strong>이 가장 저렴합니다. 비교: ' + other +
      (people > 1 ? ' · ' + people + '명 기준' : '') + '</div>';
  }

  if (paIn) {
    var now = new Date();
    now.setMinutes(Math.floor(now.getMinutes() / 10) * 10, 0, 0);
    var later = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    paIn.value = toLocalInput(now);
    paOut.value = toLocalInput(later);

    $('#pa-now').addEventListener('click', function () {
      var n = new Date();
      n.setMinutes(Math.floor(n.getMinutes() / 10) * 10, 0, 0);
      paIn.value = toLocalInput(n);
      paOut.value = toLocalInput(new Date(n.getTime() + 24 * 60 * 60 * 1000));
      runAirport();
    });
    ['change', 'input'].forEach(function (ev) {
      [paIn, paOut, paLot, paDiscount, paPeople].forEach(function (el) {
        el.addEventListener(ev, runAirport);
      });
    });
    $('#pa-form').addEventListener('submit', function (e) { e.preventDefault(); runAirport(); });
  }

  /* =========================================================
     서울 공영주차장
     ========================================================= */
  /* 공영주차장: 지자체 조례별 요금 체계
     - unitMin/unitFee: 과금 단위(서울 5분 등)
     - freeMin: 최초 무료 시간
     - baseMin/baseFee: 기본 시간과 기본 요금(없으면 0)
     - dayCap: 1일 최대요금(0이면 없음) */
  var PLACES = {
    on1: { label: '서울 노상 1급지', unitMin: 5, unitFee: 500, dayCap: 0 },
    on2: { label: '서울 노상 2급지', unitMin: 5, unitFee: 250, dayCap: 0 },
    on3: { label: '서울 노상 3급지', unitMin: 5, unitFee: 150, dayCap: 0 },
    off1: { label: '서울 노외 1급지', unitMin: 5, unitFee: 400, dayCap: 28000 },
    off2: { label: '서울 노외 2급지', unitMin: 5, unitFee: 250, dayCap: 18000 },
    off3: { label: '서울 노외 3급지', unitMin: 5, unitFee: 150, dayCap: 10000 },
    jongmyo: { label: '종묘 공영주차장(서울 1급지 노외)', unitMin: 5, unitFee: 400, dayCap: 28000 },
    sejong: { label: '세종로 지하(서울 2급지 노외)', unitMin: 5, unitFee: 430, dayCap: 18000 },
    suseo: { label: '수서역 환승(서울 1급지 노외)', unitMin: 5, unitFee: 320, dayCap: 28000 },
    banpo: { label: '반포천(서울 1급지 노외)', unitMin: 5, unitFee: 550, dayCap: 28000 },
    namdaemun: { label: '남대문피혁상가 남측(서울 1급지 노상)', unitMin: 5, unitFee: 500, dayCap: 0 },
    surak: { label: '수락산 디자인서울거리(서울 3급지 노상)', unitMin: 5, unitFee: 150, dayCap: 0 },
    yongin1: { label: '용인 노외 1급지', freeMin: 10, baseMin: 30, baseFee: 600, unitMin: 10, unitFee: 300, dayCap: 9000 },
    yongin2: { label: '용인 노외 2급지', freeMin: 10, baseMin: 30, baseFee: 500, unitMin: 10, unitFee: 200, dayCap: 7000 },
    yongin3: { label: '용인 노외 3급지', freeMin: 10, baseMin: 30, baseFee: 400, unitMin: 10, unitFee: 100, dayCap: 4000 },
    yonginOn: { label: '용인 노상', freeMin: 10, baseMin: 30, baseFee: 900, unitMin: 10, unitFee: 300, dayCap: 9000 },
    giheung: { label: '기흥역 환승주차장', freeMin: 10, baseMin: 30, baseFee: 500, unitMin: 10, unitFee: 200, dayCap: 6000 },
    suwon: { label: '수원 공영', unitMin: 10, unitFee: 500, dayCap: 10000 },
    suwonCity: { label: '수원시청', freeMin: 30, unitMin: 10, unitFee: 500, dayCap: 10000 },
    seongnam1: { label: '성남 노외 1급지', baseMin: 30, baseFee: 400, unitMin: 10, unitFee: 200, dayCap: 6000 },
    goyang1: { label: '고양 노외 1급지', baseMin: 30, baseFee: 720, unitMin: 5, unitFee: 120, dayCap: 9500 }
  };

  var psPlace = $('#ps-place'), psHours = $('#ps-hours'), psMins = $('#ps-mins'), psDiscount = $('#ps-discount');

  function placePart(p, mins) {
    if (mins <= 0 || mins <= (p.freeMin || 0)) return 0;
    var fee;
    if (p.baseMin && p.baseFee) {
      fee = mins <= p.baseMin
        ? p.baseFee
        : p.baseFee + Math.ceil((mins - p.baseMin) / p.unitMin) * p.unitFee;
    } else {
      fee = Math.ceil(mins / p.unitMin) * p.unitFee;
    }
    return p.dayCap ? Math.min(fee, p.dayCap) : fee;
  }

  function placeTotal(p, minutes) {
    if (!p.dayCap) return placePart(p, minutes);
    var days = Math.floor(minutes / 1440);
    var rem = minutes % 1440;
    return days * p.dayCap + placePart(p, rem);
  }

  function placeRateText(p) {
    var bits = [];
    if (p.freeMin) bits.push('무료 ' + p.freeMin + '분');
    if (p.baseMin && p.baseFee) bits.push(p.baseMin + '분 ' + won(p.baseFee));
    bits.push(p.unitMin + '분당 ' + won(p.unitFee));
    if (p.dayCap) bits.push('1일 ' + won(p.dayCap));
    return bits.join(' · ');
  }

  function runSeoul() {
    if (!psPlace) return;
    var p = PLACES[psPlace.value] || PLACES.off1;
    var h = WT.clamp(parseInt(psHours.value, 10) || 0, 0, 999);
    var m = WT.clamp(parseInt(psMins.value, 10) || 0, 0, 59);
    var minutes = h * 60 + m;

    if (minutes <= 0) {
      $('#ps-out').textContent = won(0);
      $('#ps-sub').textContent = '주차 시간을 입력하세요.';
      return;
    }

    var before = placeTotal(p, minutes);
    var disc = parseFloat(psDiscount.value) || 0;
    var total = Math.round(before * (1 - disc));
    var units = p.baseMin && p.baseFee && minutes > p.baseMin
      ? Math.ceil((minutes - p.baseMin) / p.unitMin)
      : (p.baseMin && p.baseFee ? 0 : Math.ceil(minutes / p.unitMin));

    $('#ps-out').textContent = won(total);
    $('#ps-sub').textContent = p.label + ' · ' + hm(minutes) + (disc ? ' · ' + Math.round(disc * 100) + '% 감면' : '');
    $('#ps-rate').textContent = placeRateText(p);
    $('#ps-units').textContent = units + '단위 (' + p.unitMin + '분 × ' + units + ')';
    $('#ps-before').textContent = won(before);
    $('#ps-discount-out').textContent = disc ? '-' + won(before - total) : '없음';
  }

  if (psPlace) {
    ['change', 'input'].forEach(function (ev) {
      [psPlace, psHours, psMins, psDiscount].forEach(function (el) { el.addEventListener(ev, runSeoul); });
    });
    $('#ps-form').addEventListener('submit', function (e) { e.preventDefault(); runSeoul(); });
    runSeoul();
  }

  /* =========================================================
     일반 요금표
     ========================================================= */
  var pgIds = ['pg-free', 'pg-base-min', 'pg-base-fee', 'pg-unit-min', 'pg-unit-fee', 'pg-day-cap', 'pg-hours', 'pg-mins'];

  function runGeneric() {
    var free = Math.max(0, parseInt($('#pg-free').value, 10) || 0);
    var baseMin = Math.max(0, parseInt($('#pg-base-min').value, 10) || 0);
    var baseFee = Math.max(0, parseInt($('#pg-base-fee').value, 10) || 0);
    var unitMin = Math.max(1, parseInt($('#pg-unit-min').value, 10) || 1);
    var unitFee = Math.max(0, parseInt($('#pg-unit-fee').value, 10) || 0);
    var dayCap = Math.max(0, parseInt($('#pg-day-cap').value, 10) || 0);
    var h = WT.clamp(parseInt($('#pg-hours').value, 10) || 0, 0, 999);
    var m = WT.clamp(parseInt($('#pg-mins').value, 10) || 0, 0, 59);
    var minutes = h * 60 + m;

    function part(mins) {
      if (mins <= 0 || mins <= free) return 0;
      if (mins <= baseMin) return baseFee;
      var units = Math.ceil((mins - baseMin) / unitMin);
      var fee = baseFee + units * unitFee;
      return dayCap ? Math.min(fee, dayCap) : fee;
    }

    var total, unitsOut = '—';
    if (minutes <= 0) {
      total = 0;
    } else if (dayCap) {
      var days = Math.floor(minutes / 1440);
      var rem = minutes % 1440;
      total = days * dayCap + part(rem);
    } else {
      total = part(minutes);
    }
    if (minutes > baseMin) unitsOut = Math.ceil((minutes - baseMin) / unitMin) + '단위';

    $('#pg-out').textContent = won(total);
    $('#pg-billable').textContent = minutes ? hm(minutes) : '—';
    $('#pg-units').textContent = unitsOut;
    $('#pg-cap').textContent = dayCap ? (total >= dayCap ? '적용됨 (' + won(dayCap) + ')' : '미적용') : '없음';
    $('#pg-sub').textContent = minutes
      ? (free ? '무료 ' + free + '분 · 기본 ' + baseMin + '분 ' + won(baseFee) + ' · ' + unitMin + '분당 ' + won(unitFee) : '기본 ' + baseMin + '분 ' + won(baseFee) + ' · ' + unitMin + '분당 ' + won(unitFee))
      : '주차 시간을 입력하세요.';
  }

  if ($('#pg-form')) {
    pgIds.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', runGeneric);
    });
    $('#pg-form').addEventListener('submit', function (e) { e.preventDefault(); runGeneric(); });
    runGeneric();
  }

  /* 시작 */
  runAirport();
  runSeoul();
})();
