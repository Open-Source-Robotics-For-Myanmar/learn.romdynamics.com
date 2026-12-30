
/* =========================================================
   ROM DYNAMICS — STATIC COURSE CATALOGUE
   ---------------------------------------------------------
   Static catalogue. No accounts, API calls, balances or
   payment data are stored.
========================================================= */

(() => {
  'use strict';

  /* =======================================================
     1. DOM UTILITIES
  ======================================================= */

  const $ = (selector, root = document) =>
    root.querySelector(selector);

  const $$ = (selector, root = document) =>
    [...root.querySelectorAll(selector)];

  const escape = value =>
    String(value ?? '').replace(
      /[&<>"']/g,
      ch => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[ch]
    );


  /* =======================================================
     2. GLOBAL FORMATTERS
  ======================================================= */

  const format = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 4,
  });

  const money = value => `MMK ${format.format(value)}`;


  /* =======================================================
     3. APPLICATION STATE
  ======================================================= */

  let data;
  let query = '';
  let category = 'All';
  let promoTimer;

  const selectedFees = new Map();


  /* =======================================================
     4. ICON DEFINITIONS
  ======================================================= */

  const paths = {
    dashboard:
      '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',

    courses:
      '<path d="M12 6C8 3 4 4 2 5v15c3-2 7-2 10 0 3-2 7-2 10 0V5c-3-2-7-2-10 1Zm0 0v14"/>',

    wallet:
      '<path d="M20 7V4H5a3 3 0 0 0 0 6h16v11H5a3 3 0 0 1-3-3V7m19 6h-6v5h6"/><path d="M17 15.5h.1"/>',

    support:
      '<path d="M4 13v-2a8 8 0 0 1 16 0v7c0 3-4 3-7 3M4 11H2v7h4v-7Zm16 0h2v7h-4v-7Z"/>',

    menu:
      '<path d="M3 6h18M3 12h18M3 18h18"/>',

    close:
      '<path d="m6 6 12 12M6 18 18 6"/>',

    arrow:
      '<path d="M4 12h16m-6-6 6 6-6 6"/>',

    back:
      '<path d="M20 12H4m6-6-6 6 6 6"/>',

    search:
      '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',

    clock:
      '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',

    layers:
      '<path d="m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',

    coin:
      '<circle cx="12" cy="12" r="9"/><path d="M15 8h-5v8m0-8h3a3 3 0 0 1 0 6h-3"/>',

    telegram:
      '<path d="m21 3-4 18-6-5-4 3 1-6L2 10Zm-13 10L21 3 11 16"/>',

    facebook:
      '<path d="M14 22V13h3l1-4h-4V7c0-2 1-2 4-2V1h-3c-4 0-6 2-6 6v2H6v4h3v9"/>',

    external:
      '<path d="M14 3h7v7m0-7L10 14M10 3H3v18h18v-7"/>',

    check:
      '<path d="m5 12 4 4L19 6"/>',

    code:
      '<path d="m8 5-6 7 6 7m8-14 6 7-6 7M14 3l-4 18"/>',

    chip:
      '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 1v5m6-5v5M9 18v5m6-5v5M1 9h5m-5 6h5m12-6h5m-5 6h5"/>',

    hub:
      '<circle cx="12" cy="12" r="4"/><circle cx="4" cy="4" r="2"/><circle cx="20" cy="4" r="2"/><circle cx="4" cy="20" r="2"/><circle cx="20" cy="20" r="2"/><path d="m6 6 3 3m6 6 3 3M6 18l3-3m6-6 3-3"/>',

    chart:
      '<path d="M3 3v18h18M5 16l5-7 4 4 7-9"/>',

    robot:
      '<rect x="4" y="7" width="16" height="13" rx="3"/><path d="M12 7V3m-9 8H1m22 0h-2M8 16h8"/><circle cx="8" cy="11" r="1"/><circle cx="16" cy="11" r="1"/>',
  };

  const icon = name => `
    <svg
      class="icon"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.7"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      ${paths[name] || paths.courses}
    </svg>
  `;


  /* =======================================================
     5. DATA & DISPLAY HELPERS
  ======================================================= */

  const closed = course =>
    [
      'coming_soon',
      'not_opening',
      'temporarily_closed',
    ].includes(course.availability);

  const status = course => ({
    coming_soon: 'Coming soon',
    not_opening: 'Not currently offered',
    temporarily_closed: 'Temporarily closed',
    contact_to_confirm: 'Contact to confirm',
  }[course.availability] || 'Open');

  const basis = fee =>
    ['month', 'module'].includes(fee.basis)
      ? ` / ${escape(fee.basis)}`
      : ' / course';

  const coinText = amount =>
    `${format.format(amount / data.coin.mmkPerCoin)} ${escape(data.coin.name)}`;

  const rateText = () =>
    `1 ${escape(data.coin.symbol)} Point = ${format.format(data.coin.mmkPerCoin)} MMK`;

  const brand = () => `
    <img
      src="assets/mark.svg"
      width="40"
      height="40"
      alt=""
    >
    <span>
      <strong>${escape(data.brand.name)}</strong>
      <small>${escape(data.brand.tagline)}</small>
    </span>
  `;


  /* =======================================================
     6. URL & EXTERNAL LINK HELPERS
  ======================================================= */

  function safeUrl(raw, hosts) {
    try {
      const url = new URL(raw);

      return (
        url.protocol === 'https:' &&
        !url.username &&
        !url.password &&
        (!hosts || hosts.includes(url.hostname))
      )
        ? url.href
        : '';

    } catch {
      return '';
    }
  }

  function externalLink(url, label, symbol, primary = false) {
    const href = safeUrl(url);

    return href
      ? `
        <a
          class="button ${primary ? 'primary' : 'secondary'}"
          href="${escape(href)}"
          target="_blank"
          rel="noopener noreferrer"
        >
          ${icon(symbol)}
          ${escape(label)}
          ${icon('external')}
        </a>
      `
      : `
        <span
          class="button unavailable"
          aria-disabled="true"
        >
          ${icon(symbol)}
          ${escape(label)} · link coming soon
        </span>
      `;
  }

  function contacts() {
    const telegram = safeUrl(data.contacts.telegram);

    return `
      <div class="contact-options">
        <div class="actions">
          ${externalLink(
            data.contacts.telegram,
            'Telegram',
            'telegram',
            true
          )}

          ${externalLink(
            data.contacts.facebook,
            'Facebook Page',
            'facebook'
          )}
        </div>

        <a
          class="telegram-qr"
          href="${escape(telegram)}"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img
            src="assets/ROMRoboticsTelegramQR.jpeg"
            alt="Telegram QR code for @romrobotics_tele"
          >

          <span>
            <strong>@romrobotics_tele</strong>
            <small>Scan to open Telegram</small>
          </span>
        </a>
      </div>
    `;
  }


  /* =======================================================
     7. COURSE ARTWORK
  ======================================================= */

  function palette(cat) {
    if (cat === 'Artificial Intelligence') {
      return ['purple', 'hub'];
    }

    if (['Embedded Systems', 'Electronics'].includes(cat)) {
      return ['teal', 'chip'];
    }

    if (['Linux', 'Programming', 'Software Engineering'].includes(cat)) {
      return ['steel', 'code'];
    }

    if (['Mathematics', 'Signal Processing'].includes(cat)) {
      return ['orange', 'chart'];
    }

    return ['blue', 'robot'];
  }

  // Recreates the Flutter CourseArt:
  // circuit traces, engineering joints and layered chips.

  function artwork(cat = '', slug = '', hero = false) {
    const [color, symbol] = palette(cat);

    const arm =
      hero ||
      (
        symbol === 'robot' &&
        !/developer|mobile|second-year/.test(slug)
      );

    const joint = (x, y, r) => `
      <circle
        cx="${x + 7}"
        cy="${y + 4}"
        r="${r}"
        class="art-dark"
      />

      <circle
        cx="${x}"
        cy="${y}"
        r="${r}"
        class="art-solid"
      />

      <circle
        cx="${x}"
        cy="${y}"
        r="${r * 0.77}"
        class="art-ring"
      />

      <circle
        cx="${x}"
        cy="${y}"
        r="${r * 0.53}"
        class="art-light"
      />

      <circle
        cx="${x}"
        cy="${y}"
        r="${r * 0.3}"
        class="art-dark"
      />
    `;

    const link = (x, y, ex, ey, w) => `
      <g
        transform="
          translate(${x} ${y})
          rotate(${Math.atan2(ey - y, ex - x) * 180 / Math.PI})
        "
      >
        <rect
          x="0"
          y="${-w / 2 + 5}"
          width="${Math.hypot(ex - x, ey - y)}"
          height="${w}"
          rx="14"
          class="art-dark"
        />

        <rect
          x="0"
          y="${-w / 2}"
          width="${Math.hypot(ex - x, ey - y)}"
          height="${w}"
          rx="14"
          class="art-light art-edge"
        />
      </g>
    `;

    const id = `
      art-${hero ? 'hero' : escape(slug)}-${escape(cat.replace(/\s/g, ''))}
    `.trim();

    let drawing = arm
      ? `
        <g transform="translate(265 150)">

          <g class="art-trace">
            <ellipse cx="42" cy="98" rx="150" ry="43.5"/>
            <ellipse cx="42" cy="98" rx="122" ry="35.4"/>
          </g>

          <ellipse
            cx="42"
            cy="98"
            rx="93"
            ry="24"
            class="art-tint"
          />

          <path
            d="M-34 84v14c0 26 152 26 152 0V84"
            class="art-dark"
          />

          <ellipse
            cx="42"
            cy="84"
            rx="76"
            ry="18"
            class="art-solid"
          />

          <rect
            x="0"
            y="45"
            width="85"
            height="28"
            class="art-solid"
          />

          <ellipse
            cx="42"
            cy="72"
            rx="65"
            ry="15"
            fill="white"
          />

          ${link(42, 40, 92, -66, 63)}
          ${link(92, -66, -59, -96, 47)}
          ${link(-59, -96, -102, -51, 27)}

          ${joint(42, 40, 37)}
          ${joint(92, -66, 40)}
          ${joint(-59, -96, 26)}
          ${joint(-102, -51, 17)}

          <path
            d="M-102-36v20m0-6-34 13v25l7 7m27-45 34 13v25l-7 7"
            class="art-grip"
          />

          <path
            d="m-126 10 24-12 24 12-24 13Z"
            fill="#ffd166"
          />

          <path
            d="m-126 10 24 13v22l-24-13Z"
            fill="#dca43d"
          />

          <path
            d="m-102 23 24-13v22l-24 13Z"
            fill="#f3be52"
          />

        </g>
      `
      : `
        <g transform="translate(265 158)">

          <path
            d="m0-26 147 72L0 118l-147-72Z"
            class="art-tint"
          />

          <path
            d="m0-54 147 72L0 90l-147-72Z"
            class="art-solid"
          />

          <path
            d="m0-82 147 72L0 62l-147-72Z"
            class="art-light art-edge"
          />

          <circle
            cy="-30"
            r="75"
            class="art-dark"
          />

          <circle
            cy="-38"
            r="75"
            fill="white"
          />

          <circle
            cy="-38"
            r="65"
            class="art-ring"
          />

          <svg
            x="-42"
            y="-80"
            width="84"
            height="84"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.4"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            ${paths[symbol]}
          </svg>

        </g>
      `;

    if (hero) {
      drawing += [
        ['code', 65, 60],
        ['chip', 437, 60],
        ['hub', 445, 210],
      ]
        .map(([name, x, y]) => `
          <g transform="translate(${x} ${y})">

            <rect
              x="-29"
              y="-29"
              width="58"
              height="58"
              rx="16"
              fill="white"
              class="art-edge"
            />

            <svg
              x="-17"
              y="-17"
              width="34"
              height="34"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              ${paths[name]}
            </svg>

          </g>
        `)
        .join('');
    }

    return `
      <svg
        class="course-art ${color} ${hero ? 'hero-art' : ''}"
        viewBox="0 0 530 300"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id="${id}"
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <circle
              cx="10"
              cy="10"
              r="1.2"
              fill="currentColor"
              opacity=".19"
            />
          </pattern>
        </defs>

        <rect
          width="530"
          height="300"
          fill="url(#${id})"
        />

        <g class="art-trace">
          <path d="M315 150h93l46-46h58M315 162h87l46-46h52M315 174h81l46-46h46M215 150h-93l-46 46H18M215 138h-87l-46 46H30M215 126h-81l-46 46H42"/>
        </g>

        ${drawing}
      </svg>
    `;
  }


  /* =======================================================
     8. APPLICATION SHELL & NAVIGATION
  ======================================================= */

  function buildShell() {
    $('#app').innerHTML = `
      <aside
        class="sidebar"
        id="sidebar"
        aria-label="Main navigation"
      >
        <a class="brand" href="#dashboard">
          ${brand()}
        </a>

        <button
          class="sidebar-toggle icon-button"
          aria-label="Collapse sidebar"
          aria-expanded="true"
        >
          ${icon('back')}
        </button>

        <p class="nav-label">LEARNING SPACE</p>

        <nav>
          ${[
            ['courses', 'Courses', 'courses'],
            ['wallet', 'My Wallet', 'wallet'],
            ['enrollment', 'Enrollment', 'check'],
            ['support', 'Support', 'support'],
          ]
            .map(([id, label, symbol]) => `
              <a
                class="nav-item"
                href="#${id}"
                title="${label}"
                aria-label="${label}"
              >
                ${icon(symbol)}

                <span class="nav-label-full">
                  ${label}
                </span>

                <span
                  class="nav-label-short"
                  aria-hidden="true"
                >
                  ${{ wallet: 'Wallet', enrollment: 'Enroll' }[id] || label}
                </span>
              </a>
            `)
            .join('')}
        </nav>

        <div class="sidebar-note">
          <span class="note-icon">
            ${icon('robot')}
          </span>

          <strong>Build your next chapter.</strong>

          <p>
            Practical skills.<br>
            Real-world projects.
          </p>

          <a href="#courses">
            Explore courses ${icon('arrow')}
          </a>
        </div>

        <p class="sidebar-foot">
          ROBOTICS · AI · EMBEDDED
        </p>
      </aside>

      <button
        class="menu-scrim"
        aria-label="Close menu"
        tabindex="-1"
        hidden
      ></button>

      <div class="workspace">
        <header class="topbar">

          <button
            class="menu-toggle icon-button"
            aria-label="Open menu"
            aria-controls="sidebar"
            aria-expanded="false"
          >
            ${icon('menu')}
          </button>

          <a class="brand mobile-brand" href="#dashboard">
            ${brand()}
          </a>

          <span class="topbar-label">
            Your next skill starts here.
          </span>

          <a class="button secondary small" href="#support">
            ${icon('support')}
            <span>Contact us</span>
          </a>

        </header>

        <main id="main" tabindex="-1"></main>
      </div>
    `;

    $('.skip-link').addEventListener('click', event => {
      event.preventDefault();
      $('#main').focus();
    });

    const navItems = $$('.sidebar .nav-item')
      .map(item => item.outerHTML)
      .join('');

    $('.topbar').innerHTML = `
      <a
        class="brand top-brand"
        href="#dashboard"
        aria-label="ROM Dynamics home"
      >
        ${brand()}
      </a>

      <nav class="top-nav" aria-label="Main navigation">
        ${navItems}
      </nav>
    `;

    $('.sidebar').remove();
    $('.menu-scrim').remove();
  }

  function heading(eyebrow, title, subtitle) {
    return `
      <p class="eyebrow">${escape(eyebrow)}</p>
      <h2>${escape(title)}</h2>
      <p class="muted section-intro">${escape(subtitle)}</p>
    `;
  }


  /* =======================================================
     9. NEW YEAR PROMOTION COUNTDOWN
  ======================================================= */

  // testing 
  const PROMO_TEST_MODE = false; 

  const newYearPromotions = [
    {
      slug: 'embedded-engineering',
      originalPrice: 1500000,
      promoPrice: 700000,
    },
    {
      slug: 'ai-crash-course',
      originalPrice: 1000000,
      promoPrice: 500000,
    },
    {
      slug: 'full-stack-system-architect',
      originalPrice: 700000,
      promoPrice: 300000,
    },
    {
      slug: 'robotics-engineering',
      originalPrice: 3500000,
      promoPrice: 1000000,
    },
  ];

  function formatMMK(amount) {
    return `${amount.toLocaleString('en-US')} MMK`;
  }

  function renderPromoOffers() {
    const offers = $('#promo-offers');

    if (!offers) return;

    const courses = window.SITE_DATA?.courses ?? [];

    offers.innerHTML = newYearPromotions
      .map(promotion => {
        // Get the actual course from the main dataset
        const course = courses.find(
          item => item.slug === promotion.slug
        );

        console.log("Course found for promotion:", course);

        // Skip promotions whose course doesn't exist
        if (!course) {
          console.warn(
            `Promotion course not found: ${promotion.slug}`
          );
          return '';
        }

        const discount = Math.round(
          (1 - promotion.promoPrice / promotion.originalPrice) * 100
        );

        return `
          <article class="promo-course">

            <div class="promo-course-top">

              <span class="promo-course-category">
                ${escape(course.category || 'COURSE')}
              </span>

              <span class="promo-discount">
                ${discount}% OFF
              </span>

            </div>

            <h3>
              ${escape(course.title)}
            </h3>

            <div class="promo-pricing">

              <del>
                ${formatMMK(promotion.originalPrice)}
              </del>

              <strong>
                ${formatMMK(promotion.promoPrice)}
              </strong>

            </div>

            <a
              href="#course/${encodeURIComponent(course.slug)}"
              class="button promo-course-button"
            >
              Explore course ${icon('arrow')}
            </a>

          </article>
        `;
      })
      .join('');

    offers.hidden = false;
  }


  function startPromoCountdown() {
    clearInterval(promoTimer);

    const countdown = $('#promo-countdown');
    const promo = $('.new-year-promo');

    if (!countdown || !promo) return;

    const showPromotion = () => {
      const copy = promo.querySelector('.promo-copy');
      const countdownPanel = promo.querySelector('.promo-countdown');

      if (copy) {
        copy.querySelector('.promo-kicker').textContent =
          'NEW YEAR SPECIAL · LIMITED-TIME OFFER';

        copy.querySelector('h2').textContent =
          'Start the New Year with a New Skill.';

        copy.querySelector('p[lang="my"]').textContent =
          'နှစ်သစ်ကူး အထူးလျှော့စျေးဖြင့် သင်တန်းများကို ယခုအချိန်တွင် အပ်နှံနိုင်ပါပြီ။';

        promo.querySelector('#promo-status').textContent =
          'New Year Promotion is LIVE';
      }

      if (countdownPanel) {
        countdownPanel.hidden = true;
      }

      promo.classList.add('is-live');

      renderPromoOffers();
    };

    const now = Date.now();

    // testing 
    if (PROMO_TEST_MODE) {
      showPromotion();
      return;
    }

    const dateParts = Object.fromEntries(
      new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Yangon',
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
      })
        .formatToParts(now)
        .map(part => [
          part.type,
          Number(part.value),
        ])
    );

    let year = dateParts.year;

    let target = Date.UTC(year, 11, 31, 14, 0);

    let liveUntil = Date.UTC(year + 1, 0, 1, 14, 0);

    if (now >= liveUntil) {
      year++;

      target = Date.UTC(year, 11, 31, 14, 0);

      liveUntil = Date.UTC(year + 1, 0, 1, 14, 0);
    }

   

    const update = () => {
      const currentTime = Date.now();

      if (
        currentTime >= target &&
        currentTime < liveUntil
      ) {
        clearInterval(promoTimer);
        showPromotion();
        return;
      }

      if (currentTime >= liveUntil) {
        clearInterval(promoTimer);
        return;
      }

      const remaining = Math.max(
        0,
        target - currentTime
      );

      const units = [
        [Math.floor(remaining / 86400000), 'ရက်'],
        [Math.floor(remaining / 3600000) % 24, 'နာရီ'],
        [Math.floor(remaining / 60000) % 60, 'မိနစ်'],
        [Math.floor(remaining / 1000) % 60, 'စက္ကန့်'],
      ];

      countdown.innerHTML = units
        .map(([value, label]) => `
          <span class="countdown-unit">
            <strong>${String(value).padStart(2, '0')}</strong>
            <small lang="my">${label}</small>
          </span>
        `)
        .join('');
    };

    if (now >= target && now < liveUntil) {
      showPromotion();
      return;
    }

    update();

    promoTimer = setInterval(update, 1000);
  }


  /* =======================================================
     10. HOME & MAIN PAGE RENDERING
  ======================================================= */

  function renderHome(view = 'dashboard') {
    $('#main').innerHTML = `
      <div class="content home">

        <!-- HERO SECTION -->

        <section id="dashboard" class="hero">

          <div class="hero-copy">
            <h1>
              Learn by building the machines of tomorrow.
            </h1>

            <p>
              Practical courses and diplomas in robotics,
              AI and embedded systems. Learn through
              hands-on projects.
            </p>

            <a class="button primary" href="#courses">
              Explore courses ${icon('arrow')}
            </a>
          </div>

          <div class="hero-visual">
            ${artwork('', '', true)}
          </div>

        </section>

        <!-- COURSE CATALOGUE -->

        <section id="courses">

          <div class="catalogue-heading">

            <div>
              ${heading(
                'Find your next skill',
                'Explore courses',
                'Choose a course, explore the outline, and find your learning path.'
              )}
            </div>

            <label class="search">

              ${icon('search')}

              <span class="sr-only">
                Search courses
              </span>

              <input
                id="search"
                type="search"
                placeholder="Search courses, skills, or topics"
                value="${escape(query)}"
                autocomplete="off"
              >

            </label>

          </div>

          <div
            class="filters"
            role="group"
            aria-label="Filter by category"
          >
            ${[
              'All',
              ...new Set(
                data.courses.map(c => c.category || 'Course')
              ),
            ]
              .map(cat => `
                <button
                  class="filter ${cat === category ? 'selected' : ''}"
                  data-category="${escape(cat)}"
                  aria-pressed="${cat === category}"
                >
                  ${escape(cat === 'All' ? 'All courses' : cat)}
                </button>
              `)
              .join('')}
          </div>

          <p
            class="result-count muted"
            role="status"
            aria-live="polite"
          ></p>

          <div class="course-grid"></div>

        </section>

        <!-- WALLET SECTION -->

        <section id="wallet" class="wallet panel">

          <div class="wallet-header">
            <span>
              ${icon('wallet')}
              My Wallet
            </span>

            <span class="rate">
              ${rateText()}
            </span>
          </div>

          <div class="wallet-body">

            <div class="wallet-empty">
              ${icon('wallet')}
            </div>

            <h2>
              Your PCD Points, with a personal touch.
            </h2>

            <p lang="my">
              မိမိ၏ PCD Points လက်ကျန်ပမာဏကို သိရှိလိုပါက Telegram မှတစ်ဆင့် ဆက်သွယ်မေးမြန်းနိုင်ပါသည်။
            </p>

            <p class="muted">
              Contact our team on Telegram to check your PCD Points balance.
            </p>

            ${externalLink(
              data.contacts.telegram,
              'Check balance on Telegram',
              'telegram',
              true
            )}

            <p class="muted small-text">
              ${escape(data.coin.name)} · Fixed rate: ${rateText()}
            </p>

          </div>

        </section>

        <!-- ENROLLMENT PROCESS -->

        <section id="enrollment" class="learning-path">

          <p class="eyebrow">
            YOUR LEARNING PATH
          </p>

          <h2>
            From fundamentals to a working system.
          </h2>

          <div class="steps">

            ${[
              [
                '01',
                'courses',
                'Explore',
                'Pick a course and review the outline, fee and PCD Points value.',
              ],
              [
                '02',
                'check',
                'Enroll',
                'Confirm the schedule with our team, then submit your details and payment screenshot through Google Form.',
              ],
              [
                '03',
                'robot',
                'Build & apply',
                'Our team confirms your payment and shares your course access and learning instructions.',
              ],
            ]
              .map(([n, i, t, d]) => `
                <article>

                  <div class="step-top">
                    ${icon(i)}
                    <span>${n}</span>
                  </div>

                  <h3>${t}</h3>
                  <p>${d}</p>

                </article>
              `)
              .join('')}

          </div>

          <p lang="my" class="path-note">
            အချက်အလက်နှင့် ငွေလွှဲ Screenshot ကို Google Form မှတစ်ဆင့် ပေးပို့ပါ။ PCD Points လက်ကျန်အတွက် Telegram ကို ဆက်သွယ်ပါ။
          </p>

          ${formLink()}

        </section>

        <!-- SUPPORT SECTION -->

        <section id="support" class="contact panel">

          <div>
            ${heading(
              'Contact',
              'Questions before you enroll?',
              'Reach the ROM Dynamics team for course formats, schedules and enrollment support.'
            )}

            <p lang="my" class="muted">
              သင်တန်းအကြောင်းနှင့် ငွေပေးချေမှုအတွက် Facebook Page သို့မဟုတ် Telegram မှ ဆက်သွယ်နိုင်ပါသည်။
            </p>
          </div>

          ${contacts()}

        </section>

        <!-- FOOTER -->

        <footer>
          <span>
            © ${new Date().getFullYear()} ${escape(data.brand.name)}. All rights reserved.
          </span>

          <a href="#courses">
            Courses ${icon('arrow')}
          </a>
        </footer>

      </div>
    `;

    // Promotion section

    $('#dashboard').insertAdjacentHTML(
      'beforebegin',
      `
        <section
          class="new-year-promo"
          aria-labelledby="new-year-title"
        >

          <div class="promo-copy">

            <p class="promo-kicker">
              NEW YEAR SPECIAL · COMING SOON
            </p>

            <h2 id="new-year-title">
              New Year Combo Bundle
            </h2>

            <p lang="my">
              နှစ်သစ်ကူးအတွက် အထူး Combo Bundle အစီအစဉ်ကို မကြာမီ ကြေညာပေးပါမယ်။
            </p>

            <strong class="promo-status" id="promo-status">
              Coming soon
            </strong>

          </div>

          <!-- Countdown: visible before promotion starts -->
          <div class="promo-countdown">

            <p class="countdown-heading" lang="my">
              အစီအစဉ် စတင်ရန်အထိ
            </p>

            <div
              class="countdown-units"
              id="promo-countdown"
              role="timer"
              aria-label="Countdown to New Year promotion"
            ></div>

            <p class="countdown-date">
              31 December · 8:30 PM · Myanmar Time
            </p>

          </div>

          <!-- Course offers: hidden until promotion starts -->
          <div
            class="promo-offers"
            id="promo-offers"
            hidden
            aria-label="New Year discounted courses"
          ></div>

        </section>
      `
    );

    if (view === 'dashboard') {
      startPromoCountdown();
    } else {
      clearInterval(promoTimer);
    }

    // Display only the requested section.

    $$('.home > section').forEach(section => {
      if (
        section.id !== view &&
        !(
          view === 'dashboard' &&
          section.classList.contains('new-year-promo')
        )
      ) {
        section.remove();
      }
    });

    // Course page interactions.

    if (view === 'courses') {

      $('#search').addEventListener('input', event => {
        query = event.target.value;
        renderCourses();
      });

      $$('.filter').forEach(button => {
        button.addEventListener('click', () => {
          category = button.dataset.category;

          $$('.filter').forEach(b => {
            b.classList.toggle('selected', b === button);

            b.setAttribute(
              'aria-pressed',
              String(b === button)
            );
          });

          renderCourses();
        });
      });

      renderCourses();
    }
  }


  /* =======================================================
     11. COURSE CATALOGUE & FILTERING
  ======================================================= */

  function renderCourses() {
    const term = query.trim().toLowerCase();

    const visible = data.courses.filter(course => {

      const matchesCategory =
        category === 'All' ||
        (course.category || 'Course') === category;

      const searchableContent = [
        course.title,
        course.summary,
        course.category,
        course.duration,
        ...course.outline.sections.map(section => section.title),
      ]
        .join(' ')
        .toLowerCase();

      return (
        matchesCategory &&
        searchableContent.includes(term)
      );
    });

    $('.result-count').textContent =
      `${visible.length} of ${data.courses.length} courses`;

    $('.course-grid').innerHTML = visible.length
      ? visible
          .map(course => {

            const fee = [...course.fees].sort(
              (a, b) => a.amount - b.amount
            )[0];

            return `
              <a
                class="course-card"
                href="#course/${escape(course.slug)}"
                aria-label="${escape(course.title)} — view course details"
              >

                <div class="cover">
                  ${artwork(course.category, course.slug)}
                </div>

                <div class="card-body">

                  <p class="course-category">
                    ${escape(course.category || 'Course')}
                  </p>

                  <h3>
                    ${escape(course.title)}
                  </h3>

                  <p class="course-summary muted">
                    ${escape(course.summary)}
                  </p>

                  <div class="facts">

                    <span>
                      ${icon('clock')}
                      ${escape(course.duration || 'Flexible')}
                    </span>

                    <span>
                      ${icon('layers')}
                      ${course.outline.sections.length} sections
                    </span>

                  </div>

                  <div class="card-price">

                    <div>

                      <strong>
                        ${
                          closed(course)
                            ? escape(status(course))
                            : fee
                              ? `From ${money(fee.amount)}${basis(fee)}`
                              : 'Contact to confirm'
                        }
                      </strong>

                      ${
                        !closed(course) && fee
                          ? `
                            <small class="coin-value">
                              ${icon('coin')}
                              ${coinText(fee.amount)}${basis(fee)}
                            </small>
                          `
                          : ''
                      }

                    </div>

                    ${icon('arrow')}

                  </div>

                </div>

              </a>
            `;
          })
          .join('')
      : `
        <div class="empty-state">

          ${icon('search')}

          <h3>No courses match that search</h3>

          <p class="muted">
            Try a different course, skill or category.
          </p>

          <button class="button secondary clear-filters">
            Clear filters
          </button>

        </div>
      `;

    // Reset search and category filters.

    $('.clear-filters')?.addEventListener('click', () => {
      query = '';
      category = 'All';

      $('#search').value = '';

      $$('.filter').forEach(button => {
        const selected = button.dataset.category === 'All';

        button.classList.toggle('selected', selected);

        button.setAttribute(
          'aria-pressed',
          String(selected)
        );
      });

      renderCourses();

      $('#search').focus();
    });
  }


  /* =======================================================
     12. GOOGLE FORM ENROLLMENT
  ======================================================= */

  function formLink(course, fee) {
    const href = formUrl(course, fee);

    return href
      ? externalLink(
          href,
          'Submit details & payment screenshot',
          'external',
          true
        )
      : `
        <div class="form-pending">

          <p>
            Payment form will be available soon.
            Please contact our team before making a payment.
          </p>

          <a class="button secondary" href="#support">
            ${icon('support')}
            Contact the team
          </a>

        </div>
      `;
  }

  function formUrl(course, fee) {
    const href = safeUrl(
      data.enrollment.googleFormUrl,
      ['docs.google.com', 'forms.gle']
    );

    if (!href) return '';

    const url = new URL(href);

    if (
      url.hostname === 'docs.google.com' &&
      !url.pathname.startsWith('/forms/')
    ) {
      return '';
    }

    if (course && url.hostname === 'docs.google.com') {

      const config = data.enrollment.prefill || {};

      [
        [config.courseEntry, course.title],
        [config.modeEntry, fee?.mode],
        [config.amountEntry, fee?.amount],
      ].forEach(([key, value]) => {

        if (
          /^entry\.\d+$/.test(key) &&
          value != null
        ) {
          url.searchParams.set(key, value);
        }

      });

      url.searchParams.set('usp', 'pp_url');
    }

    return url.href;
  }


  /* =======================================================
     13. COURSE OUTLINE
  ======================================================= */

  function outlineNode(node) {

    const count = n =>
      n.videos.length +
      n.children.reduce(
        (sum, child) => sum + count(child),
        0
      );

    return `
      <details class="outline-node">

        <summary>
          <span>${escape(node.title)}</span>
          <small>${count(node)} lessons</small>
        </summary>

        <div class="outline-content">

          ${
            node.videos.length
              ? `
                <ol>
                  ${node.videos
                    .map(video => `
                      <li>${escape(video)}</li>
                    `)
                    .join('')}
                </ol>
              `
              : ''
          }

          ${node.children.map(outlineNode).join('')}

        </div>

      </details>
    `;
  }


  /* =======================================================
     14. COURSE DETAILS & ENROLLMENT PAGE
  ======================================================= */

  function renderCourse(course, payment = false) {

    $('#main').innerHTML = `
      <div class="content detail">

        <a
          class="back-link"
          href="${payment ? `#course/${escape(course.slug)}` : '#courses'}"
        >
          ${icon('back')}
          ${payment ? 'Back to course' : 'Back to courses'}
        </a>

        ${
          payment
            ? ''
            : `
              <div class="detail-cover cover">
                ${artwork(course.category, course.slug)}
              </div>
            `
        }

        <div class="detail-layout">

          <!-- COURSE INFORMATION -->

          <div>

            <div class="badges">

              <span>
                ${escape(course.category || 'Course')}
              </span>

              <span>
                ${icon('clock')}
                ${escape(course.duration || 'Flexible')}
              </span>

              <span class="course-status status-${escape(course.availability || 'open')}">
                <span class="status-indicator"></span>
                ${escape(status(course))}
              </span>

            </div>

            <h1>
              ${payment ? 'Course enrollment' : escape(course.title)}
            </h1>

            ${
              payment
                ? `<h2>${escape(course.title)}</h2>`
                : ''
            }

            <p class="detail-summary muted">
              ${escape(course.summary)}
            </p>

            ${
              payment
                ? `

                  <!-- ENROLLMENT INSTRUCTIONS -->

                  <div class="panel enrollment-instructions">

                    <h2>Submit your payment details</h2>

                    <ol class="instructions">

                      <li>
                        Contact us on Facebook or Telegram to confirm
                        availability, schedule and payment instructions.
                      </li>

                      <li>
                        Select your learning format and review the
                        course fee and PCD Points value.
                      </li>

                      <li>
                        Open the Google Form and enter your name,
                        contact details, course and learning format.
                      </li>

                      <li>
                        Upload your payment screenshot in the form
                        and submit it. Our team will confirm your enrollment.
                      </li>

                    </ol>

                    <p lang="my">
                      သင်တန်းကြေးမပေးသွင်းမီ အတန်းချိန်နှင့် ငွေလွှဲရန်အချက်အလက်များကို အရင်အတည်ပြုပါ။ ငွေလွှဲပြီးပါက Screenshot ကို Google Form တွင် တင်ပေးပါ။
                    </p>

                    ${contacts()}

                    <p class="muted small-text">
                      The form sends your response to our Google Sheet.
                      A Google account may be required by Google to
                      upload your screenshot. You do not need a ROM
                      Dynamics account.
                    </p>

                  </div>

                `
                : `

                  <!-- COURSE OUTLINE -->

                  <h2 class="outline-heading">
                    Course outline
                  </h2>

                  <p class="muted">
                    ${course.outline.total_videos} lessons
                    in ${course.outline.sections.length} sections
                  </p>

                  <div class="outline">

                    ${
                      course.outline.sections.length
                        ? course.outline.sections
                            .map(outlineNode)
                            .join('')
                        : `
                          <p class="muted">
                            The detailed outline is being prepared.
                            Contact our team for the course plan.
                          </p>
                        `
                    }

                  </div>

                `
            }

          </div>

          <!-- LEARNING OPTIONS / FEES -->

          <aside
            class="fees panel"
            aria-labelledby="fees-heading"
          >

            <h2 id="fees-heading">
              ${payment ? 'Your enrollment' : 'Learning options'}
            </h2>

            <p class="muted small-text">
              ${rateText()} · Fixed PCD Points rate
            </p>

            ${
              closed(course)
                ? `

                  <p class="availability-notice">
                    ${escape(status(course))}.
                    Contact our team for updates.
                  </p>

                  ${contacts()}

                `
                : course.fees.length
                  ? `

                    <label
                      class="field-label"
                      for="learning-format"
                    >
                      Learning format
                    </label>

                    <select id="learning-format">

                      ${course.fees
                        .map((fee, i) => `
                          <option value="${i}">
                            ${escape(fee.mode)}
                          </option>
                        `)
                        .join('')}

                    </select>

                    <div
                      id="fee-summary"
                      aria-live="polite"
                    ></div>

                    <p class="muted small-text">
                      Confirm availability and the fee basis
                      with our team before payment.
                    </p>

                    ${
                      payment
                        ? `

                          <div id="form-link"></div>

                          <button class="button secondary copy-enrollment">
                            ${icon('layers')}
                            Copy enrollment summary
                          </button>

                          <p
                            class="copy-status small-text"
                            role="status"
                          ></p>

                        `
                        : `

                          <a
                            class="button primary full-width"
                            href="#payment/${escape(course.slug)}"
                          >
                            Enroll via Google Form ${icon('arrow')}
                          </a>

                          <a class="text-link" href="#support">
                            Questions? Contact us
                          </a>

                        `
                    }

                  `
                  : `

                    <p>
                      Contact our team to confirm fees
                      and enrollment options.
                    </p>

                    ${contacts()}

                  `
            }

            <div class="coin-note">

              ${icon('coin')}

              <p>
                Course PCD Points value = course fee ÷
                ${format.format(data.coin.mmkPerCoin)}.
                Contact Telegram for your personal PCD Points balance.
              </p>

            </div>

          </aside>

        </div>

        <!-- FOOTER -->

        <footer>

          <span>
            ${escape(data.brand.name)} Learn
          </span>

          <a href="#support">
            Contact & support ${icon('arrow')}
          </a>

        </footer>

      </div>
    `;

    // Learning format selection.

    if ($('#learning-format')) {

      $('#learning-format').value = String(
        selectedFees.get(course.slug) || 0
      );

      const update = () => {

        selectedFees.set(
          course.slug,
          Number($('#learning-format').value)
        );

        const fee = course.fees[
          Number($('#learning-format').value)
        ];

        $('#fee-summary').innerHTML = `
          <p class="fee-label">
            Course fee
          </p>

          <p class="fee-amount">
            ${money(fee.amount)}
            <small>${basis(fee)}</small>
          </p>

          <div class="fee-coins">
            ${icon('coin')}

            <span>
              ${coinText(fee.amount)}${basis(fee)}
            </span>
          </div>
        `;

        if (payment) {
          $('#form-link').innerHTML = formLink(course, fee);
        }
      };

      $('#learning-format').addEventListener('change', update);

      update();
    }

    // Copy enrollment summary.

    $('.copy-enrollment')?.addEventListener('click', async () => {

      const fee = course.fees[
        Number($('#learning-format').value)
      ];

      const text = `
${course.title}
${fee.mode}
${money(fee.amount)} / ${fee.basis}
${coinText(fee.amount)} / ${fee.basis}
${rateText()}
      `.trim();

      try {

        await navigator.clipboard.writeText(text);

        $('.copy-status').textContent =
          'Enrollment summary copied.';

      } catch {

        $('.copy-status').textContent =
          'Select and copy the details below:';

        const pre = document.createElement('pre');

        pre.className = 'copy-fallback';
        pre.textContent = text;

        $('.copy-status').append(pre);
      }
    });
  }


  /* =======================================================
     15. NAVIGATION STATE
  ======================================================= */

  function activate(id) {

    $$('.nav-item').forEach(a => {

      const active = a.hash === `#${id}`;

      a.classList.toggle('active', active);

      if (active) {
        a.setAttribute('aria-current', 'location');
      } else {
        a.removeAttribute('aria-current');
      }

    });
  }


  /* =======================================================
     16. ROUTING
  ======================================================= */

  function route(initial = false) {

    const raw = location.hash.slice(1) || 'dashboard';

    const [type, slug] = raw.split('/');

    // Course details and payment pages.

    if (['course', 'payment'].includes(type)) {

      const course = data.courses.find(
        c => c.slug === slug
      );

      if (course) {

        renderCourse(
          course,
          type === 'payment'
        );

        document.title =
          `${course.title} — ${data.brand.name} Learn`;

        activate('courses');

      } else {

        $('#main').innerHTML = `
          <div class="content empty-state">

            <h1>Course not found</h1>

            <p>
              This course link is unavailable.
            </p>

            <a class="button primary" href="#courses">
              Browse courses
            </a>

          </div>
        `;
      }

      scrollTo(0, 0);

      if (!initial) {
        $('#main').focus({
          preventScroll: true,
        });
      }

      return;
    }

    // Main application sections.

    const view = [
      'dashboard',
      'courses',
      'wallet',
      'enrollment',
      'support',
    ].includes(type)
      ? type
      : 'dashboard';

    renderHome(view);

    document.title = data.meta.title;

    activate(view);

    scrollTo(0, 0);

    if (!initial) {
      $('#main').focus({
        preventScroll: true,
      });
    }
  }


  /* =======================================================
     17. APPLICATION INITIALIZATION
  ======================================================= */

  try {

    data = window.SITE_DATA;

    // Validate required site data.

    if (
      !data ||
      !Array.isArray(data.courses) ||
      !Number.isFinite(data.coin?.mmkPerCoin) ||
      data.coin.mmkPerCoin <= 0
    ) {
      throw new Error('Invalid site content');
    }

    // Update document metadata.

    document.querySelector(
      'meta[name="description"]'
    ).content = data.meta.description;

    // Initialize application.

    buildShell();

    addEventListener('hashchange', () => route());

    route(true);

  } catch (error) {

    $('#app').innerHTML = `
      <div class="initial-message" role="alert">

        <h1>
          Unable to load the course catalogue
        </h1>

        <p>
          Please reload the page or contact
          <a href="https://www.facebook.com/ROMROBOTS/">
            ROM Dynamics on Facebook
          </a>.
        </p>

      </div>
    `;

    console.error(error);
  }

})();
