<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Multi-Criteria Decision Support System for University Specialization Selection - University 8 Mai 1945 Guelma">
  <title>DSS University — Scenic Pathway Gateway</title>

  <!-- Google Fonts: Inter, Plus Jakarta Sans, Newsreader, JetBrains Mono & Material Symbols -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,500;1,6..72,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block" rel="stylesheet">

  <!-- Tailwind CSS via CDN with Stitch + Dashboard configuration -->
  <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            /* Google Stitch Scenic Pathway Tokens */
            canvas: '#F7F5F0',
            ink: '#14181F',
            mutedink: '#4B5563',
            stonecard: '#EDEAE2',
            lightcard: '#FFFFFF',
            hairline: '#DCD8CE',
            darkbg: '#0D1117',
            darkcard: '#141922',
            darkrecessed: '#1B222E',
            darkborder: '#283140',
            darkink: '#F2F4F8',
            darkmuted: '#9BA7B8',
            skydeep: '#1D4ED8',
            primaryblue: '#3B82F6',
            goldaccent: '#E5A93B',
            coralpin: '#EA580C',
            cyberteal: '#14B8A6',
            /* Dashboard CSS Variable Tokens */
            'bg-primary': 'var(--bg-primary)',
            'bg-secondary': 'var(--bg-secondary)',
            'bg-tertiary': 'var(--bg-tertiary)',
            'bg-input': 'var(--bg-input)',
            'border-default': 'var(--border-default)',
            'border-active': 'var(--border-active)',
            'text-primary': 'var(--text-primary)',
            'text-secondary': 'var(--text-secondary)',
            'text-muted': 'var(--text-muted)',
            'accent-primary': 'var(--accent-primary)',
            'accent-primary-hover': 'var(--accent-primary-hover)',
            'accent-success': 'var(--accent-success)',
            'accent-warning': 'var(--accent-warning)',
            'accent-danger': 'var(--accent-danger)',
            'accent-info': 'var(--accent-info)',
          },
          fontFamily: {
            sans: ['"Inter"', '"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
            serif: ['"Newsreader"', 'Georgia', 'serif'],
            mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
          }
        }
      }
    };
  </script>

  <style>
    .material-symbols-outlined { display: inline-block; width: 1em; height: 1em; line-height: 1 !important; box-sizing: content-box; overflow: hidden; white-space: nowrap; direction: ltr; vertical-align: middle; }
    @media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition-duration: 0.01ms !important; } }
  </style>

  <!-- Chart.js via CDN -->
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>

  <!-- Custom Stylesheet -->
  <link rel="stylesheet" href="assets/css/style.css">
