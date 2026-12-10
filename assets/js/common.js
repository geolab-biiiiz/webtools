/* 공용 스크립트 — 의존성 없음 (ES5+ 수준, 최신 브라우저) */
(function () {
  'use strict';

  var WT = window.WT = window.WT || {};

  /* ---------- 숫자·통화 포맷 ---------- */
  var krwFmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 0 });
  var numFmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 });

  WT.won = function (n) {
    if (!isFinite(n)) return '—';
    return krwFmt.format(Math.round(n)) + '원';
  };
  WT.num = function (n, digits) {
    if (!isFinite(n)) return '—';
    if (typeof digits === 'number') {
      return new Intl.NumberFormat('ko-KR', {
        minimumFractionDigits: digits, maximumFractionDigits: digits
      }).format(n);
    }
    return numFmt.format(n);
  };
  WT.currency = function (n, code) {
    try {
      return new Intl.NumberFormat('ko-KR', {
        style: 'currency', currency: code, maximumFractionDigits: code === 'KRW' ? 0 : 2
      }).format(n);
    } catch (e) {
      return WT.num(n) + ' ' + code;
    }
  };
  WT.clamp = function (n, lo, hi) { return Math.min(hi, Math.max(lo, n)); };
  WT.ceilDiv = function (a, b) { return Math.ceil(a / b); };

  WT.$ = function (sel, root) { return (root || document).querySelector(sel); };
  WT.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- 현재 페이지 네비 표시 ---------- */
  (function markNav() {
    var path = location.pathname.replace(/index\.html$/, '').replace(/\/$/, '') || '/';
    WT.$$('.site-nav a').forEach(function (a) {
      var href = a.getAttribute('href');
      if (!href || href.charAt(0) === 'h' || href.indexOf('?') > -1) return;
      var target = new URL(href, location.href).pathname.replace(/index\.html$/, '').replace(/\/$/, '') || '/';
      if (target === path) a.setAttribute('aria-current', 'page');
    });
  })();

  /* ---------- 쿠키·광고 안내 배너 ---------- */
  WT.cookieBanner = function () {
    var el = document.getElementById('cookie-banner');
    if (!el) return;
    var KEY = 'wt-cookie-consent';
    var stored = null;
    try { stored = localStorage.getItem(KEY); } catch (e) {}
    if (stored) return;
    el.hidden = false;
    var ok = el.querySelector('[data-cookie-accept]');
    if (ok) ok.addEventListener('click', function () {
      try { localStorage.setItem(KEY, new Date().toISOString()); } catch (e) {}
      el.hidden = true;
    });
  };

  /* ---------- 환율 (무료 공개 API, 키 없음) ---------- */
  /* 1 KRW = rates[X] X. 실패하면 내장 기준환율을 쓴다. */
  WT.FX_FALLBACK = {
    date: '2026-12-09',
    source: '서울외국환중개 매매기준율(연합뉴스 2026-12-09 15:30 고시)',
    krwPer: {           /* 1 단위당 원 */
      KRW: 1, USD: 1319.90, JPY: 8.1905, EUR: 1433.48, CNY: 197.72,
      GBP: 1717.12, AUD: 869.15, CAD: 926.54, HKD: 168.57, SGD: 1020.21,
      CHF: 1542.75, THB: 38.95, TWD: 40.00, NZD: 715.52,
      VND: 0.0502, PHP: 22.35, MYR: 317.97, IDR: 0.0828
    }
  };

  var fxCache = null;        /* { krwPer:{}, date, source, live:true } */
  var fxPromise = null;

  WT.getRates = function () {
    if (fxCache) return Promise.resolve(fxCache);
    if (fxPromise) return fxPromise;
    var controller = ('AbortController' in window) ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 7000) : null;
    fxPromise = fetch('https://open.er-api.com/v6/latest/KRW', controller ? { signal: controller.signal } : undefined)
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) {
        if (!j || j.result !== 'success' || !j.rates) throw new Error('bad payload');
        var krwPer = {};
        Object.keys(j.rates).forEach(function (code) {
          if (j.rates[code] > 0) krwPer[code] = 1 / j.rates[code];
        });
        krwPer.KRW = 1;
        fxCache = {
          krwPer: krwPer,
          date: (function (raw) {
            var d = new Date(raw || '');
            if (isNaN(d.getTime())) return (raw || '').slice(0, 16);
            var p2 = function (n) { return String(n).padStart(2, '0'); };
            return d.getUTCFullYear() + '-' + p2(d.getUTCMonth() + 1) + '-' + p2(d.getUTCDate()) +
              ' ' + p2(d.getUTCHours()) + ':' + p2(d.getUTCMinutes()) + ' UTC';
          })(j.time_last_update_utc),
          source: 'ExchangeRate-API 공개 환율(시장 중간환율)',
          sourceKey: 'live',
          live: true
        };
        return fxCache;
      })
      .catch(function () {
        fxCache = {
          krwPer: WT.FX_FALLBACK.krwPer,
          date: WT.FX_FALLBACK.date,
          source: '내장 매매기준율(실시간 조회 실패)',
          sourceKey: 'fallback',
          live: false
        };
        return fxCache;
      })
      .then(function (v) { if (timer) clearTimeout(timer); return v; });
    return fxPromise;
  };

  /* ---------- 페이지 초기화 ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    WT.cookieBanner();
    WT.$$('[data-year]').forEach(function (n) { n.textContent = String(new Date().getFullYear()); });
    WT.$$('[data-today]').forEach(function (n) {
      n.textContent = new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });
    });
  });
})();
