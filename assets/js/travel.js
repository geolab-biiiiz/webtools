/* 여행 계산기 — 환율 / 공항 이동 / 초과 수하물
   데이터: 2026-12 확인한 공개 요금표. 각 계산 결과에 기준을 표시한다. */
(function () {
  'use strict';

  var WT = window.WT;
  var $ = WT.$, $$ = WT.$$;

  /* =========================================================
     0. 언어
     ========================================================= */
  var params = new URLSearchParams(location.search);
  var LANG = params.get('lang') === 'en' ? 'en' : 'ko';

  var EN = {
    "brand": "Living Calculators",
    "nav.travel": "Travel",
    "nav.parking": "Parking",
    "nav.ev": "EV charging",
    "nav.about": "About",
    "crumb.home": "Home",
    "crumb.travel": "Travel tools",

    "hero.eyebrow": "3-minute trip prep",
    "hero.title": "Exchange rates, airport transfer and baggage — in one place",
    "hero.lead": "Three places where travel money leaks: currency spread, the ride to the airport, and excess baggage. Free, no sign-up, calculated from published fare tables.",
    "hero.updated": "Fares checked 9 Dec 2026",
    "hero.free": "Free · no login",
    "hero.mobile": "Mobile friendly",

    "fx.title": "① Currency & exchange-fee calculator",
    "fx.desc": "See the gap between the mid-market rate and a bank's cash rate. You can type the spread your bank actually quotes.",
    "fx.amount": "Amount to exchange",
    "fx.from": "From",
    "fx.to": "To",
    "fx.mode": "Rate applied",
    "fx.mode.mid": "Mid-market",
    "fx.mode.buy": "Bank sells cash",
    "fx.mode.sell": "Bank buys cash",
    "fx.spread": "Bank spread (%)",
    "fx.spread.hint": "Korean banks usually quote 1.5–2.0% for cash. Check the rate in your bank app.",
    "fx.swap": "Swap currencies ⇄",
    "fx.calc": "Calculate",
    "fx.result.label": "You receive",
    "fx.rate": "Rate applied",
    "fx.inverse": "Inverse",
    "fx.basis": "Basis",
    "fx.cost": "Spread cost",
    "fx.note": "For reference only. The amount actually charged depends on your bank or card issuer's rate on the day.",
    "fx.table.caption": "Reference rates today (per 1 unit, in KRW). Falls back to the last published base rate if the live lookup fails.",
    "fx.table.cur": "Currency",
    "fx.table.one": "1 unit",
    "fx.table.hundred": "100 units",
    "fx.table.where": "Used in",

    "ap.title": "② Incheon Airport transfer cost calculator",
    "ap.desc": "Pick your departure station and party size. We compare AREX all-stop and express trains, airport limousine buses and taxis on the same trip.",
    "ap.origin": "Departure station",
    "ap.terminal": "Terminal",
    "ap.terminal.t1": "Terminal 1 (T1)",
    "ap.terminal.t2": "Terminal 2 (T2)",
    "ap.people": "Travellers",
    "ap.luggage": "Large bags",
    "ap.luggage.0": "None (backpack only)",
    "ap.luggage.1": "1 bag",
    "ap.luggage.2": "2 or more",
    "ap.taxizone": "Taxi destination (estimate)",
    "ap.calc": "Compare",
    "ap.result.label": "Cheapest option",
    "ap.total": "Per person",
    "ap.time": "Travel time",
    "ap.note": "Note",
    "ap.table.caption": "Comparison per adult, transit-card fares. Taxi figures are estimates including tolls.",
    "ap.table.mode": "Mode",
    "ap.table.time": "Time",
    "ap.table.per": "Per person",
    "ap.table.total": "Total",
    "ap.table.note": "Notes",
    "ap.promo.tag": "Partner",
    "ap.promo.title": "Book airport transfers and rail passes ahead",
    "ap.promo.desc": "Compare Incheon Airport pickups, Airport Railroad passes and city tours on Klook. Payment happens on Klook.",
    "ap.promo.cta": "View on Klook",
    "ap.promo.disclosure": "<strong>Affiliate notice:</strong> this is an affiliate link. If a booking is completed through it, the site operator may earn a commission; the price you pay is unchanged. Affiliate status does not affect any calculation.",
    "ap.info.title": "Airport railroad and limousine fares",
    "ap.info.sub": "Official guidance, December 2026",
    "ap.info.mode": "Mode",
    "ap.info.t1": "Terminal 1",
    "ap.info.t2": "Terminal 2",
    "ap.info.time": "Time",
    "ap.info.note": "Notes",
    "ap.info.arex": "AREX all-stop (from Seoul Station)",
    "ap.info.arex.note": "Transit card, open seating",
    "ap.info.express": "AREX express (Seoul Station only)",
    "ap.info.express.note": "Reserved seat, separate ticket",
    "ap.info.lim": "Airport limousine (Seoul)",
    "ap.info.lim.note": "Varies by route, no reservation",
    "ap.info.night": "Late-night bus (N6000 etc.)",
    "ap.info.night.note": "For pre-dawn departures",

    "bg.title": "③ Excess baggage fee calculator",
    "bg.desc": "Choose airline, route and fare, then enter bag weight. We show whether buying baggage online or paying at the airport is cheaper.",
    "bg.airline": "Airline",
    "bg.region": "Route",
    "bg.fare": "Fare (free allowance)",
    "bg.bags": "Number of bags",
    "bg.weight": "Weight per bag (kg)",
    "bg.calc": "Calculate fee",
    "bg.result.label": "Estimated excess baggage fee",
    "bg.free": "Free allowance",
    "bg.over": "Excess weight",
    "bg.pre": "Pre-purchased online",
    "bg.air": "Paid at airport",
    "bg.name.ke": "Korean Air",
    "bg.name.jeju": "Jeju Air",
    "bg.name.tw": "Trinity Airways (T’way)",
    "bg.name.jin": "Jin Air",
    "bg.table.caption": "Free checked baggage by airline (international, departing Korea)",
    "bg.table.airline": "Airline",
    "bg.table.fare": "Free allowance by fare",
    "bg.table.fee": "How excess is charged",
    "bg.table.ke.fare": "Economy 1 pc up to 23 kg; 2 pcs on some US routes",
    "bg.table.ke.fee": "Flat fee per weight band (24–32 kg / 32–45 kg); pieces and size charged separately",
    "bg.table.jeju.fare": "Basic 0 kg · Standard 15 kg · Biz Lite 30 kg",
    "bg.table.jeju.fee": "Pre-purchase in 5 kg blocks / airport per kg",
    "bg.table.tw.fare": "Event 0 kg · Smart 15 kg · Normal 20 kg · Business 30 kg",
    "bg.table.tw.fee": "Pre-purchase in 5 kg blocks / airport per kg",
    "bg.table.jin.fare": "15 kg to Japan, China and Southeast Asia; Guam 2 × 23 kg",
    "bg.table.jin.fee": "Varies by route — check the booking screen",
    "bg.disclosure": "Figures come from each airline's published Korea-departure fare table (checked December 2026). They can change with route, ticketing date and exchange rate, so the booking screen takes precedence.",

    "faq.title": "Frequently asked",
    "faq.q1": "How big is the gap between the bank rate and the market rate?",
    "faq.a1": "A bank's cash rate is the mid-market rate plus a spread, usually 1–3%. On a 1,000,000 KRW exchange that is 10,000–30,000 KRW. Type your bank's quoted spread above to see the cost in won.",
    "faq.q2": "Is exchanging money at the airport expensive?",
    "faq.a2": "Airport counters usually carry a wider spread. Ordering through a bank app and collecting at the airport branch often gets a better rate. On large amounts a 1% difference is tens of thousands of won — compare both above.",
    "faq.q3": "What is the cheapest way from Incheon Airport to Seoul Station?",
    "faq.a3": "The AREX all-stop train: 4,750 KRW to Terminal 1 and 5,350 KRW to Terminal 2 by transit card, taking 59–66 minutes. The express train is 13,000 KRW in 43–51 minutes; the limousine bus is around 17,000 KRW.",
    "faq.q4": "My flight is before dawn — can I take the first train?",
    "faq.a4": "The first all-stop leaves Seoul Station at 05:20 and the first express at 06:00. The all-stop reaches Terminal 1 around 06:20, so flights departing before about 08:50 cannot make the 2.5-hour pre-departure arrival target by first train. Use a late-night bus or a taxi instead.",
    "faq.q5": "Jeju Air Basic includes 0 kg — what does a 15 kg suitcase cost?",
    "faq.a5": "On Korea–Japan routes, from 15 October 2026 the first 15 kg costs 75,000 KRW at the airport, or 40,000 KRW pre-purchased online — a 35,000 KRW saving.",
    "faq.q6": "With a 23 kg allowance and a 25 kg bag, is pre-purchase or the airport cheaper?",
    "faq.a6": "On Jeju Air's Japan routes, 2 kg over costs 30,000 KRW at the airport (15,000 KRW/kg) versus 40,000 KRW for a 5 kg pre-purchase, so the airport is cheaper. From 3 kg over, the 5 kg pre-purchase wins.",
    "faq.q7": "Does Korean Air charge excess weight per kilogram?",
    "faq.a7": "No. It charges a flat fee per weight band (24–32 kg, 32–45 kg). A 28 kg bag on a Korea–Japan route costs 50,000 KRW; on US or Europe routes, 100,000 KRW. Piece, weight and size excess are charged separately and added together.",
    "faq.q8": "How often do exchange rates change?",
    "faq.a8": "Market rates change continuously; the Bank of Korea base rate is published each business day. This site tries a public rate API first and falls back to the last checked base rate. Always trust your bank or card issuer at the moment of payment.",

    "related.title": "Keep calculating",
    "related.parking.title": "Public parking and airport parking",
    "related.parking.desc": "Time-based fees for Incheon Airport long-term parking and Seoul public car parks.",
    "related.ev.title": "EV charging cost comparison",
    "related.ev.desc": "Cost per 100 km and monthly charging spend by charger output, operator and membership.",
    "related.yt.title": "WanderPeek Travel",
    "related.yt.desc": "60-second shorts on airport transfers, currency exchange and packing smarter.",
    "related.yt.cta": "Watch shorts →",
    "related.go": "Open calculator →",

    "footer.tagline": "Free everyday calculators built on public fare tables",
    "footer.privacy": "Privacy",
    "footer.terms": "Terms",
    "footer.contact": "Contact",
    "footer.note": "Results are estimates based on published fare tables. Actual charges follow the operator's current rates and on-site settlement. The data date is shown under each calculator. © <span data-year>2026</span> Living Calculators.",
    "cookie.text": "This site stores your language choice and consent in your browser (cookies / local storage). If ads are added later, third parties such as Google may use cookies; we will disclose that separately.",
    "cookie.ok": "Got it"
  };

  var DYN = {
    ko: {
      "fx.mid": "시장 중간환율", "fx.buy": "현찰 살 때", "fx.sell": "현찰 팔 때",
      "fx.sub": "{amt} 기준 · {mode} 적용",
      "fx.rateLine": "1 {from} = {x} {to}",
      "fx.per100": "100 {code} = {x}원",
      "fx.thousand": "1,000원 = {x}",
      "fx.thousandInverse": "1,000원 = {x}",
      "fx.costLine": "약 {won} 손실 (스프레드 {pct}%)",
      "fx.costNone": "없음 (중간환율)",
      "fx.basis": "{src} · {date}",
      "fx.src.live": "ExchangeRate-API 시장 중간환율",
      "fx.src.fallback": "내장 매매기준율(실시간 조회 실패)",
      "fx.loading": "환율 불러오는 중…",
      "fx.empty": "금액을 입력하세요",
      "fx.over": "환전 금액",
      "ap.arex": "공항철도 일반열차", "ap.express": "공항철도 직통열차",
      "ap.lim": "공항리무진", "ap.taxi": "택시 (추정)",
      "ap.note.arex": "자유석 · 교통카드",
      "ap.note.express": "지정석 · 서울역 출발만",
      "ap.note.lim": "환승 없음 · 교통 상황 영향",
      "ap.note.taxi": "통행료 포함 · 심야 할증 별도",
      "ap.none": "운행 없음",
      "ap.min": "{n}분",
      "ap.best.sub": "1인 {per} · 총 {total}",
      "ap.v.taxi": "{n}명이면 택시 1대가 1인당 {per}으로 가장 저렴합니다. 짐이 많을 때도 유리합니다.",
      "ap.v.luggage": "짐이 많으면 환승 없는 리무진이 편합니다. 1인 {per}입니다.",
      "ap.v.cheap": "{mode}가 가장 저렴합니다. 직통열차는 {diff} 더 내고 {mins}분을 아낍니다.",
      "ap.v.cheap2": "{mode}가 가장 저렴합니다.",
      "ap.v.taxinote": "택시 1대는 약 {total}(1인 {per})로 더 빠릅니다.",
      "ap.tip": "첫차·막차 시각은 바뀔 수 있으니 출발 전 공식 시각표를 확인하세요.",
      "bg.nofree": "무료 없음 (0kg)",
      "bg.ok": "초과 없음",
      "bg.ok.sub": "무료 허용량 이내입니다. 추가 요금이 없습니다.",
      "bg.sub.pre": "사전 구매가 {diff} 저렴합니다.",
      "bg.sub.air": "공항 결제가 {diff} 저렴합니다.",
      "bg.sub.same": "두 방법의 금액이 같습니다.",
      "bg.sub.ke": "구간 정액 요금 기준입니다.",
      "bg.na": "해당 없음",
      "bg.kg": "{n}kg",
      "bg.unknown": "요금 확인 필요",
      "bg.unknown.note": "이 항공사·노선 조합의 요금은 공개 자료에서 확인하지 못했습니다. 예약 화면이나 항공사 고객센터에서 확인하세요.",
      "bg.note": "2026년 12월에 확인한 항공사 공개 요금표 기준입니다. 노선·발권일·환율에 따라 달라질 수 있습니다.",
      "bg.warn.split": "가방 1개가 32kg을 넘으면 분리 포장이 필요합니다.",
      "bg.warn.piece": "가방 개수 초과 요금이 포함되어 있습니다.",
      "bg.pieces": "{n}개 × {won}"
    },
    en: {
      "fx.mid": "mid-market", "fx.buy": "bank sells cash", "fx.sell": "bank buys cash",
      "fx.sub": "Based on {amt} · {mode}",
      "fx.rateLine": "1 {from} = {x} {to}",
      "fx.per100": "100 {code} = {x} KRW",
      "fx.thousand": "1,000 KRW = {x}",
      "fx.thousandInverse": "1,000 KRW = {x}",
      "fx.costLine": "≈ {won} cost (spread {pct}%)",
      "fx.costNone": "None (mid-market)",
      "fx.basis": "{src} · {date}",
      "fx.src.live": "ExchangeRate-API mid-market",
      "fx.src.fallback": "built-in base rate (live lookup failed)",
      "fx.loading": "Loading rates…",
      "fx.empty": "Enter an amount",
      "fx.over": "Exchange amount",
      "ap.arex": "AREX all-stop", "ap.express": "AREX express",
      "ap.lim": "Airport limousine", "ap.taxi": "Taxi (estimate)",
      "ap.note.arex": "Open seating · transit card",
      "ap.note.express": "Reserved seat · from Seoul Station only",
      "ap.note.lim": "No transfer · traffic dependent",
      "ap.note.taxi": "Tolls included · night surcharge extra",
      "ap.none": "Not available",
      "ap.min": "{n} min",
      "ap.best.sub": "{per} per person · {total} total",
      "ap.v.taxi": "For {n} travellers one taxi is cheapest at {per} per person, and easiest with luggage.",
      "ap.v.luggage": "With several bags the limousine is easier — no transfers — at {per} per person.",
      "ap.v.cheap": "{mode} is the cheapest. The express costs {diff} more and saves {mins} minutes.",
      "ap.v.cheap2": "{mode} is the cheapest option.",
      "ap.v.taxinote": "One taxi is about {total} ({per} per person) and faster.",
      "ap.tip": "First and last train times change; check the official timetable before you leave.",
      "bg.nofree": "No free allowance (0 kg)",
      "bg.ok": "No excess",
      "bg.ok.sub": "Within the free allowance — no extra fee.",
      "bg.sub.pre": "Pre-purchasing saves {diff}.",
      "bg.sub.air": "Paying at the airport saves {diff}.",
      "bg.sub.same": "Both options cost the same.",
      "bg.sub.ke": "Based on flat fees per weight band.",
      "bg.na": "Not applicable",
      "bg.kg": "{n} kg",
      "bg.unknown": "Rate unavailable",
      "bg.unknown.note": "The fee for this airline and route is not published in the sources we verified. Check the booking screen or the airline.",
      "bg.note": "Based on airline fare tables checked in December 2026. Fees vary by route, ticketing date and exchange rate.",
      "bg.warn.split": "A bag over 32 kg must be repacked separately.",
      "bg.warn.piece": "Includes extra-piece fees.",
      "bg.pieces": "{n} × {won}"
    }
  };

  function t(key, vars) {
    var table = LANG === 'en' ? DYN.en : DYN.ko;
    var s = table[key];
    if (s == null) s = DYN.ko[key] != null ? DYN.ko[key] : key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.split('{' + k + '}').join(String(vars[k]));
      });
    }
    return s;
  }

  /* 정적 HTML 언어 적용 */
  var koHTML = new Map();
  var origTitle = document.title;
  var descEl = document.querySelector('meta[name="description"]');
  var origDesc = descEl ? descEl.getAttribute('content') : '';
  var EN_DESC = 'Calculate currency exchange fees, Incheon Airport transfer costs and excess baggage charges before you fly. Free, no sign-up, based on published fare tables.';

  function applyLang(lang) {
    LANG = lang;
    document.documentElement.lang = lang === 'ko' ? 'ko' : 'en';
    $$('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (!koHTML.has(el)) koHTML.set(el, el.innerHTML);
      var v = lang === 'en' ? EN[k] : null;
      el.innerHTML = v != null ? v : koHTML.get(el);
    });
    $$('[data-lang-btn]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang-btn') === lang));
    });
    document.title = lang === 'en'
      ? 'Travel tools: currency, airport transfer and baggage calculator'
      : origTitle;
    if (descEl) descEl.setAttribute('content', lang === 'en' ? EN_DESC : origDesc);
    var url = new URL(location.href);
    if (lang === 'en') url.searchParams.set('lang', 'en'); else url.searchParams.delete('lang');
    history.replaceState(null, '', url.toString());
    renderCurrencyOptions();
    renderOriginOptions();
    renderTaxiZoneOptions();
    renderFx(true);
    runAirport();
    renderAirlineOptions();
    runBaggage();
  }

  $$('[data-lang-btn]').forEach(function (b) {
    b.addEventListener('click', function () { applyLang(b.getAttribute('data-lang-btn')); });
  });

  /* =========================================================
     1. 환율
     ========================================================= */
  var CURRENCIES = [
    { code: 'KRW', ko: '대한민국 원', en: 'Korean won', whereKo: '국내', whereEn: 'Korea' },
    { code: 'USD', ko: '미국 달러', en: 'US dollar', whereKo: '미국·괌·사이판', whereEn: 'USA, Guam, Saipan' },
    { code: 'JPY', ko: '일본 엔', en: 'Japanese yen', whereKo: '일본', whereEn: 'Japan' },
    { code: 'EUR', ko: '유로', en: 'Euro', whereKo: '유럽 20개국', whereEn: 'Eurozone' },
    { code: 'CNY', ko: '중국 위안', en: 'Chinese yuan', whereKo: '중국', whereEn: 'China' },
    { code: 'GBP', ko: '영국 파운드', en: 'Pound sterling', whereKo: '영국', whereEn: 'UK' },
    { code: 'AUD', ko: '호주 달러', en: 'Australian dollar', whereKo: '호주·뉴질랜드', whereEn: 'Australia' },
    { code: 'CAD', ko: '캐나다 달러', en: 'Canadian dollar', whereKo: '캐나다', whereEn: 'Canada' },
    { code: 'HKD', ko: '홍콩 달러', en: 'Hong Kong dollar', whereKo: '홍콩·마카오', whereEn: 'Hong Kong, Macau' },
    { code: 'SGD', ko: '싱가포르 달러', en: 'Singapore dollar', whereKo: '싱가포르', whereEn: 'Singapore' },
    { code: 'CHF', ko: '스위스 프랑', en: 'Swiss franc', whereKo: '스위스', whereEn: 'Switzerland' },
    { code: 'THB', ko: '태국 바트', en: 'Thai baht', whereKo: '태국', whereEn: 'Thailand' },
    { code: 'TWD', ko: '대만 달러', en: 'New Taiwan dollar', whereKo: '대만', whereEn: 'Taiwan' },
    { code: 'NZD', ko: '뉴질랜드 달러', en: 'NZ dollar', whereKo: '뉴질랜드', whereEn: 'New Zealand' },
    { code: 'VND', ko: '베트남 동', en: 'Vietnamese dong', whereKo: '베트남', whereEn: 'Vietnam' },
    { code: 'PHP', ko: '필리핀 페소', en: 'Philippine peso', whereKo: '필리핀', whereEn: 'Philippines' },
    { code: 'MYR', ko: '말레이시아 링깃', en: 'Malaysian ringgit', whereKo: '말레이시아', whereEn: 'Malaysia' },
    { code: 'IDR', ko: '인도네시아 루피아', en: 'Indonesian rupiah', whereKo: '인도네시아', whereEn: 'Indonesia' }
  ];
  var CUR = {};
  CURRENCIES.forEach(function (c) { CUR[c.code] = c; });

  var fxRates = null;
  var fxFrom = $('select#fx-from');
  var fxTo = $('select#fx-to');
  var fxAmount = $('#fx-amount');
  var fxSpread = $('#fx-spread');

  function curLabel(c) {
    return (LANG === 'en' ? c.en : c.ko) + ' (' + c.code + ')';
  }

  function renderCurrencyOptions() {
    if (!fxFrom || !fxTo) return;
    var from = fxFrom.value || 'KRW';
    var to = fxTo.value || 'USD';
    [[fxFrom, 'KRW', 'USD'], [fxTo, 'USD', 'JPY']].forEach(function (pair, i) {
      var sel = pair[0], want = i === 0 ? from : to;
      sel.innerHTML = '';
      CURRENCIES.forEach(function (c) {
        var o = document.createElement('option');
        o.value = c.code;
        o.textContent = curLabel(c);
        sel.appendChild(o);
      });
      sel.value = want;
    });
  }

  function mode() {
    var r = document.querySelector('input[name="fx-mode"]:checked');
    return r ? r.value : 'mid';
  }

  function effKrwPer(rates, code, m, spreadPct) {
    var base = rates[code];
    if (!base || code === 'KRW' || m === 'mid') return base;
    var k = spreadPct / 100;
    return m === 'buy' ? base * (1 + k) : base * (1 - k);
  }

  function fmtCur(n, code) {
    if (!isFinite(n)) return '—';
    var digits = (code === 'KRW' || code === 'JPY' || code === 'VND' || code === 'IDR') ? 0 : 2;
    return WT.num(n, digits) + ' ' + code;
  }

  function renderFxTable() {
    var body = $('#fx-table-body');
    if (!body || !fxRates) return;
    var list = ['USD', 'JPY', 'EUR', 'CNY', 'GBP', 'AUD', 'CAD', 'HKD', 'SGD', 'THB', 'VND', 'TWD'];
    body.innerHTML = '';
    list.forEach(function (code) {
      var c = CUR[code];
      var per = fxRates.krwPer[code];
      var tr = document.createElement('tr');
      tr.innerHTML = '<td>' + (LANG === 'en' ? c.en : c.ko) + ' (' + code + ')</td>' +
        '<td class="num">' + WT.num(per, code === 'JPY' ? 2 : (per < 1 ? 4 : 2)) + '원</td>' +
        '<td class="num">' + WT.num(per * 100, per * 100 < 100 ? 2 : 0) + '원</td>' +
        '<td>' + (LANG === 'en' ? c.whereEn : c.whereKo) + '</td>';
      body.appendChild(tr);
    });
  }

  function renderFx(silent) {
    if (!fxFrom || !fxTo) return;
    var from = fxFrom.value, to = fxTo.value;
    var amount = parseFloat(fxAmount.value);
    var m = mode();
    var spread = parseFloat(fxSpread.value) || 0;
    fxSpread.disabled = m === 'mid';

    var out = $('#fx-out'), sub = $('#fx-out-sub'), rateEl = $('#fx-rate'),
        invEl = $('#fx-inverse'), basisEl = $('#fx-basis'), costEl = $('#fx-cost');

    if (!fxRates) {
      if (!silent) {
        out.textContent = t('fx.loading');
        sub.textContent = '';
      }
      return;
    }
    if (!isFinite(amount) || amount <= 0) {
      out.textContent = t('fx.empty');
      sub.textContent = '';
      rateEl.textContent = '—'; invEl.textContent = '—'; costEl.textContent = '—';
      basisEl.textContent = t('fx.basis', {
      src: t(fxRates.sourceKey === 'live' ? 'fx.src.live' : 'fx.src.fallback'),
      date: fxRates.date
    });
      return;
    }

    var rFrom = effKrwPer(fxRates.krwPer, from, m, spread);
    var rTo = effKrwPer(fxRates.krwPer, to, m, spread);
    var rate = rFrom / rTo;
    var converted = amount * rate;

    out.textContent = fmtCur(converted, to);
    sub.textContent = t('fx.sub', {
      amt: WT.num(amount, from === 'KRW' ? 0 : 2) + ' ' + from,
      from: from,
      mode: t(m === 'mid' ? 'fx.mid' : m === 'buy' ? 'fx.buy' : 'fx.sell')
    });
    /* 기준 통화가 KRW면 '1 USD = 1,319원'처럼 읽기 쉬운 방향을 먼저 보여준다 */
    if (from === 'KRW') {
      rateEl.textContent = t('fx.rateLine', { from: to, to: 'KRW', x: WT.num(rTo, 0) });
      invEl.textContent = t('fx.thousand', { x: fmtCur(1000 * rate, to) });
    } else if (to === 'KRW') {
      rateEl.textContent = t('fx.rateLine', { from: from, to: 'KRW', x: WT.num(rFrom, 0) });
      invEl.textContent = t('fx.thousandInverse', { x: fmtCur(1000 / rFrom, from) });
    } else {
      rateEl.textContent = t('fx.rateLine', { from: from, to: to, x: WT.num(rate, rate < 10 ? 4 : 2) });
      invEl.textContent = t('fx.rateLine', { from: to, to: from, x: WT.num(1 / rate, 1 / rate < 10 ? 4 : 2) });
    }

    /* 스프레드 비용: 중간환율 대비 원화 차액 */
    var midRate = fxRates.krwPer[from] / fxRates.krwPer[to];
    var costKRW = Math.abs(midRate - rate) * amount * fxRates.krwPer[to];
    costEl.textContent = m === 'mid' || spread === 0
      ? t('fx.costNone')
      : t('fx.costLine', { won: WT.num(costKRW, 0) + '원', pct: WT.num(spread, 2) });

    basisEl.textContent = t('fx.basis', {
      src: t(fxRates.sourceKey === 'live' ? 'fx.src.live' : 'fx.src.fallback'),
      date: fxRates.date
    });
    renderFxTable();
  }

  if (fxFrom) {
    renderCurrencyOptions();
    fxFrom.value = 'KRW';
    fxTo.value = 'USD';
    fxFrom.addEventListener('change', function () { renderFx(); });
    fxTo.addEventListener('change', function () { renderFx(); });
    fxAmount.addEventListener('input', function () { renderFx(); });
    fxSpread.addEventListener('input', function () { renderFx(); });
    $$('input[name="fx-mode"]').forEach(function (r) { r.addEventListener('change', function () { renderFx(); }); });
    $('#fx-swap').addEventListener('click', function () {
      var a = fxFrom.value, b = fxTo.value;
      fxFrom.value = b; fxTo.value = a; renderFx();
    });
    $('#fx-form').addEventListener('submit', function (e) { e.preventDefault(); renderFx(); });

    WT.getRates().then(function (r) {
      fxRates = r;
      renderFx();
    });
  }

  /* =========================================================
     2. 공항 이동
     ========================================================= */
  var ORIGINS = [
    { id: 'seoul', ko: '서울역', en: 'Seoul Station', t1: 4750, t2: 5350, m1: 59, m2: 66, express: true },
    { id: 'gongdeok', ko: '공덕역', en: 'Gongdeok', t1: 4650, t2: 5250, m1: 61, m2: 68, express: false },
    { id: 'hongdae', ko: '홍대입구역', en: 'Hongik Univ.', t1: 4650, t2: 5250, m1: 64, m2: 71, express: false },
    { id: 'dmc', ko: '디지털미디어시티역', en: 'Digital Media City', t1: 4550, t2: 5150, m1: 67, m2: 74, express: false },
    { id: 'magong', ko: '마곡나루역', en: 'Magongnaru', t1: 4350, t2: 4950, m1: 70, m2: 77, express: false },
    { id: 'gimpo', ko: '김포공항역', en: 'Gimpo Airport', t1: 4350, t2: 4950, m1: 44, m2: 51, express: false },
    { id: 'geomam', ko: '검암역', en: 'Geomam', t1: 3200, t2: 3800, m1: 36, m2: 43, express: false }
  ];

  var TAXI_ZONES = [
    { id: 'downtown', ko: '서울역·시청·명동', en: 'Seoul Stn · City Hall · Myeongdong', low: 65000, high: 75000, min: 50 },
    { id: 'hongdae', ko: '홍대·마포·여의도', en: 'Hongdae · Mapo · Yeouido', low: 60000, high: 70000, min: 45 },
    { id: 'gangnam', ko: '강남·서초·잠실', en: 'Gangnam · Seocho · Jamsil', low: 75000, high: 88000, min: 65 },
    { id: 'gimpo', ko: '김포공항·부천', en: 'Gimpo Airport · Bucheon', low: 42000, high: 52000, min: 35 }
  ];

  var apOrigin = $('#ap-origin'), apTerminal = $('#ap-terminal'), apPeople = $('#ap-people'),
      apLuggage = $('#ap-luggage'), apZone = $('#ap-taxi-zone');

  function renderOriginOptions() {
    if (!apOrigin) return;
    var cur = apOrigin.value || 'seoul';
    apOrigin.innerHTML = '';
    ORIGINS.forEach(function (o) {
      var opt = document.createElement('option');
      opt.value = o.id;
      opt.textContent = LANG === 'en' ? o.en : o.ko;
      apOrigin.appendChild(opt);
    });
    apOrigin.value = cur;
  }

  function renderTaxiZoneOptions() {
    if (!apZone) return;
    var cur = apZone.value || 'downtown';
    apZone.innerHTML = '';
    TAXI_ZONES.forEach(function (z) {
      var opt = document.createElement('option');
      opt.value = z.id;
      opt.textContent = LANG === 'en' ? z.en : z.ko;
      apZone.appendChild(opt);
    });
    apZone.value = cur;
  }

  function findOrigin(id) {
    for (var i = 0; i < ORIGINS.length; i++) if (ORIGINS[i].id === id) return ORIGINS[i];
    return ORIGINS[0];
  }
  function findZone(id) {
    for (var i = 0; i < TAXI_ZONES.length; i++) if (TAXI_ZONES[i].id === id) return TAXI_ZONES[i];
    return TAXI_ZONES[0];
  }

  function runAirport() {
    if (!apOrigin) return;
    var o = findOrigin(apOrigin.value);
    var term = apTerminal.value === 't2' ? 't2' : 't1';
    var people = WT.clamp(parseInt(apPeople.value, 10) || 1, 1, 8);
    var luggage = parseInt(apLuggage.value, 10) || 0;
    var zone = findZone(apZone.value);

    var arexFare = term === 't2' ? o.t2 : o.t1;
    var arexMin = term === 't2' ? o.m2 : o.m1;
    var expressFare = 13000;
    var expressMin = term === 't2' ? 51 : 43;
    var limFare = 17000;
    var limMin = '60~80';
    var taxiCars = Math.ceil(people / 4);
    var taxiTotal = Math.round((zone.low + zone.high) / 2) * taxiCars;

    var rows = [
      { id: 'arex', label: t('ap.arex'), per: arexFare, total: arexFare * people, min: arexMin, note: t('ap.note.arex') },
      {
        id: 'express', label: t('ap.express'), per: o.express ? expressFare : null,
        total: o.express ? expressFare * people : null, min: o.express ? (term === 't2' ? 51 : 43) : null,
        note: o.express ? t('ap.note.express') : t('ap.none')
      },
      { id: 'lim', label: t('ap.lim'), per: limFare, total: limFare * people, min: limMin, note: t('ap.note.lim') },
      { id: 'taxi', label: t('ap.taxi'), per: Math.round(taxiTotal / people), total: taxiTotal, min: zone.min, note: t('ap.note.taxi') }
    ];

    var available = rows.filter(function (r) { return r.total != null; });
    var cheapest = available.slice().sort(function (a, b) { return a.total - b.total; })[0];

    var tbody = $('#ap-table tbody');
    tbody.innerHTML = '';
    rows.forEach(function (r) {
      var tr = document.createElement('tr');
      if (r.total != null && cheapest && r.id === cheapest.id) tr.className = 'is-best';
      tr.innerHTML = '<td>' + r.label + '</td>' +
        '<td class="num">' + (r.min ? (typeof r.min === 'number' ? t('ap.min', { n: r.min }) : r.min + (LANG === 'en' ? ' min' : '분')) : '—') + '</td>' +
        '<td class="num">' + (r.per != null ? WT.won(r.per) : '—') + '</td>' +
        '<td class="num">' + (r.total != null ? WT.won(r.total) : '—') + '</td>' +
        '<td>' + r.note + '</td>';
      tbody.appendChild(tr);
    });

    $('#ap-best').textContent = cheapest ? cheapest.label : '—';
    $('#ap-best-sub').textContent = cheapest ? t('ap.best.sub', {
      per: WT.won(cheapest.per), total: WT.won(cheapest.total)
    }) : '';
    $('#ap-per').textContent = cheapest ? WT.won(cheapest.per) : '—';
    $('#ap-time').textContent = cheapest && cheapest.min
      ? (typeof cheapest.min === 'number' ? t('ap.min', { n: cheapest.min }) : cheapest.min + (LANG === 'en' ? ' min' : '분'))
      : '—';
    $('#ap-note').textContent = o.ko === '서울역'
      ? (LANG === 'en' ? 'Express runs from Seoul Station only' : '직통열차는 서울역에서만')
      : (LANG === 'en' ? 'To central Seoul, transfer at Seoul Station' : '서울역에서 한 번 환승');

    /* verdict — 가장 저렴한 수단 + 상황별 한 줄 */
    var v = $('#ap-verdict');
    v.className = 'verdict';
    var taxi = rows[3];
    var taxiNote = people <= 4 ? t('ap.v.taxinote', { total: WT.won(taxiTotal), per: WT.won(taxi.per) }) : '';
    var body;
    if (cheapest && cheapest.id === 'taxi') {
      v.innerHTML = '<div>🚕</div><div>' + t('ap.v.taxi', { n: people, per: WT.won(taxi.per) }) + '</div>';
      return;
    }
    if (luggage >= 2) {
      body = t('ap.v.luggage', { per: WT.won(limFare) });
    } else if (o.express) {
      body = t('ap.v.cheap', {
        mode: t('ap.arex'), diff: WT.won(expressFare - arexFare), mins: arexMin - expressMin
      });
    } else {
      body = t('ap.v.cheap2', { mode: t('ap.arex') });
    }
    v.innerHTML = '<div>' + (luggage >= 2 ? '🧳' : '💡') + '</div><div>' + body +
      (taxiNote ? ' ' + taxiNote : '') + '</div>';
  }

  if (apOrigin) {
    renderOriginOptions();
    renderTaxiZoneOptions();
    ['change', 'input'].forEach(function (ev) {
      [apOrigin, apTerminal, apPeople, apLuggage, apZone].forEach(function (el) {
        el.addEventListener(ev, runAirport);
      });
    });
    $('#ap-form').addEventListener('submit', function (e) { e.preventDefault(); runAirport(); });
  }

  /* =========================================================
     3. 초과 수하물
     ========================================================= */
  var AIRLINES = {
    ke: {
      ko: '대한항공', en: 'Korean Air', type: 'fsc',
      fares: [{ id: 'eco', ko: '일반석 (1개 23kg)', en: 'Economy (1 pc, 23 kg)', freeKg: 23, pieces: 1 }],
      regions: {
        jp: { ko: '일본·중국·홍콩·대만·몽골', en: 'Japan, China, HK, Taiwan, Mongolia', weight: [50000, 100000], piece: [70000, 100000] },
        asia: { ko: '동남아·괌·사이판', en: 'Southeast Asia, Guam, Saipan', weight: [75000, 150000], piece: [100000, 150000] },
        long: { ko: '미주·유럽·대양주', en: 'Americas, Europe, Oceania', weight: [100000, 200000], piece: [130000, 200000] }
      }
    },
    jeju: {
      ko: '제주항공', en: 'Jeju Air', type: 'lcc',
      fares: [
        { id: 'basic', ko: '베이직 (무료 0kg)', en: 'Basic (0 kg free)', freeKg: 0, first15Pre: 40000, per5Pre: 40000, first15Air: 75000, perKgAir: 15000 },
        { id: 'standard', ko: '스탠다드 (무료 15kg)', en: 'Standard (15 kg free)', freeKg: 15, per5Pre: 40000, perKgAir: 15000 }
      ],
      regions: {
        jp: { ko: '일본·중국 단거리', en: 'Japan, short-haul China' },
        asia: { ko: '동남아·중국 장거리', en: 'Southeast Asia, long-haul China' },
        long: { ko: '미주·유럽·대양주', en: 'Americas, Europe, Oceania' }
      }
    },
    tw: {
      ko: '트리니티항공(티웨이)', en: 'Trinity Airways (T’way)', type: 'lcc',
      fares: [
        { id: 'event', ko: '이벤트 (무료 0kg)', en: 'Event (0 kg free)', freeKg: 0, first15Pre: 40000, per5Pre: 40000, first15Air: 60000, perKgAir: 15000 },
        { id: 'smart', ko: '스마트 (무료 15kg)', en: 'Smart (15 kg free)', freeKg: 15, per5Pre: 40000, perKgAir: 15000 },
        { id: 'normal', ko: '일반 (무료 20kg)', en: 'Normal (20 kg free)', freeKg: 20, per5Pre: 40000, perKgAir: 15000 }
      ],
      regions: {
        jp: { ko: '일본·중국 단거리', en: 'Japan, short-haul China' },
        asia: { ko: '동남아·중국 장거리', en: 'Southeast Asia, long-haul China' },
        long: { ko: '미주·유럽·대양주', en: 'Americas, Europe, Oceania' }
      }
    }
  };

  var bgAirline = $('#bg-airline'), bgRegion = $('#bg-region'), bgFare = $('#bg-fare'),
      bgBags = $('#bg-bags'), bgWeight = $('#bg-weight');

  function fillSelect(sel, items, want) {
    sel.innerHTML = '';
    items.forEach(function (it) {
      var o = document.createElement('option');
      o.value = it.value;
      o.textContent = it.label;
      sel.appendChild(o);
    });
    if (want) sel.value = want;
  }

  function renderAirlineOptions() {
    if (!bgAirline) return;
    var curAir = bgAirline.value || 'ke';
    var curRegion = bgRegion.value || 'jp';
    var curFare = bgFare.value || '';

    fillSelect(bgAirline, Object.keys(AIRLINES).map(function (k) {
      return { value: k, label: LANG === 'en' ? AIRLINES[k].en : AIRLINES[k].ko };
    }), curAir);

    var a = AIRLINES[bgAirline.value];
    fillSelect(bgRegion, Object.keys(a.regions).map(function (k) {
      return { value: k, label: LANG === 'en' ? a.regions[k].en : a.regions[k].ko };
    }), curRegion);

    fillSelect(bgFare, a.fares.map(function (f) {
      return { value: f.id, label: LANG === 'en' ? f.en : f.ko };
    }), curFare);
    if (!bgFare.value) bgFare.value = a.fares[0].id;
    runBaggage();
  }

  function fareOf(a, id) {
    for (var i = 0; i < a.fares.length; i++) if (a.fares[i].id === id) return a.fares[i];
    return a.fares[0];
  }

  function runBaggage() {
    if (!bgAirline) return;
    var a = AIRLINES[bgAirline.value];
    var region = bgRegion.value;
    var fare = fareOf(a, bgFare.value);
    var bags = WT.clamp(parseInt(bgBags.value, 10) || 1, 1, 4);
    var weight = parseFloat(bgWeight.value) || 0;

    var out = $('#bg-out'), sub = $('#bg-out-sub'), freeEl = $('#bg-free'),
        overEl = $('#bg-over'), preEl = $('#bg-pre'), airEl = $('#bg-air'), noteEl = $('#bg-note');

    freeEl.textContent = fare.freeKg > 0 ? t('bg.kg', { n: fare.freeKg }) : t('bg.nofree');

    if (!weight || weight <= 0) {
      out.textContent = '—'; sub.textContent = '';
      overEl.textContent = '—'; preEl.textContent = '—'; airEl.textContent = '—';
      noteEl.textContent = t('bg.note');
      return;
    }

    var excess = Math.max(0, weight - fare.freeKg);
    overEl.textContent = excess > 0 ? t('bg.kg', { n: WT.num(excess, 1) }) : '0 kg';

    if (excess === 0) {
      out.textContent = WT.won(0);
      sub.textContent = t('bg.ok.sub');
      preEl.textContent = '0원'; airEl.textContent = '0원';
      noteEl.textContent = t('bg.note');
      return;
    }

    var preTotal = null, airTotal = null, noteExtra = '';

    if (a.type === 'fsc') {
      var r = a.regions[region];
      var band = null;
      if (weight > fare.freeKg && weight <= 32) band = r.weight[0];
      else if (weight > 32 && weight <= 45) band = r.weight[1];
      if (band == null) {
        out.textContent = t('bg.unknown');
        sub.textContent = t('bg.warn.split');
        preEl.textContent = t('bg.na'); airEl.textContent = t('bg.na');
        noteEl.textContent = t('bg.note');
        return;
      }
      var weightFee = band * bags;
      var pieceFee = 0;
      if (bags > fare.pieces) {
        for (var i = fare.pieces + 1; i <= bags; i++) {
          pieceFee += i === 2 ? r.piece[0] : r.piece[1];
        }
      }
      airTotal = weightFee + pieceFee;
      if (pieceFee > 0) noteExtra = t('bg.warn.piece');
      out.textContent = WT.won(airTotal);
      sub.textContent = t('bg.sub.ke');
      preEl.textContent = t('bg.na');
      airEl.textContent = WT.won(airTotal);
    } else {
      /* LCC: 일본·중국 단거리 요금만 공개값으로 확인됨 */
      if (region !== 'jp' || !fare.per5Pre) {
        out.textContent = t('bg.unknown');
        sub.textContent = '';
        preEl.textContent = '—'; airEl.textContent = '—';
        noteEl.textContent = t('bg.unknown.note');
        return;
      }
      if (fare.freeKg === 0) {
        preTotal = (fare.first15Pre + Math.ceil(Math.max(0, weight - 15) / 5) * fare.per5Pre) * bags;
        airTotal = (fare.first15Air + Math.max(0, weight - 15) * fare.perKgAir) * bags;
      } else {
        preTotal = Math.ceil(excess / 5) * fare.per5Pre * bags;
        airTotal = excess * fare.perKgAir * bags;
      }
      var cheapest = Math.min(preTotal, airTotal);
      out.textContent = WT.won(cheapest);
      var diff = WT.won(Math.abs(preTotal - airTotal));
      if (preTotal < airTotal) sub.textContent = t('bg.sub.pre', { diff: diff });
      else if (airTotal < preTotal) sub.textContent = t('bg.sub.air', { diff: diff });
      else sub.textContent = t('bg.sub.same');
      preEl.textContent = WT.won(preTotal);
      airEl.textContent = WT.won(airTotal);
      if (weight > 32) noteExtra = t('bg.warn.split');
    }

    noteEl.textContent = t('bg.note') + (noteExtra ? ' ' + noteExtra : '');
  }

  if (bgAirline) {
    renderAirlineOptions();
    bgAirline.addEventListener('change', function () {
      renderAirlineOptions();
      bgFare.value = AIRLINES[bgAirline.value].fares[0].id;
      runBaggage();
    });
    bgRegion.addEventListener('change', runBaggage);
    bgFare.addEventListener('change', runBaggage);
    bgBags.addEventListener('input', runBaggage);
    bgWeight.addEventListener('input', runBaggage);
    $('#bg-form').addEventListener('submit', function (e) { e.preventDefault(); runBaggage(); });
  }

  /* =========================================================
     4. 시작
     ========================================================= */
  if (LANG === 'en') applyLang('en');
  else {
    renderAirlineOptions();
    runBaggage();
    runAirport();
  }
})();