</head>
<body class="bg-canvas dark:bg-darkbg text-ink dark:text-darkink font-sans antialiased min-h-screen flex flex-col transition-colors duration-200">

  <!-- ============================================================
       1. Google Stitch Scenic Pathway Landing / Authentication Gateway
       ============================================================ -->
  <div id="auth-screen" class="min-h-[1024px] flex flex-col bg-canvas dark:bg-darkbg text-ink dark:text-darkink" data-stitch-vh="min-h-[1024px]===min-h-screen">

    <!-- FULL-BLEED SCENIC ARCHITECTURAL HERO WITH FLOWING PATHWAY RIBBON -->
    <section class="relative w-full min-h-[540px] lg:min-h-[600px] bg-skydeep overflow-hidden flex flex-col justify-between">
      <!-- Campus Architectural Backdrop -->
      <img src="assets/img/campus-hero.jpg" alt="Sunlit Mediterranean university campus architecture under a clear blue sky" class="absolute inset-0 w-full h-full object-cover object-center">
      <!-- Subtle Sky Scrim for >= 4.5:1 Text Contrast -->
      <div class="absolute inset-0 bg-gradient-to-r from-darkbg/95 via-darkbg/75 to-darkbg/35"></div>

      <!-- Sweeping White Ribbon Path + Waypoint Pins -->
      <svg viewBox="0 0 1440 600" fill="none" preserveAspectRatio="none" aria-hidden="true" class="hidden md:block absolute inset-0 w-full h-full pointer-events-none">
        <path d="M-40,145 C140,105 320,175 500,145 C680,115 840,155 790,95 C745,45 660,100 710,165 C775,245 1050,285 1480,145" stroke="#F2F4F8" stroke-width="11" stroke-linecap="round"></path>
        <!-- Pin 1 -->
        <circle cx="560" cy="140" r="14" fill="#F2F4F8"></circle>
        <circle cx="560" cy="140" r="7" fill="#3B82F6"></circle>
        <!-- Pin 2 (Loop) -->
        <circle cx="778" cy="88" r="14" fill="#F2F4F8"></circle>
        <circle cx="778" cy="88" r="7" fill="#E5A93B"></circle>
      </svg>

      <!-- Floating Top Navigation Bar -->
      <header class="relative z-20 px-4 sm:px-6 lg:px-12 py-4 sm:py-5 flex items-center justify-between gap-2 sm:gap-4 text-darkink">
        <div class="flex items-center gap-3 sm:gap-6 relative shrink-0">
          <button id="sp-menu-btn" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="sp-mobile-menu" class="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-darkcard border border-darkborder text-darkink flex items-center justify-center hover:border-primaryblue transition-colors shrink-0">
            <span class="material-symbols-outlined text-lg">menu</span>
          </button>
          <nav class="hidden md:flex items-center gap-6 text-xs font-medium text-darkink/90">
            <a href="#method" class="hover:text-darkink" data-i18n="landing.nav_method">Method</a>
            <a href="#tracks" class="hover:text-darkink" data-i18n="landing.nav_tracks">Tracks P1–P4</a>
            <a href="#criteria" class="hover:text-darkink" data-i18n="landing.nav_criteria">Criteria</a>
          </nav>

          <!-- Mobile Navigation Popover -->
          <div id="sp-mobile-menu" class="hidden absolute top-12 left-0 w-52 rounded-2xl bg-darkcard/95 border border-darkborder shadow-xl p-2 flex-col gap-1 text-xs font-medium text-darkink backdrop-blur-md z-30">
            <a href="#method" class="px-3 py-2 rounded-xl hover:bg-darkrecessed transition-colors" data-i18n="landing.nav_method">Method</a>
            <a href="#tracks" class="px-3 py-2 rounded-xl hover:bg-darkrecessed transition-colors" data-i18n="landing.nav_tracks">Tracks P1–P4</a>
            <a href="#criteria" class="px-3 py-2 rounded-xl hover:bg-darkrecessed transition-colors" data-i18n="landing.nav_criteria">Criteria</a>
            <div class="border-t border-darkborder my-1"></div>
            <button type="button" data-open-auth="login" class="text-left px-3 py-2 rounded-xl text-primaryblue hover:bg-darkrecessed transition-colors font-semibold" data-i18n="auth.login_btn">Sign In</button>
            <button type="button" data-open-auth="register" class="text-left px-3 py-2 rounded-xl text-goldaccent hover:bg-darkrecessed transition-colors font-semibold" data-i18n="auth.register_btn">Create Account</button>
          </div>
        </div>

        <div class="flex flex-col items-center text-center min-w-0">
          <span class="font-serif text-lg sm:text-xl font-medium tracking-tight text-darkink whitespace-nowrap">DSS Guelma</span>
          <span class="font-mono text-[10px] uppercase tracking-widest text-goldaccent whitespace-nowrap">WSM · ISIL</span>
        </div>

        <div class="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button id="sp-lang-btn" type="button" aria-label="Toggle language" class="px-2.5 sm:px-3 py-1.5 rounded-full bg-darkcard/85 border border-darkborder text-[11px] sm:text-xs font-mono text-darkink hover:border-primaryblue transition-colors whitespace-nowrap">
            <span id="sp-lang">EN | FR</span>
          </button>
          <button id="sp-theme-btn" type="button" aria-label="Toggle color theme" class="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-darkcard/85 border border-darkborder text-darkink flex items-center justify-center hover:border-primaryblue transition-colors shrink-0">
            <span class="material-symbols-outlined text-base" id="sp-theme-icon">light_mode</span>
          </button>
          <button type="button" data-open-auth="login" class="px-3.5 sm:px-5 py-2 rounded-full bg-primaryblue text-darkbg text-xs font-semibold hover:bg-darkink transition-colors whitespace-nowrap" data-i18n="auth.login_btn">
            Sign In
          </button>
        </div>
      </header>

      <!-- Hero Copy Sitting Cleanly in Open Sky -->
      <div class="relative z-10 px-6 lg:px-20 pb-20 pt-4 max-w-2xl flex flex-col items-start gap-4">
        <span class="px-2.5 py-1 rounded bg-darkbg/90 border border-darkborder font-mono text-[11px] uppercase tracking-widest text-goldaccent" data-i18n="landing.hero_badge">
          UNIV. 8 MAI 1945 GUELMA · COMPUTER SCIENCE
        </span>
        <h1 data-i18n="landing.hero_title" class="text-4xl sm:text-5xl font-semibold leading-tight tracking-tight text-darkink">
          Orientation quest through your four CS tracks!
        </h1>
        <p data-i18n="landing.hero_sub" class="text-sm text-darkink max-w-sm leading-relaxed">
          Evaluate Artificial Intelligence, Cybersecurity, Data Science, and ISSE across six weighted criteria using the Weighted Sum Model.
        </p>
        <div class="flex flex-wrap items-center gap-3 pt-2">
          <button type="button" data-open-auth="login" class="px-6 py-3 rounded-full bg-primaryblue text-darkbg text-xs font-semibold hover:bg-darkink transition-colors" data-i18n="landing.cta_signin">
            Sign In to Matrix
          </button>
          <button type="button" data-open-auth="register" class="px-6 py-3 rounded-full bg-darkcard/90 border border-darkborder text-darkink text-xs font-semibold hover:border-primaryblue transition-colors" data-i18n="landing.cta_register">
            Create Account
          </button>
        </div>
      </div>
    </section>

    <!-- EDITORIAL SECTION + STAGGERED 5-CARD BENTO ROW -->
    <main id="method" class="flex-1 bg-canvas dark:bg-darkbg px-6 lg:px-14 py-12 lg:py-16 max-w-7xl w-full mx-auto flex flex-col gap-12">

      <!-- 3-Column Asymmetric Header -->
      <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        <div class="md:col-span-3">
          <span class="text-xs text-mutedink dark:text-darkmuted leading-snug block">
            <span data-i18n="landing.editorial_kicker_1">Calibrate at any time</span><br>
            <span data-i18n="landing.editorial_kicker_2">ISIL 3rd Year · 2025/2026</span>
          </span>
        </div>
        <div class="md:col-span-5">
          <h2 class="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight text-ink dark:text-darkink" data-i18n="landing.editorial_title">
            Decisions that you can verify with math
          </h2>
        </div>
        <div class="md:col-span-4">
          <p class="text-xs sm:text-sm text-mutedink dark:text-darkmuted leading-relaxed" data-i18n="landing.editorial_desc">
            Score each track from 1 to 10 across six weighted criteria. Our WSM engine normalizes maximize and minimize columns, detects exact ties, and ranks your #1 fit.
          </p>
        </div>
      </div>

      <!-- Staggered 5-Card Bento Row -->
      <section id="tracks" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">

        <!-- Card 1: Dark Tall WSM Vector Map Card -->
        <article class="rounded-2xl bg-darkcard border border-darkborder text-darkink p-5 min-h-[260px] flex flex-col justify-between relative overflow-hidden">
          <p class="text-sm font-medium leading-snug relative z-10" data-i18n="landing.card1_title">
            Rank P1–P4 tracks through the Weighted Sum Model
          </p>
          <svg viewBox="0 0 220 120" fill="none" aria-hidden="true" class="w-full h-28 opacity-90">
            <path d="M10,90 L70,55 L130,75 L205,25" stroke="#3B82F6" stroke-width="1.5"></path>
            <path d="M25,30 L95,65 L165,45 L210,85" stroke="#283140" stroke-width="1.5"></path>
            <circle cx="70" cy="55" r="5" fill="#E5A93B"></circle>
            <circle cx="130" cy="75" r="4" fill="#14B8A6"></circle>
            <circle cx="205" cy="25" r="5" fill="#3B82F6"></circle>
          </svg>
        </article>

        <!-- Card 2: Architectural Library Card -->
        <article class="rounded-2xl overflow-hidden relative min-h-[200px] bg-darkcard border border-hairline dark:border-darkborder flex flex-col justify-end">
          <img src="assets/img/library-colonnade.jpg" alt="University library limestone colonnade" class="absolute inset-0 w-full h-full object-cover">
          <div class="absolute inset-0 bg-gradient-to-t from-darkbg/95 via-darkbg/60 to-darkbg/15"></div>
          <div class="relative z-10 p-4 flex flex-col justify-end text-darkink">
            <span class="font-mono text-[11px] uppercase tracking-wider text-goldaccent" data-i18n="landing.card2_badge">6 Criteria</span>
            <span class="text-sm font-semibold" data-i18n="landing.card2_title">Market, Interest, Research &amp; Fit</span>
          </div>
        </article>

        <!-- Card 3: Recessed Bilingual & Theme Card -->
        <article id="criteria" class="rounded-2xl bg-stonecard dark:bg-darkrecessed border border-hairline dark:border-darkborder text-ink dark:text-darkink p-5 min-h-[165px] flex flex-col justify-between">
          <span class="material-symbols-outlined text-lg text-skydeep dark:text-goldaccent">translate</span>
          <p class="text-xs text-mutedink dark:text-darkmuted leading-relaxed" data-i18n="landing.card3_desc">
            Switch instantly between English &amp; French (EN | FR) and Dark or Light themes.
          </p>
        </article>

        <!-- Card 4: Matrix Readout Card -->
        <article class="rounded-2xl bg-lightcard dark:bg-darkcard border border-hairline dark:border-darkborder text-ink dark:text-darkink p-5 min-h-[210px] flex flex-col justify-between">
          <p class="text-sm font-medium leading-snug" data-i18n="landing.card4_title">
            How fast is the 4×6 matrix?
          </p>
          <div class="rounded-xl bg-canvas dark:bg-darkrecessed border border-hairline dark:border-darkborder p-3 flex items-center justify-between">
            <div>
              <span class="font-mono text-xl font-semibold text-ink dark:text-darkink block">24/24</span>
              <span class="font-mono text-[10px] text-mutedink dark:text-darkmuted" data-i18n="landing.card4_sub">CELLS SCORED</span>
            </div>
            <span class="material-symbols-outlined text-skydeep dark:text-primaryblue">verified</span>
          </div>
        </article>

        <!-- Card 5: Tall Campus Card with Ribbon & Pin -->
        <article class="rounded-2xl overflow-hidden relative min-h-[260px] bg-darkcard border border-hairline dark:border-darkborder text-darkink">
          <img src="assets/img/campus-hero.jpg" alt="University 8 Mai 1945 Guelma campus" class="absolute inset-0 w-full h-full object-cover">
          <div class="absolute inset-0 bg-gradient-to-b from-darkbg/75 via-darkbg/25 to-darkbg/65"></div>
          <svg viewBox="0 0 220 260" fill="none" aria-hidden="true" class="absolute inset-0 w-full h-full pointer-events-none">
            <path d="M-10,190 C40,140 90,220 140,175 C180,140 120,105 70,135 C20,165 110,235 230,180" stroke="#F2F4F8" stroke-width="8" stroke-linecap="round"></path>
            <circle cx="145" cy="172" r="10" fill="#F2F4F8"></circle>
            <circle cx="145" cy="172" r="5" fill="#3B82F6"></circle>
          </svg>
          <div class="relative z-10 p-5">
            <p class="text-sm font-semibold leading-snug" data-i18n="landing.card5_title">
              Academic orientation, through objective WSM math!
            </p>
          </div>
        </article>

      </section>
    </main>
  </div>

  <!-- INTERACTIVE LOGIN / REGISTER MODAL (Google Stitch Dialog) -->
  <dialog id="auth-modal" aria-labelledby="auth-modal-title" class="w-full max-w-md rounded-2xl bg-lightcard dark:bg-darkcard border border-hairline dark:border-darkborder p-0 text-ink dark:text-darkink backdrop:bg-darkbg/75 m-auto shadow-2xl">
    <header class="px-6 py-5 border-b border-hairline dark:border-darkborder flex items-center justify-between">
      <div>
        <span class="font-mono text-[11px] uppercase tracking-widest text-skydeep dark:text-goldaccent">DSS UNIVERSITY · GUELMA</span>
        <h2 id="auth-modal-title" class="text-xl font-semibold text-ink dark:text-darkink" data-i18n="landing.modal_login_title">Sign In to Orientation</h2>
      </div>
      <button id="auth-modal-close" type="button" aria-label="Close dialog" class="w-8 h-8 rounded-full bg-stonecard dark:bg-darkrecessed flex items-center justify-center text-mutedink dark:text-darkmuted hover:text-ink dark:hover:text-darkink transition-colors">
        <span class="material-symbols-outlined text-base">close</span>
      </button>
    </header>

    <div class="p-6 flex flex-col gap-5">
      <!-- Inline Modal Feedback Alert (visible inside Top-Layer dialog) -->
      <div id="auth-modal-alert" role="alert" class="hidden px-3.5 py-2.5 rounded-xl text-xs font-medium border"></div>

      <!-- Segmented Pill Tabs -->
      <div class="grid grid-cols-2 p-1 rounded-full bg-stonecard dark:bg-darkrecessed border border-hairline dark:border-darkborder">
        <button id="auth-tab-login" type="button" class="py-2 rounded-full bg-skydeep dark:bg-primaryblue text-white dark:text-darkbg text-xs font-semibold transition-colors" data-i18n="auth.login_btn">Sign In</button>
        <button id="auth-tab-register" type="button" class="py-2 rounded-full text-mutedink dark:text-darkmuted text-xs font-semibold hover:text-ink dark:hover:text-darkink transition-colors" data-i18n="auth.register">Register</button>
      </div>

      <!-- Login Form -->
      <form id="login-form" class="flex flex-col gap-4">
        <label class="flex flex-col gap-1">
          <span class="text-xs font-medium text-ink dark:text-darkink" data-i18n="auth.username">Username</span>
          <input id="login-username" type="text" required autocomplete="username" placeholder="e.g. student" class="w-full px-3.5 py-2.5 rounded-xl bg-canvas dark:bg-darkrecessed border border-hairline dark:border-darkborder text-sm text-ink dark:text-darkink placeholder:text-mutedink dark:placeholder:text-darkmuted focus:outline-none focus:border-primaryblue focus:ring-1 focus:ring-primaryblue">
        </label>
        <div class="flex flex-col gap-1">
          <label for="login-password" class="text-xs font-medium text-ink dark:text-darkink" data-i18n="auth.password">Password</label>
          <div class="relative">
            <input id="login-password" type="password" required autocomplete="current-password" placeholder="••••••••" class="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-canvas dark:bg-darkrecessed border border-hairline dark:border-darkborder text-sm text-ink dark:text-darkink placeholder:text-mutedink dark:placeholder:text-darkmuted focus:outline-none focus:border-primaryblue focus:ring-1 focus:ring-primaryblue">
            <button type="button" data-toggle-password="login-password"
              class="absolute inset-y-0 right-0 pr-3 flex items-center text-mutedink dark:text-darkmuted hover:text-ink dark:hover:text-darkink transition-colors"
              aria-label="Show password" aria-pressed="false" data-i18n-title="auth.show_password" title="Show password">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
            </button>
          </div>
        </div>
        <button type="submit" class="mt-1 w-full py-3 rounded-full bg-skydeep dark:bg-primaryblue text-white dark:text-darkbg text-xs font-semibold hover:opacity-95 transition-opacity flex items-center justify-center gap-2">
          <span data-i18n="landing.modal_login_submit">Open 4×6 Evaluation Matrix</span>
        </button>
      </form>

      <!-- Register Form -->
      <form id="register-form" class="hidden flex-col gap-3.5">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label class="flex flex-col gap-1">
            <span class="text-xs font-medium text-ink dark:text-darkink" data-i18n="auth.username">Username</span>
            <input id="register-username" type="text" placeholder="sara.mansouri" required autocomplete="username" class="w-full px-3 py-2 rounded-xl bg-canvas dark:bg-darkrecessed border border-hairline dark:border-darkborder text-xs text-ink dark:text-darkink placeholder:text-mutedink dark:placeholder:text-darkmuted focus:outline-none focus:border-primaryblue focus:ring-1 focus:ring-primaryblue">
          </label>
          <label class="flex flex-col gap-1">
            <span class="text-xs font-medium text-ink dark:text-darkink" data-i18n="auth.fullname">Full Name</span>
            <input id="register-fullname" type="text" placeholder="Sara Mansouri" required autocomplete="name" class="w-full px-3 py-2 rounded-xl bg-canvas dark:bg-darkrecessed border border-hairline dark:border-darkborder text-xs text-ink dark:text-darkink placeholder:text-mutedink dark:placeholder:text-darkmuted focus:outline-none focus:border-primaryblue focus:ring-1 focus:ring-primaryblue">
          </label>
        </div>
        <label class="flex flex-col gap-1">
          <span class="text-xs font-medium text-ink dark:text-darkink" data-i18n="auth.email">University Email</span>
          <input id="register-email" type="email" placeholder="s.mansouri@univ-guelma.dz" required autocomplete="email" class="w-full px-3 py-2 rounded-xl bg-canvas dark:bg-darkrecessed border border-hairline dark:border-darkborder text-xs text-ink dark:text-darkink placeholder:text-mutedink dark:placeholder:text-darkmuted focus:outline-none focus:border-primaryblue focus:ring-1 focus:ring-primaryblue">
        </label>
        <div class="flex flex-col gap-1">
          <label for="register-password" class="text-xs font-medium text-ink dark:text-darkink" data-i18n="landing.modal_reg_password">Password (Min. 6 chars)</label>
          <div class="relative">
            <input id="register-password" type="password" placeholder="Create password" minlength="6" required autocomplete="new-password" class="w-full pl-3 pr-10 py-2 rounded-xl bg-canvas dark:bg-darkrecessed border border-hairline dark:border-darkborder text-xs text-ink dark:text-darkink placeholder:text-mutedink dark:placeholder:text-darkmuted focus:outline-none focus:border-primaryblue focus:ring-1 focus:ring-primaryblue">
            <button type="button" data-toggle-password="register-password"
              class="absolute inset-y-0 right-0 pr-3 flex items-center text-mutedink dark:text-darkmuted hover:text-ink dark:hover:text-darkink transition-colors"
              aria-label="Show password" aria-pressed="false" data-i18n-title="auth.show_password" title="Show password">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
            </button>
          </div>
        </div>
        <button type="submit" class="mt-1 w-full py-3 rounded-full bg-goldaccent text-darkbg text-xs font-semibold hover:opacity-95 transition-opacity flex items-center justify-center gap-2">
          <span data-i18n="landing.modal_reg_submit">Create Candidate Account</span>
        </button>
      </form>
    </div>
  </dialog>

  <!-- ============================================================
       2. Main Dashboard Application (Hidden until authenticated)
       ============================================================ -->
  <div id="dashboard" class="hidden flex-1 flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
    <!-- Top Header Bar -->
    <header class="app-header h-16 border-b border-[var(--border-default)] sticky top-0 z-30 transition-colors">
      <div class="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        <!-- Brand / University Identity -->
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-9 h-9 shrink-0 rounded-xl badge-soft-primary border border-[var(--border-default)] flex items-center justify-center shadow-sm">
            <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 2.75a9.25 9.25 0 1 0 6.54 2.71" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity="0.45"/>
              <path d="M12 5.25v13.5M5.25 12h13.5" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" opacity="0.22"/>
              <polygon points="12,4.75 18.25,10 14,17.25 7.25,14.25" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>
              <path d="M12 12l4.75-5.75" stroke="#E5A93B" stroke-width="1.9" stroke-linecap="round"/>
              <circle cx="12" cy="12" r="1.6" fill="currentColor"/>
              <circle cx="17.75" cy="5.5" r="2.1" fill="#E5A93B"/>
            </svg>
          </div>
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <span class="font-bold text-sm sm:text-base tracking-tight whitespace-nowrap" data-i18n="header.title">DSS University</span>
              <span class="hidden sm:inline-block text-[10px] font-mono uppercase bg-[var(--bg-tertiary)] text-[var(--text-muted)] border border-[var(--border-default)] px-1.5 py-0.5 rounded">WSM</span>
            </div>
            <p class="hidden sm:block text-[11px] text-[var(--text-muted)] leading-tight truncate">Univ. Guelma · ISIL 3rd Year</p>
          </div>
        </div>

        <!-- Controls: Language, Theme, User Profile & Logout -->
        <div class="flex items-center gap-2 sm:gap-3">
          <!-- Language Pill Switcher -->
          <div class="flex items-center bg-[var(--bg-secondary)] border border-[var(--border-default)] rounded-lg p-0.5 text-xs font-mono">
            <button id="lang-en" class="px-2 py-1 rounded transition-colors text-[var(--text-secondary)] hover:text-[var(--text-primary)]">EN</button>
            <span class="text-[var(--border-default)]">|</span>
            <button id="lang-fr" class="px-2 py-1 rounded transition-colors text-[var(--text-secondary)] hover:text-[var(--text-primary)]">FR</button>
          </div>

          <!-- Dark/Light Theme Toggle -->
          <button id="btn-theme" type="button" class="p-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors" title="Toggle theme" aria-label="Toggle theme">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/></svg>
          </button>

          <!-- User Info & Role Badge -->
          <div class="flex items-center gap-2.5 pl-2 border-l border-[var(--border-default)]">
            <div class="w-8 h-8 rounded-full bg-[var(--bg-tertiary)] border border-[var(--border-default)] flex items-center justify-center text-xs font-bold text-[var(--accent-primary)]">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            </div>
            <div class="hidden md:block text-left">
              <div id="header-username" class="text-xs font-semibold text-[var(--text-primary)] truncate max-w-[120px]">User</div>
              <span id="header-role-badge" class="text-[10px] font-medium px-2 py-0.5 rounded-full badge-soft-primary">Student</span>
            </div>
          </div>

          <!-- Logout Button -->
          <button id="btn-logout" type="button" class="p-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-default)] text-[var(--text-muted)] hover:text-[var(--accent-danger)] hover:border-[var(--accent-danger)] transition-colors" title="Logout" aria-label="Logout">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          </button>
        </div>
      </div>
    </header>

    <!-- Navigation Tabs Bar -->
    <nav class="app-nav border-b border-[var(--border-default)] sticky top-16 z-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex space-x-1 sm:space-x-3 no-scrollbar">
        <button class="tab-btn active inline-flex items-center gap-2 text-xs sm:text-sm whitespace-nowrap transition-colors" data-tab="dashboard">
          <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
          <span data-i18n="nav.dashboard">Dashboard</span>
        </button>

        <button class="tab-btn inline-flex items-center gap-2 text-xs sm:text-sm whitespace-nowrap transition-colors" data-tab="students" data-role="admin">
          <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          <span data-i18n="nav.students">Students</span>
        </button>

        <button class="tab-btn inline-flex items-center gap-2 text-xs sm:text-sm whitespace-nowrap transition-colors" data-tab="specializations">
          <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M6 6h10M6 10h10"/></svg>
          <span data-i18n="nav.specializations">Specializations</span>
        </button>

        <button class="tab-btn inline-flex items-center gap-2 text-xs sm:text-sm whitespace-nowrap transition-colors" data-tab="criteria">
          <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
          <span data-i18n="nav.criteria">Criteria</span>
        </button>

        <button class="tab-btn inline-flex items-center gap-2 text-xs sm:text-sm whitespace-nowrap transition-colors" data-tab="evaluations">
          <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>
          <span data-i18n="nav.evaluations">Evaluations</span>
        </button>

        <button class="tab-btn inline-flex items-center gap-2 text-xs sm:text-sm whitespace-nowrap transition-colors" data-tab="results">
          <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
          <span data-i18n="nav.results">Results</span>
        </button>
      </div>
    </nav>

    <!-- Main Content Panels Container -->
    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <!-- 1. Dashboard Tab Panel -->
      <section id="panel-dashboard" class="tab-panel">
        <div class="flex items-center justify-center py-16">
          <div class="spinner spinner--lg"></div>
        </div>
      </section>

      <!-- 2. Students Tab Panel -->
      <section id="panel-students" class="tab-panel hidden"></section>

      <!-- 3. Specializations Tab Panel -->
      <section id="panel-specializations" class="tab-panel hidden"></section>

      <!-- 4. Criteria Tab Panel -->
      <section id="panel-criteria" class="tab-panel hidden"></section>

      <!-- 5. Evaluations Tab Panel -->
      <section id="panel-evaluations" class="tab-panel hidden"></section>

      <!-- 6. Results Tab Panel -->
      <section id="panel-results" class="tab-panel hidden"></section>
    </main>

    <!-- Application Footer -->
    <footer class="border-t border-[var(--border-default)] bg-[var(--bg-secondary)] py-6 mt-auto">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
        <div>
          <span class="font-semibold text-[var(--text-secondary)]">University of Guelma</span> · Department of Computer Science · Module DSS (3rd Year ISIL)
        </div>
        <div class="flex items-center gap-4">
          <span>Weighted Sum Model (WSM)</span>
          <span>·</span>
          <span>© 2026 Academic Practical Project</span>
        </div>
      </div>
    </footer>
  </div>

  <!-- Modal Overlay Container -->
  <div id="modal-overlay" class="modal-overlay"></div>

  <!-- AI Support Chatbot Widget -->
  <div id="chatbot-widget" class="chatbot-widget no-print">
    <!-- Chat Window -->
    <section id="chatbot-window" class="chatbot-window" role="dialog" aria-label="DSS AI Assistant" aria-hidden="true">
      <header class="chatbot-header">
        <div class="chatbot-header__info">
          <div class="chatbot-avatar" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 8V4H8"/>
              <rect width="16" height="12" x="4" y="8" rx="2"/>
              <path d="M2 14h2"/>
              <path d="M20 14h2"/>
              <path d="M15 13v2"/>
              <path d="M9 13v2"/>
            </svg>
          </div>
          <div class="chatbot-header__titles">
            <h2 class="chatbot-header__title" data-i18n="chatbot.title">DSS Assistant</h2>
            <p class="chatbot-header__subtitle" data-i18n="chatbot.subtitle">Orientation &amp; Navigation Help</p>
          </div>
        </div>
        <div class="chatbot-header__actions">
          <button id="chatbot-clear" type="button" class="chatbot-icon-btn" data-i18n-title="chatbot.clear" title="Clear chat" aria-label="Clear chat">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
              <path d="M3 3v5h5"/>
            </svg>
          </button>
          <button id="chatbot-close" type="button" class="chatbot-icon-btn" data-i18n-title="chatbot.close" title="Close" aria-label="Close">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      </header>

      <div id="chatbot-messages" class="chatbot-messages" aria-live="polite"></div>

      <form id="chatbot-form" class="chatbot-input-bar" novalidate>
        <div class="chatbot-input-wrap">
          <textarea
            id="chatbot-input"
            class="chatbot-input"
            rows="1"
            maxlength="1000"
            data-i18n-placeholder="chatbot.placeholder"
            placeholder="Ask about specializations, WSM, or navigation..."
            aria-label="Chat message"
          ></textarea>
          <span id="chatbot-char-count" class="chatbot-char-count hidden">0/1000</span>
        </div>
        <button id="chatbot-send" type="submit" class="chatbot-send-btn" data-i18n-title="chatbot.send" title="Send message" aria-label="Send message" disabled>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"/>
            <polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </form>
    </section>

    <!-- Floating Chat Toggle Button -->
    <button id="chatbot-toggle" type="button" class="chatbot-toggle" aria-expanded="false" aria-controls="chatbot-window" data-i18n-title="chatbot.toggle_open" title="Open AI assistant" aria-label="Open AI assistant">
      <svg class="chatbot-toggle__icon chatbot-toggle__icon--chat" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
      </svg>
      <svg class="chatbot-toggle__icon chatbot-toggle__icon--close" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <line x1="18" y1="6" x2="6" y2="18"/>
        <line x1="6" y1="6" x2="18" y2="18"/>
      </svg>
    </button>
  </div>

  <!-- Toast Notification Container -->
  <div id="toast-container" class="toast-container"></div>

  <!-- Scripts -->
  <script src="assets/js/i18n.js"></script>
  <script src="assets/js/wsm.js"></script>
  <script src="assets/js/charts.js"></script>
  <script src="assets/js/auth.js"></script>
  <script src="assets/js/app.js"></script>
  <script src="assets/js/chatbot.js"></script>
</body>
</html>
