/* ============================================================
   DSS University — Main Application Controller
   ============================================================ */

const app = (() => {
  /* ----------------------------------------------------------
     State
  ---------------------------------------------------------- */
  let activeTab = 'dashboard';
  let studentsData = [];
  let specsData = [];
  let criteriaData = [];
  let evaluationsData = [];
  let selectedStudentId = null;
  let matrixViewMode = 'full'; // 'full' | 'raw' | 'normalized' | 'weighted'
  let whatIfWeights = null; // null = saved DB weights, or { [critId]: number }
  let serverResultCache = {}; // { [studentId]: wsmResult }
  let previewStudentIds = new Set();

  /* ----------------------------------------------------------
     SVG Icons (inline, hand-crafted)
  ---------------------------------------------------------- */
  const icons = {
    user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    email: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>`,
    trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>`,
    chart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
    trophy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
    globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`,
    logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
    chevron: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
    menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="18" x2="20" y2="18"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    alert: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    students: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    grid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
    clipboard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>`,
    star: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    printer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>`,
  };

  function icon(name, size = 16) {
    return `<span class="inline-flex" style="width:${size}px;height:${size}px">${icons[name] || ''}</span>`;
  }

  /* ----------------------------------------------------------
     API Helper
  ---------------------------------------------------------- */
  async function api(endpoint, method = 'GET', data = null) {
    const controller = new AbortController();
    const timeoutMs = endpoint.startsWith('chat.php') ? 30000 : 12000;
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    const options = {
      method,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      credentials: 'same-origin',
      signal: controller.signal,
    };

    if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
      options.body = JSON.stringify(data);
    }

    try {
      const response = await fetch(`api/${endpoint}`, options);
      const json = await response.json().catch(() => null);
      if (!response.ok) {
        const error = new Error(json?.message || `HTTP ${response.status}`);
        error.data = json;
        error.status = response.status;
        throw error;
      }
      return json;
    } catch (err) {
      if (err.name === 'AbortError') {
        const timeoutErr = new Error('Request timed out. Please check Apache/MySQL and try again.');
        timeoutErr.status = 408;
        throw timeoutErr;
      }
      console.warn(`API error [${endpoint}]:`, err.message);
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  /* ----------------------------------------------------------
     Toast Notification System
  ---------------------------------------------------------- */
  function showToast(message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toastIcons = {
      success: icons.check,
      error: icons.close,
      warning: icons.alert,
      info: icons.alert,
    };

    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.innerHTML = `
      <span class="toast__icon">${toastIcons[type] || toastIcons.info}</span>
      <span class="toast__message">${escapeHtml(message)}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('removing');
      toast.addEventListener('animationend', () => toast.remove());
    }, 4000);
  }

  /* ----------------------------------------------------------
     Theme Toggle
  ---------------------------------------------------------- */
  function initTheme() {
    const saved = localStorage.getItem('dss_theme');
    if (saved === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
    updateThemeIcon();
  }

  function toggleTheme() {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('dss_theme', isDark ? 'dark' : 'light');
    updateThemeIcon();
    // Refresh charts with new theme colors
    setTimeout(() => {
      if (activeTab === 'results') {
        renderResultsTab();
      }
    }, 100);
  }

  function updateThemeIcon() {
    const isDark = document.documentElement.classList.contains('dark');
    const btn = document.getElementById('btn-theme');
    if (btn) {
      btn.innerHTML = isDark ? icon('sun', 20) : icon('moon', 20);
    }
    const spThemeIcon = document.getElementById('sp-theme-icon');
    if (spThemeIcon) {
      spThemeIcon.textContent = isDark ? 'light_mode' : 'dark_mode';
    }
  }

  /* ----------------------------------------------------------
     Language Toggle
  ---------------------------------------------------------- */
  function initLanguage() {
    updateLangButtons();
    i18n.applyTranslations();
  }

  function toggleLanguage() {
    const current = i18n.getCurrentLanguage();
    const next = current === 'en' ? 'fr' : 'en';
    i18n.setLanguage(next);
    updateLangButtons();
    refreshLocalizedLabels();
    if (window.auth.isLoggedIn()) {
      renderActiveTab();
    }
  }

  function updateLangButtons() {
    const lang = i18n.getCurrentLanguage();
    const btnEn = document.getElementById('lang-en');
    const btnFr = document.getElementById('lang-fr');
    if (btnEn) btnEn.classList.toggle('text-[var(--accent-primary)]', lang === 'en');
    if (btnEn) btnEn.classList.toggle('font-bold', lang === 'en');
    if (btnFr) btnFr.classList.toggle('text-[var(--accent-primary)]', lang === 'fr');
    if (btnFr) btnFr.classList.toggle('font-bold', lang === 'fr');

    const spLang = document.getElementById('sp-lang');
    if (spLang) {
      spLang.textContent = lang === 'en' ? 'EN | FR' : 'FR | EN';
    }
  }

  /* ----------------------------------------------------------
     Tab Switching
  ---------------------------------------------------------- */
  function switchTab(tabName) {
    activeTab = tabName;

    // Update tab button states
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });

    // Show/hide panels
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('hidden', panel.id !== `panel-${tabName}`);
    });

    renderActiveTab();
  }

  function renderActiveTab() {
    switch (activeTab) {
      case 'dashboard':
        renderDashboardTab();
        break;
      case 'students':
        renderStudentsTab();
        break;
      case 'specializations':
        renderSpecsTab();
        break;
      case 'criteria':
        renderCriteriaTab();
        break;
      case 'evaluations':
        renderEvaluationsTab();
        break;
      case 'results':
        renderResultsTab();
        break;
    }
  }

  /* ----------------------------------------------------------
     Admin vs Student View
  ---------------------------------------------------------- */
  function applyRoleView() {
    const isAdmin = window.auth.isAdmin();
    document.querySelectorAll('[data-role="admin"]').forEach((el) => {
      el.classList.toggle('hidden', !isAdmin);
    });
    document.querySelectorAll('[data-role="student"]').forEach((el) => {
      el.classList.toggle('hidden', isAdmin);
    });

    // Update header user info
    const user = window.auth.getUser();
    const userNameEl = document.getElementById('header-username');
    const roleBadgeEl = document.getElementById('header-role-badge');

    if (userNameEl && user) {
      userNameEl.textContent = user.fullname || user.username;
    }
    if (roleBadgeEl && user) {
      const roleKey = isAdmin ? 'header.role_admin' : 'header.role_student';
      roleBadgeEl.textContent = i18n.t(roleKey);
      roleBadgeEl.className = `text-xs px-2 py-0.5 rounded-full font-medium ${
        isAdmin ? 'badge-soft-primary' : 'badge-soft-success'
      }`;
    }

    // Hide certain tabs for students
    const adminTabs = ['students'];
    adminTabs.forEach((tab) => {
      const tabBtn = document.querySelector(`.tab-btn[data-tab="${tab}"]`);
      if (tabBtn) tabBtn.classList.toggle('hidden', !isAdmin);
    });
  }

  /* ----------------------------------------------------------
     Data Loading
  ---------------------------------------------------------- */
  async function loadAllData() {
    try {
      const user = window.auth.getUser();
      const isAdmin = window.auth.isAdmin();
      const currentStudentId = !isAdmin ? (user?.student_id || null) : selectedStudentId;
      const lang = i18n.getCurrentLanguage();

      const promises = [
        api('students.php'),
        api('specializations.php'),
        api('criteria.php'),
      ];

      if (currentStudentId) {
        promises.push(api(`evaluations.php?student_id=${currentStudentId}`));
      }

      const results = await Promise.allSettled(promises);
      const [studentsRes, specsRes, criteriaRes, evalsRes] = results;

      if (studentsRes.status === 'fulfilled' && studentsRes.value?.data) {
        studentsData = studentsRes.value.data.map((st) => ({
          ...st,
          id: Number(st.id),
          fullname: st.fullname || (st.first_name ? `${st.first_name} ${st.last_name}` : st.username),
          role: st.role || 'student',
        }));
      } else {
        studentsData = getDemoStudents();
      }

      if (specsRes.status === 'fulfilled' && specsRes.value?.data) {
        specsData = specsRes.value.data.map((s) => ({
          ...s,
          id: Number(s.id),
          name: lang === 'fr' ? (s.name_fr || s.name_en || s.name) : (s.name_en || s.name_fr || s.name),
          description: lang === 'fr' ? (s.description_fr || s.description_en || s.description) : (s.description_en || s.description_fr || s.description),
        }));
      } else {
        specsData = getDemoSpecs();
      }

      if (criteriaRes.status === 'fulfilled' && criteriaRes.value?.data) {
        criteriaData = criteriaRes.value.data.map((c) => ({
          ...c,
          id: Number(c.id),
          name: lang === 'fr' ? (c.name_fr || c.name_en || c.name) : (c.name_en || c.name_fr || c.name),
          weight: parseFloat(c.weight),
        }));
      } else {
        criteriaData = getDemoCriteria();
      }

      if (evalsRes && evalsRes.status === 'fulfilled' && evalsRes.value?.data) {
        const matrixList = evalsRes.value.data.evaluations || [];
        const flat = [];
        matrixList.forEach((item) => {
          if (Array.isArray(item.scores)) {
            item.scores.forEach((sc) => {
              flat.push({
                student_id: Number(currentStudentId),
                specialization_id: Number(item.specialization_id),
                criterion_id: Number(sc.criterion_id),
                score: Number(sc.score),
              });
            });
          }
        });
        evaluationsData = evaluationsData.filter((e) => Number(e.student_id) !== Number(currentStudentId));
        evaluationsData.push(...flat);
      }

      // Clear cached server WSM calculations when base data reloads
      serverResultCache = {};
    } catch {
      studentsData = getDemoStudents();
      specsData = getDemoSpecs();
      criteriaData = getDemoCriteria();
      evaluationsData = [];
      serverResultCache = {};
    }
  }

  /* ----------------------------------------------------------
     Demo Data (fallback when API is unavailable)
  ---------------------------------------------------------- */
  async function loadStudentEvaluations(studentId) {
    if (!studentId) return;
    try {
      const evalsRes = await api(`evaluations.php?student_id=${studentId}`);
      if (evalsRes?.data) {
        const matrixList = evalsRes.data.evaluations || [];
        const flat = [];
        matrixList.forEach((item) => {
          if (Array.isArray(item.scores)) {
            item.scores.forEach((sc) => {
              flat.push({
                student_id: Number(studentId),
                specialization_id: Number(item.specialization_id),
                criterion_id: Number(sc.criterion_id),
                score: Number(sc.score),
              });
            });
          }
        });
        evaluationsData = evaluationsData.filter((e) => Number(e.student_id) !== Number(studentId));
        evaluationsData.push(...flat);
      }
    } catch {
      // Keep existing evaluationsData if student has none yet
    }
  }

  function getDemoStudents() {
    return [
      { id: 1, username: 'ahmed', fullname: 'Ahmed Benali', email: 'ahmed@univ.dz', role: 'student' },
      { id: 2, username: 'sara', fullname: 'Sara Khelifi', email: 'sara@univ.dz', role: 'student' },
      { id: 3, username: 'karim', fullname: 'Karim Boudiaf', email: 'karim@univ.dz', role: 'student' },
    ];
  }

  function getDemoSpecs() {
    return [
      { id: 1, code: 'P1', name_en: 'Artificial Intelligence', name_fr: 'Intelligence Artificielle', name: i18n.t('specs.ai'), description_en: i18n.t('specs.ai_desc'), description_fr: i18n.t('specs.ai_desc'), description: i18n.t('specs.ai_desc') },
      { id: 2, code: 'P2', name_en: 'Cybersecurity', name_fr: 'Cybersécurité', name: i18n.t('specs.cybersecurity'), description_en: i18n.t('specs.cybersecurity_desc'), description_fr: i18n.t('specs.cybersecurity_desc'), description: i18n.t('specs.cybersecurity_desc') },
      { id: 3, code: 'P3', name_en: 'Data Science', name_fr: 'Science des Données', name: i18n.t('specs.data_science'), description_en: i18n.t('specs.data_science_desc'), description_fr: i18n.t('specs.data_science_desc'), description: i18n.t('specs.data_science_desc') },
      { id: 4, code: 'P4', name_en: 'Information Systems and Software Engineering', name_fr: "Ingénierie des Systèmes d'Information et du Logiciel", name: i18n.t('specs.isse'), description_en: i18n.t('specs.isse_desc'), description_fr: i18n.t('specs.isse_desc'), description: i18n.t('specs.isse_desc') },
    ];
  }

  function getDemoCriteria() {
    return [
      { id: 1, name_en: 'Programming', name_fr: 'Programmation', name: i18n.t('criteria.programming'), type: 'maximize', weight: 0.20 },
      { id: 2, name_en: 'Mathematics', name_fr: 'Mathématiques', name: i18n.t('criteria.mathematics'), type: 'maximize', weight: 0.15 },
      { id: 3, name_en: 'Alignment with Student Competencies', name_fr: 'Adéquation aux Compétences', name: i18n.t('criteria.competency'), type: 'maximize', weight: 0.20 },
      { id: 4, name_en: 'Career Opportunities', name_fr: 'Opportunités de Carrière', name: i18n.t('criteria.career'), type: 'maximize', weight: 0.20 },
      { id: 5, name_en: 'Difficulty', name_fr: 'Difficulté', name: i18n.t('criteria.difficulty'), type: 'minimize', weight: 0.10 },
      { id: 6, name_en: 'Personal Interest', name_fr: 'Intérêt Personnel', name: i18n.t('criteria.interest'), type: 'maximize', weight: 0.15 },
    ];
  }

  /* ----------------------------------------------------------
     Dashboard Tab
  ---------------------------------------------------------- */
  function renderDashboardTab() {
    const panel = document.getElementById('panel-dashboard');
    if (!panel) return;

    const user = window.auth.getUser();
    const isAdmin = window.auth.isAdmin();
    const targetStudentId = isAdmin ? selectedStudentId : (user?.student_id || user?.id);
    const relevantEvals = targetStudentId
      ? evaluationsData.filter((e) => Number(e.student_id) === Number(targetStudentId))
      : evaluationsData;
    const completedEvals = relevantEvals.length;
    const totalPossible = specsData.length * criteriaData.length;
    const avgScore =
      relevantEvals.length > 0
        ? (relevantEvals.reduce((sum, e) => sum + Number(e.score || 0), 0) / relevantEvals.length).toFixed(1)
        : '—';

    panel.innerHTML = `
      <div class="mb-8">
        <h2 class="text-2xl font-semibold mb-1" data-i18n="dashboard.title">${i18n.t('dashboard.title')}</h2>
        <p class="text-[var(--text-secondary)]">
          <span data-i18n="dashboard.welcome">${i18n.t('dashboard.welcome')}</span>, ${escapeHtml(user?.fullname || user?.username || '')}
        </p>
      </div>

      <!-- Simon's 4-Phase Decision-Making Process Guide -->
      <section class="bg-[var(--bg-secondary)] border border-[var(--border-default)] rounded-xl p-5 mb-8">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 class="text-base font-semibold" data-i18n="simon.title">${i18n.t('simon.title')}</h3>
            <p class="text-xs text-[var(--text-secondary)] mt-0.5" data-i18n="simon.subtitle">${i18n.t('simon.subtitle')}</p>
          </div>
          <span class="text-[11px] font-mono px-2.5 py-1 rounded-full badge-soft-primary self-start sm:self-auto">DSS · Simon (1960)</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button type="button" data-action="go-tab" data-tab-target="specializations" class="simon-step text-left p-3.5 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-default)]">
            <div class="text-xs font-semibold text-[var(--accent-primary)] mb-1">${i18n.t('simon.phase1')}</div>
            <p class="text-xs text-[var(--text-secondary)] leading-relaxed">${i18n.t('simon.phase1_desc')}</p>
          </button>
          <button type="button" data-action="go-tab" data-tab-target="evaluations" class="simon-step text-left p-3.5 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-default)]">
            <div class="text-xs font-semibold text-[var(--accent-info)] mb-1">${i18n.t('simon.phase2')}</div>
            <p class="text-xs text-[var(--text-secondary)] leading-relaxed">${i18n.t('simon.phase2_desc')}</p>
          </button>
          <button type="button" data-action="go-tab" data-tab-target="results" class="simon-step text-left p-3.5 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-default)]">
            <div class="text-xs font-semibold text-[var(--accent-warning)] mb-1">${i18n.t('simon.phase3')}</div>
            <p class="text-xs text-[var(--text-secondary)] leading-relaxed">${i18n.t('simon.phase3_desc')}</p>
          </button>
          <button type="button" data-action="go-tab" data-tab-target="results" class="simon-step text-left p-3.5 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-default)]">
            <div class="text-xs font-semibold text-[var(--accent-success)] mb-1">${i18n.t('simon.phase4')}</div>
            <p class="text-xs text-[var(--text-secondary)] leading-relaxed">${i18n.t('simon.phase4_desc')}</p>
          </button>
        </div>
      </section>

      <!-- Overview Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        ${overviewCard(icon('students', 24), i18n.t('dashboard.total_students'), studentsData.length, 'var(--accent-primary)', 'dashboard.total_students')}
        ${overviewCard(icon('grid', 24), i18n.t('dashboard.total_specs'), specsData.length, 'var(--chart-2)', 'dashboard.total_specs')}
        ${overviewCard(icon('clipboard', 24), i18n.t('dashboard.total_criteria'), criteriaData.length, 'var(--chart-3)', 'dashboard.total_criteria')}
        ${overviewCard(icon('chart', 24), i18n.t('dashboard.evaluations_done'), `${completedEvals}`, 'var(--chart-4)', 'dashboard.evaluations_done')}
      </div>

      <!-- Quick Stats & Architecture -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <section class="bg-[var(--bg-secondary)] border border-[var(--border-default)] rounded-xl p-6">
          <h3 class="text-lg font-semibold mb-4" data-i18n="dashboard.quick_stats">${i18n.t('dashboard.quick_stats')}</h3>
          <div class="space-y-4">
            <div class="flex justify-between items-center">
              <span class="text-[var(--text-secondary)]" data-i18n="dashboard.avg_score">${i18n.t('dashboard.avg_score')}</span>
              <span class="font-mono text-lg font-semibold">${avgScore}</span>
            </div>
            <div class="flex justify-between items-center">
              <span class="text-[var(--text-secondary)]" data-i18n="dashboard.evaluations_done">${i18n.t('dashboard.evaluations_done')}</span>
              <span class="font-mono text-lg font-semibold">${completedEvals} / ${totalPossible}</span>
            </div>
            <div class="w-full bg-[var(--bg-tertiary)] rounded-full h-2 mt-2">
              <div class="h-2 rounded-full bg-[var(--accent-primary)] transition-all" style="width: ${totalPossible > 0 ? Math.min(100, (completedEvals / totalPossible) * 100) : 0}%"></div>
            </div>
          </div>
        </section>

        <section class="bg-[var(--bg-secondary)] border border-[var(--border-default)] rounded-xl p-6">
          <h3 class="text-lg font-semibold mb-4" data-i18n="dashboard.total_specs">${i18n.t('dashboard.total_specs')}</h3>
          <div class="space-y-3">
            ${specsData
              .map(
                (s, i) => `
              <div class="flex items-center gap-3">
                <span class="w-3 h-3 rounded-full" style="background: var(--chart-${(i % 4) + 1})"></span>
                <span class="flex-1 text-sm">${escapeHtml(s.name)}</span>
                <span class="text-xs text-[var(--text-muted)] font-mono">${escapeHtml(s.code)}</span>
              </div>
            `
              )
              .join('')}
          </div>
        </section>
      </div>

      <!-- 3-Component DSS Architecture Card -->
      <section class="bg-[var(--bg-secondary)] border border-[var(--border-default)] rounded-xl p-5">
        <h3 class="text-sm font-semibold mb-3" data-i18n="dashboard.arch_title">${i18n.t('dashboard.arch_title')}</h3>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-[var(--text-secondary)]">
          <div class="p-3 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-default)]">${i18n.t('dashboard.arch_info')}</div>
          <div class="p-3 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-default)]">${i18n.t('dashboard.arch_model')}</div>
          <div class="p-3 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-default)]">${i18n.t('dashboard.arch_hmi')}</div>
        </div>
      </section>
    `;
  }

  function overviewCard(iconHtml, label, value, color, i18nKey) {
    return `
      <div class="bg-[var(--bg-secondary)] border border-[var(--border-default)] rounded-xl p-5 flex items-center gap-4">
        <div class="w-12 h-12 rounded-lg flex items-center justify-center icon-box-soft" style="--box-color: ${color}">
          ${iconHtml}
        </div>
        <div>
          <p class="text-2xl font-bold font-mono">${value}</p>
          <p class="text-sm text-[var(--text-muted)]" data-i18n="${i18nKey}">${escapeHtml(label)}</p>
        </div>
      </div>
    `;
  }

  /* ----------------------------------------------------------
     Students Tab
  ---------------------------------------------------------- */
  function renderStudentsTab() {
    const panel = document.getElementById('panel-students');
    if (!panel) return;

    const isAdmin = window.auth.isAdmin();

    if (!isAdmin) {
      // Student view: show own profile
      const user = window.auth.getUser();
      panel.innerHTML = `
        <div class="mb-6">
          <h2 class="text-2xl font-semibold" data-i18n="students.my_profile">${i18n.t('students.my_profile')}</h2>
        </div>
        <div class="bg-[var(--bg-secondary)] border border-[var(--border-default)] rounded-xl p-6 max-w-lg">
          <div class="space-y-4">
            <div class="flex items-center gap-4">
              <div class="w-16 h-16 rounded-full badge-soft-primary flex items-center justify-center">
                ${icon('user', 28)}
              </div>
              <div>
                <p class="text-lg font-semibold">${escapeHtml(user?.fullname || '')}</p>
                <p class="text-sm text-[var(--text-muted)]">@${escapeHtml(user?.username || '')}</p>
              </div>
            </div>
            <div class="border-t border-[var(--border-default)] pt-4 space-y-3">
              <div class="flex items-center gap-3">
                ${icon('email', 16)}
                <span class="text-sm text-[var(--text-secondary)]">${escapeHtml(user?.email || '')}</span>
              </div>
            </div>
          </div>
        </div>
      `;
      return;
    }

    panel.innerHTML = `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h2 class="text-2xl font-semibold" data-i18n="students.title">${i18n.t('students.title')}</h2>
        <button data-action="add-student" data-role="admin" class="inline-flex items-center gap-2 px-4 py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-lg text-sm font-medium transition-colors">
          ${icon('plus', 16)}
          <span data-i18n="students.add">${i18n.t('students.add')}</span>
        </button>
      </div>

      ${
        studentsData.length === 0
          ? emptyState(i18n.t('common.no_data'))
          : `
        <div class="data-table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th data-i18n="students.id">${i18n.t('students.id')}</th>
                <th data-i18n="students.username">${i18n.t('students.username')}</th>
                <th data-i18n="students.fullname">${i18n.t('students.fullname')}</th>
                <th data-i18n="students.email">${i18n.t('students.email')}</th>
                <th data-i18n="students.role">${i18n.t('students.role')}</th>
                <th data-i18n="students.actions">${i18n.t('students.actions')}</th>
              </tr>
            </thead>
            <tbody>
              ${studentsData
                .map(
                  (s) => `
                <tr>
                  <td class="font-mono text-xs">${s.id}</td>
                  <td class="font-medium">${escapeHtml(s.username)}</td>
                  <td>${escapeHtml(s.fullname)}</td>
                  <td class="text-[var(--text-secondary)]">${escapeHtml(s.email)}</td>
                  <td>
                    <span class="text-xs px-2 py-0.5 rounded-full ${
                      s.role === 'admin' ? 'badge-soft-primary' : 'badge-soft-success'
                    }">${escapeHtml(s.role)}</span>
                  </td>
                  <td>
                    <div class="flex items-center gap-1">
                      <button data-action="edit-student" data-id="${s.id}" class="p-1.5 rounded-md hover:bg-[var(--bg-tertiary)] text-[var(--text-muted)] hover:text-[var(--accent-primary)] transition-colors" title="${i18n.t('common.edit')}">
                        ${icon('edit', 14)}
                      </button>
                      <button data-action="delete-student" data-id="${s.id}" class="p-1.5 rounded-md hover:bg-[var(--bg-tertiary)] text-[var(--text-muted)] hover:text-[var(--accent-danger)] transition-colors" title="${i18n.t('common.delete')}">
                        ${icon('trash', 14)}
                      </button>
                    </div>
                  </td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      `
      }
    `;
  }

  /* ----------------------------------------------------------
     Specializations Tab
  ---------------------------------------------------------- */
  function renderSpecsTab() {
    const panel = document.getElementById('panel-specializations');
    if (!panel) return;

    const isAdmin = window.auth.isAdmin();

    panel.innerHTML = `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h2 class="text-2xl font-semibold" data-i18n="specs.title">${i18n.t('specs.title')}</h2>
        ${
          isAdmin
            ? `<button data-action="add-spec" class="inline-flex items-center gap-2 px-4 py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-lg text-sm font-medium transition-colors">
            ${icon('plus', 16)}
            <span data-i18n="specs.add">${i18n.t('specs.add')}</span>
          </button>`
            : ''
        }
      </div>

      ${
        specsData.length === 0
          ? emptyState(i18n.t('common.no_data'))
          : `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${specsData
            .map(
              (s, i) => `
            <div class="bg-[var(--bg-secondary)] border border-[var(--border-default)] rounded-xl p-5 hover:border-[var(--border-active)] transition-colors">
              <div class="flex items-start justify-between mb-3">
                <div class="flex items-center gap-3">
                  <span class="w-3 h-3 rounded-full" style="background: var(--chart-${(i % 4) + 1})"></span>
                  <h3 class="font-semibold">${escapeHtml(s.name)}</h3>
                </div>
                <span class="text-xs font-mono text-[var(--text-muted)] bg-[var(--bg-tertiary)] px-2 py-0.5 rounded">${escapeHtml(s.code)}</span>
              </div>
              <p class="text-sm text-[var(--text-secondary)] mb-4">${escapeHtml(s.description || '')}</p>
              ${
                isAdmin
                  ? `
                <div class="flex items-center gap-2 pt-3 border-t border-[var(--border-default)]">
                  <button data-action="edit-spec" data-id="${s.id}" class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md hover:bg-[var(--bg-tertiary)] text-[var(--text-muted)] hover:text-[var(--accent-primary)] transition-colors">
                    ${icon('edit', 12)} <span data-i18n="common.edit">${i18n.t('common.edit')}</span>
                  </button>
                  <button data-action="delete-spec" data-id="${s.id}" class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md hover:bg-[var(--bg-tertiary)] text-[var(--text-muted)] hover:text-[var(--accent-danger)] transition-colors">
                    ${icon('trash', 12)} <span data-i18n="common.delete">${i18n.t('common.delete')}</span>
                  </button>
                </div>
              `
                  : ''
              }
            </div>
          `
            )
            .join('')}
        </div>
      `
      }
    `;
  }

  /* ----------------------------------------------------------
     Criteria Tab
  ---------------------------------------------------------- */
  function renderCriteriaTab() {
    const panel = document.getElementById('panel-criteria');
    if (!panel) return;

    const isAdmin = window.auth.isAdmin();
    const totalWeight = criteriaData.reduce((sum, c) => sum + Number(c.weight || 0), 0);
    const isValidSum = Math.abs(totalWeight - 1.0) <= 0.001;

    panel.innerHTML = `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <h2 class="text-2xl font-semibold" data-i18n="criteria.title">${i18n.t('criteria.title')}</h2>
        <div class="flex flex-wrap items-center gap-2">
          ${
            isAdmin && !isValidSum && criteriaData.length > 0
              ? `<button data-action="normalize-weights" class="inline-flex items-center gap-2 px-3.5 py-2 bg-[var(--bg-tertiary)] hover:bg-[var(--border-default)] text-[var(--accent-warning)] border border-[var(--border-default)] rounded-lg text-sm font-medium transition-colors">
                  <span>⚖</span>
                  <span data-i18n="criteria.normalize_btn">${i18n.t('criteria.normalize_btn')}</span>
                </button>`
              : ''
          }
          ${
            isAdmin
              ? `<button data-action="add-criterion" class="inline-flex items-center gap-2 px-4 py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-lg text-sm font-medium transition-colors">
              ${icon('plus', 16)}
              <span data-i18n="criteria.add">${i18n.t('criteria.add')}</span>
            </button>`
              : ''
          }
        </div>
      </div>

      ${
        criteriaData.length > 0
          ? `<div class="mb-5 p-3.5 rounded-xl border ${isValidSum ? 'border-[var(--border-default)] bg-[var(--bg-secondary)]' : 'tie-banner'} flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-2.5 text-sm">
                <span class="text-[var(--text-secondary)]" data-i18n="criteria.weight_sum">${i18n.t('criteria.weight_sum')}:</span>
                <span class="font-mono font-bold text-base">${totalWeight.toFixed(2)}</span>
              </div>
              <span class="text-xs px-2.5 py-1 rounded-full font-medium ${isValidSum ? 'badge-soft-success' : 'badge-soft-warning'}">
                ${isValidSum ? i18n.t('criteria.weight_valid') : i18n.t('criteria.weight_invalid')}
              </span>
            </div>`
          : ''
      }

      ${
        criteriaData.length === 0
          ? emptyState(i18n.t('common.no_data'))
          : `
        <div class="data-table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th data-i18n="criteria.id">${i18n.t('criteria.id')}</th>
                <th data-i18n="criteria.name">${i18n.t('criteria.name')}</th>
                <th data-i18n="criteria.type">${i18n.t('criteria.type')}</th>
                <th data-i18n="criteria.weight">${i18n.t('criteria.weight')}</th>
                ${isAdmin ? `<th data-i18n="criteria.actions">${i18n.t('criteria.actions')}</th>` : ''}
              </tr>
            </thead>
            <tbody>
              ${criteriaData
                .map(
                  (c) => `
                <tr>
                  <td class="font-mono text-xs">${c.id}</td>
                  <td class="font-medium">${escapeHtml(c.name)}</td>
                  <td>
                    <span class="text-xs px-2 py-0.5 rounded-full ${
                      c.type === 'maximize' ? 'badge-soft-success' : 'badge-soft-warning'
                    }">
                      ${c.type === 'maximize' ? '↑' : '↓'} ${i18n.t(`criteria.${c.type}`)}
                    </span>
                  </td>
                  <td class="font-mono">${Number(c.weight).toFixed(2)}</td>
                  ${
                    isAdmin
                      ? `
                    <td>
                      <div class="flex items-center gap-1">
                        <button data-action="edit-criterion" data-id="${c.id}" class="p-1.5 rounded-md hover:bg-[var(--bg-tertiary)] text-[var(--text-muted)] hover:text-[var(--accent-primary)] transition-colors">
                          ${icon('edit', 14)}
                        </button>
                        <button data-action="delete-criterion" data-id="${c.id}" class="p-1.5 rounded-md hover:bg-[var(--bg-tertiary)] text-[var(--text-muted)] hover:text-[var(--accent-danger)] transition-colors">
                          ${icon('trash', 14)}
                        </button>
                      </div>
                    </td>
                  `
                      : ''
                  }
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      `
      }
    `;
  }

  /* ----------------------------------------------------------
     Evaluations Tab
  ---------------------------------------------------------- */
  async function renderEvaluationsTab() {
    const panel = document.getElementById('panel-evaluations');
    if (!panel) return;

    const isAdmin = window.auth.isAdmin();
    const user = window.auth.getUser();
    const studentsList = isAdmin ? studentsData.filter((s) => s.role === 'student') : [user];
    const currentSid = isAdmin ? selectedStudentId : (user?.student_id || user?.id);

    panel.innerHTML = `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h2 class="text-2xl font-semibold" data-i18n="eval.title">${i18n.t('eval.title')}</h2>
        <p class="text-sm text-[var(--text-muted)]" data-i18n="eval.score_hint">${i18n.t('eval.score_hint')}</p>
      </div>

      ${
        isAdmin
          ? `
        <div class="mb-6">
          <label class="block text-sm font-medium mb-2 text-[var(--text-secondary)]" data-i18n="eval.select_student">${i18n.t('eval.select_student')}</label>
          <select id="eval-student-select" class="w-full max-w-xs px-3 py-2 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-[var(--text-primary)] text-sm focus:border-[var(--accent-primary)] focus:outline-none">
            <option value="">— ${i18n.t('eval.select_student')} —</option>
            ${studentsList.map((s) => `<option value="${s.id}" ${Number(s.id) === Number(currentSid) ? 'selected' : ''}>${escapeHtml(s.fullname || s.username)}</option>`).join('')}
          </select>
        </div>
      `
          : ''
      }

      <div id="eval-matrix-container">
        ${
          currentSid
            ? `<div class="flex items-center justify-center py-12"><span class="spinner spinner--lg"></span></div>`
            : `<div class="empty-state">
              ${icons.clipboard}
              <p data-i18n="eval.no_student">${i18n.t('eval.no_student')}</p>
            </div>`
        }
      </div>
    `;

    const select = document.getElementById('eval-student-select');
    if (select) {
      select.addEventListener('change', async () => {
        const container = document.getElementById('eval-matrix-container');
        if (select.value) {
          const sid = Number(select.value);
          selectedStudentId = sid;
          showLoading(container);
          await loadStudentEvaluations(sid);
          container.innerHTML = buildEvaluationMatrix(sid);
          attachScoreInputListeners();
        } else {
          selectedStudentId = null;
          container.innerHTML = `<div class="empty-state">${icons.clipboard}<p data-i18n="eval.no_student">${i18n.t('eval.no_student')}</p></div>`;
        }
      });
    }

    if (currentSid) {
      if (!previewStudentIds.has(Number(currentSid))) {
        await loadStudentEvaluations(Number(currentSid));
      }
      const container = document.getElementById('eval-matrix-container');
      if (container) {
        container.innerHTML = buildEvaluationMatrix(currentSid);
        attachScoreInputListeners();
      }
    }
  }

  function buildEvaluationMatrix(studentId) {
    if (!specsData.length || !criteriaData.length) {
      return emptyState(i18n.t('common.no_data'));
    }

    const evalLookup = {};
    evaluationsData
      .filter((e) => Number(e.student_id) === Number(studentId))
      .forEach((e) => {
        evalLookup[`${e.specialization_id}_${e.criterion_id}`] = e.score;
      });

    return `
      <div class="data-table-wrapper eval-matrix">
        <table class="data-table">
          <thead>
            <tr>
              <th data-i18n="eval.specialization">${i18n.t('eval.specialization')}</th>
              ${criteriaData
                .map(
                  (c) => `<th class="text-center">
                    <div>${escapeHtml(c.name)}</div>
                    <div class="text-[10px] font-normal mt-0.5 text-[var(--text-muted)]">
                      ${c.type === 'maximize' ? '↑ Max' : '↓ Min'} · w=${Number(c.weight).toFixed(2)}
                    </div>
                  </th>`
                )
                .join('')}
            </tr>
          </thead>
          <tbody>
            ${specsData
              .map(
                (s) => `
              <tr>
                <td class="font-medium spec-cell">
                  <div class="flex items-center gap-2">
                    <span class="text-[11px] font-mono px-1.5 py-0.5 rounded bg-[var(--bg-tertiary)] text-[var(--text-muted)] shrink-0">${escapeHtml(s.code)}</span>
                    <span>${escapeHtml(s.name)}</span>
                  </div>
                </td>
                ${criteriaData
                  .map((c) => {
                    const key = `${s.id}_${c.id}`;
                    const value = evalLookup[key] ?? '';
                    return `
                    <td class="text-center">
                      <input type="number" min="1" max="10" step="0.01"
                        data-spec-id="${s.id}" data-crit-id="${c.id}"
                        value="${value}"
                        class="eval-score-input"
                        aria-label="${escapeHtml(s.name)} - ${escapeHtml(c.name)}">
                    </td>
                  `;
                  })
                  .join('')}
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3 mt-6">
        <button data-action="reset-evaluations" data-student-id="${studentId}" class="inline-flex items-center gap-2 px-3.5 py-2 bg-[var(--bg-secondary)] hover:bg-[var(--bg-tertiary)] text-[var(--accent-danger)] rounded-lg text-sm font-medium transition-colors border border-[var(--border-default)]">
          ${icon('trash', 15)}
          <span data-i18n="eval.reset">${i18n.t('eval.reset')}</span>
        </button>
        <div class="flex items-center gap-3">
          <button data-action="preview-results" class="inline-flex items-center gap-2 px-4 py-2 bg-[var(--bg-tertiary)] hover:bg-[var(--border-default)] text-[var(--text-primary)] rounded-lg text-sm font-medium transition-colors border border-[var(--border-default)]">
            ${icon('chart', 16)}
            <span data-i18n="eval.preview">${i18n.t('eval.preview')}</span>
          </button>
          <button data-action="save-evaluations" data-student-id="${studentId}" class="inline-flex items-center gap-2 px-5 py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-lg text-sm font-medium transition-colors">
            ${icon('check', 16)}
            <span data-i18n="eval.save">${i18n.t('eval.save')}</span>
          </button>
        </div>
      </div>
    `;
  }

  function attachScoreInputListeners() {
    document.querySelectorAll('.eval-score-input').forEach((input) => {
      input.addEventListener('input', () => {
        const val = parseFloat(input.value);
        input.classList.remove('score-low-input', 'score-mid-input', 'score-high-input');
        if (val >= 1 && val < 4) input.classList.add('score-low-input');
        else if (val >= 4 && val < 7) input.classList.add('score-mid-input');
        else if (val >= 7 && val <= 10) input.classList.add('score-high-input');
      });
      input.dispatchEvent(new Event('input'));
    });
  }

  function collectEvaluations(studentId) {
    const inputs = document.querySelectorAll('.eval-score-input');
    const evals = [];
    let valid = true;

    inputs.forEach((input) => {
      const val = parseFloat(input.value);
      if (Number.isNaN(val) || val < 1 || val > 10) {
        valid = false;
        input.classList.add('score-low-input');
      } else {
        evals.push({
          student_id: Number(studentId),
          specialization_id: Number(input.dataset.specId),
          criterion_id: Number(input.dataset.critId),
          score: Math.round(val * 100) / 100,
        });
      }
    });

    return { valid, evaluations: evals };
  }

  /* ----------------------------------------------------------
     Results Tab (Official WSM + What-If + Transparent Matrix)
  ---------------------------------------------------------- */
  async function loadOfficialWsmResult(studentId) {
    if (!studentId || previewStudentIds.has(Number(studentId))) return null;
    try {
      const res = await api(`calculate.php?student_id=${Number(studentId)}`);
      if (res?.success && res.data) {
        const converted = window.wsm.fromApiResult(res.data, i18n.getCurrentLanguage());
        serverResultCache[Number(studentId)] = converted;
        return converted;
      }
    } catch {
      // Fallback to client WSM if offline or no DB evaluations
    }
    return null;
  }

  async function renderResultsTab() {
    const panel = document.getElementById('panel-results');
    if (!panel) return;

    const isAdmin = window.auth.isAdmin();
    const user = window.auth.getUser();
    const studentsList = isAdmin ? studentsData.filter((s) => s.role === 'student') : [user];
    const currentSid = isAdmin ? selectedStudentId : (user?.student_id || user?.id);

    panel.innerHTML = `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h2 class="text-2xl font-semibold" data-i18n="results.title">${i18n.t('results.title')}</h2>
        <button data-action="export-dossier" class="inline-flex items-center gap-2 px-4 py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-lg text-sm font-medium transition-colors shadow-sm">
          ${icon('printer', 16)}
          <span data-i18n="results.export_report">${i18n.t('results.export_report')}</span>
        </button>
      </div>

      ${
        isAdmin
          ? `
        <div class="mb-6">
          <label class="block text-sm font-medium mb-2 text-[var(--text-secondary)]" data-i18n="results.select_student">${i18n.t('results.select_student')}</label>
          <select id="results-student-select" class="w-full max-w-xs px-3 py-2 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-[var(--text-primary)] text-sm focus:border-[var(--accent-primary)] focus:outline-none">
            <option value="">— ${i18n.t('results.select_student')} —</option>
            ${studentsList.map((s) => `<option value="${s.id}" ${Number(s.id) === Number(currentSid) ? 'selected' : ''}>${escapeHtml(s.fullname || s.username)}</option>`).join('')}
          </select>
        </div>
      `
          : ''
      }

      <div id="results-content">
        ${currentSid ? `<div class="flex items-center justify-center py-12"><span class="spinner spinner--lg"></span></div>` : `<div class="empty-state">${icons.chart}<p data-i18n="results.no_data">${i18n.t('results.no_data')}</p></div>`}
      </div>
    `;

    const select = document.getElementById('results-student-select');
    if (select) {
      select.addEventListener('change', async () => {
        const container = document.getElementById('results-content');
        if (select.value) {
          const sid = Number(select.value);
          selectedStudentId = sid;
          whatIfWeights = null;
          showLoading(container);
          await loadStudentEvaluations(sid);
          await loadOfficialWsmResult(sid);
          renderResultsView(sid);
        } else {
          selectedStudentId = null;
          container.innerHTML = `<div class="empty-state">${icons.chart}<p data-i18n="results.no_data">${i18n.t('results.no_data')}</p></div>`;
        }
      });
    }

    if (currentSid) {
      if (!previewStudentIds.has(Number(currentSid))) {
        await loadStudentEvaluations(Number(currentSid));
      }
      await loadOfficialWsmResult(currentSid);
      renderResultsView(currentSid);
    }
  }

  function getActiveResultForStudent(studentId) {
    const sid = Number(studentId);
    if (whatIfWeights === null && serverResultCache[sid] && !previewStudentIds.has(sid)) {
      return serverResultCache[sid];
    }

    const studentEvals = evaluationsData.filter((e) => Number(e.student_id) === sid);
    if (studentEvals.length === 0) return null;

    if (whatIfWeights !== null) {
      return window.wsm.calculateWSM(studentEvals, criteriaData, specsData, whatIfWeights);
    }

    return window.wsm.calculateWSM(studentEvals, criteriaData, specsData);
  }

  function renderResultsView(studentId) {
    const container = document.getElementById('results-content');
    if (!container) return;

    const result = getActiveResultForStudent(studentId);
    if (!result || !result.ranked.length) {
      container.innerHTML = `<div class="empty-state">${icons.chart}<p data-i18n="results.no_data">${i18n.t('results.no_data')}</p></div>`;
      return;
    }

    container.innerHTML = `
      <div id="results-dynamic-output">${buildDynamicResultsHtml(result)}</div>
      ${buildWhatIfPanelHtml(studentId)}
    `;

    attachWhatIfListeners(studentId);
    setTimeout(() => renderResultCharts(studentId, result), 50);
  }

  function buildDynamicResultsHtml(result) {
    const best = result.ranked[0];
    const isSimulation = whatIfWeights !== null;
    const criteriaList = result.criteriaUsed && result.criteriaUsed.length ? result.criteriaUsed : criteriaData;

    // Tie Alert (distinguish 1st-place tie vs general tie)
    let tieBanner = '';
    if (result.hasTies) {
      const displayTies = result.firstPlaceTie ? result.topTiedItems : result.tiedItems;
      const titleText = result.firstPlaceTie ? i18n.t('results.tie_first_place') : i18n.t('results.tie_title');
      tieBanner = `
        <div class="mb-6 p-4 rounded-xl tie-banner flex items-start gap-3">
          <div class="mt-0.5 shrink-0">${icon('alert', 20)}</div>
          <div>
            <h4 class="font-semibold text-sm">${escapeHtml(titleText)}</h4>
            <p class="text-xs mt-1 text-[var(--text-secondary)]">
              ${escapeHtml(i18n.t('results.tie_desc'))}
              ${displayTies.map((t) => `<span class="font-semibold text-[var(--text-primary)]">${escapeHtml(t.specialization_name)}</span> (#${t.rank} · ${(t.score * 10).toFixed(2)}/10)`).join(', ')}.
            </p>
            <p class="text-xs mt-1 text-[var(--text-muted)]">${escapeHtml(i18n.t('results.tie_advice'))}</p>
          </div>
        </div>
      `;
    }

    // Weight auto-normalization notice
    const weightNotice = result.weightsSummary?.autoNormalized
      ? `<div class="mb-4 px-3.5 py-2 rounded-lg text-xs bg-[var(--bg-secondary)] border border-[var(--border-default)] text-[var(--text-secondary)]">
          ℹ ${escapeHtml(i18n.t('results.weight_auto_norm'))} <span class="font-mono font-semibold">${result.weightsSummary.rawSum.toFixed(2)}</span> → <span class="font-mono font-semibold">1.00</span>
        </div>`
      : '';

    const recHeading = result.firstPlaceTie
      ? result.topTiedItems.map((t) => t.specialization_name).join(' = ')
      : best.specialization_name;

    return `
      ${tieBanner}
      ${weightNotice}

      <!-- Recommendation Card (Framed as Decision Aid) -->
      <div class="recommendation-card bg-[var(--bg-secondary)] p-6 mb-8">
        <div class="relative z-10">
          <div class="flex flex-col sm:flex-row items-center gap-6">
            <div class="w-20 h-20 rounded-2xl ${result.firstPlaceTie ? 'badge-soft-warning' : 'badge-soft-success'} flex items-center justify-center shrink-0">
              ${result.firstPlaceTie ? icon('alert', 34) : icon('trophy', 36)}
            </div>
            <div class="text-center sm:text-left flex-1">
              <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
                <span class="text-xs font-semibold uppercase tracking-wider ${result.firstPlaceTie ? 'text-[var(--accent-warning)]' : 'text-[var(--accent-success)]'}">
                  ${result.firstPlaceTie ? i18n.t('results.tie_first_place') : i18n.t('results.recommended_label')}
                </span>
                <span class="text-[11px] font-mono px-2 py-0.5 rounded-full ${isSimulation ? 'badge-soft-warning' : 'badge-soft-primary'}">
                  ${isSimulation ? i18n.t('results.source_whatif') : i18n.t('results.source_server')}
                </span>
              </div>
              <h3 class="text-2xl font-bold mb-1">${escapeHtml(recHeading)}</h3>
              <p class="text-[var(--text-secondary)] text-sm">${escapeHtml(i18n.t('results.recommended_spec'))}</p>
            </div>
            <div class="text-center">
              <p class="text-4xl font-bold font-mono ${result.firstPlaceTie ? 'text-[var(--accent-warning)]' : 'text-[var(--accent-success)]'}">${(best.score * 10).toFixed(2)}</p>
              <p class="text-xs text-[var(--text-muted)] mt-1">${i18n.t('results.overall_10')} (${(best.score * 100).toFixed(1)}%)</p>
            </div>
          </div>
          <div class="mt-4 pt-3 border-t border-[var(--border-default)] text-xs text-[var(--text-secondary)] flex items-start gap-2">
            <span class="text-[var(--accent-primary)] font-bold">ⓘ</span>
            <span>${escapeHtml(i18n.t('results.decision_aid_note'))}</span>
          </div>
        </div>
      </div>

      <!-- Transparent Multi-Criteria Evaluation Matrix (No Black Box) -->
      <section class="mb-8">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
          <div>
            <h3 class="text-lg font-semibold">${escapeHtml(i18n.t('results.matrix_title'))}</h3>
            <p class="text-xs text-[var(--text-secondary)] mt-0.5">${escapeHtml(i18n.t('results.matrix_subtitle'))}</p>
          </div>
          <div class="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-default)]">
            ${['full', 'raw', 'normalized', 'weighted']
              .map(
                (mode) => `<button type="button" data-action="matrix-view" data-view="${mode}" class="view-pill ${matrixViewMode === mode ? 'active' : ''}">${escapeHtml(i18n.t(`results.view_${mode}`))}</button>`
              )
              .join('')}
          </div>
        </div>

        <div class="data-table-wrapper results-table">
          <table class="data-table">
            <thead>
              <tr>
                <th>${escapeHtml(i18n.t('results.rank'))}</th>
                <th>${escapeHtml(i18n.t('results.specialization'))}</th>
                ${criteriaList
                  .map((c) => {
                    const effW = c.normalizedWeight !== undefined ? c.normalizedWeight : c.weight;
                    return `<th class="text-center">
                      <div>${escapeHtml(c.name)}</div>
                      <div class="text-[10px] font-normal mt-0.5 text-[var(--text-muted)]">
                        ${c.type === 'maximize' ? '↑ Max' : '↓ Min'} · w=${Number(effW).toFixed(2)}
                      </div>
                    </th>`;
                  })
                  .join('')}
                <th class="text-center">${escapeHtml(i18n.t('results.overall_10'))}</th>
                <th class="text-center">${escapeHtml(i18n.t('results.overall_pct'))}</th>
              </tr>
            </thead>
            <tbody>
              ${result.ranked
                .map(
                  (r) => `
                <tr${r.rank === 1 ? ' class="winner-row"' : ''}>
                  <td>
                    ${rankBadge(r.rank)}
                    ${r.isTied ? ' <span class="text-[10px] font-mono px-1.5 py-0.5 rounded badge-soft-warning">TIE</span>' : ''}
                  </td>
                  <td class="font-medium spec-cell">
                    <div class="flex items-center gap-2">
                      ${r.specialization_code ? `<span class="text-[11px] font-mono px-1.5 py-0.5 rounded bg-[var(--bg-tertiary)] text-[var(--text-muted)] shrink-0">${escapeHtml(r.specialization_code)}</span>` : ''}
                      <span>${escapeHtml(r.specialization_name)}</span>
                    </div>
                  </td>
                  ${criteriaList
                    .map((c) => renderMatrixCell(r, c.id))
                    .join('')}
                  <td class="text-center font-mono font-bold ${r.rank === 1 ? 'text-[var(--accent-success)]' : ''}">${(r.score * 10).toFixed(2)}</td>
                  <td class="text-center font-mono text-xs text-[var(--text-secondary)]">${(r.score * 100).toFixed(2)}%</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
        <p class="text-[11px] font-mono text-[var(--text-muted)] mt-2 px-1">${escapeHtml(i18n.t('results.formula_summary'))}</p>
      </section>

      <!-- Charts -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <section class="bg-[var(--bg-secondary)] border border-[var(--border-default)] rounded-xl p-6">
          <h3 class="text-lg font-semibold mb-4">${escapeHtml(i18n.t('results.bar_chart_title'))}</h3>
          <div class="chart-container">
            <canvas id="bar-chart"></canvas>
          </div>
        </section>
        <section class="bg-[var(--bg-secondary)] border border-[var(--border-default)] rounded-xl p-6">
          <h3 class="text-lg font-semibold mb-4">${escapeHtml(i18n.t('results.radar_chart_title'))}</h3>
          <div class="chart-container">
            <canvas id="radar-chart"></canvas>
          </div>
        </section>
      </div>

      <section class="bg-[var(--bg-secondary)] border border-[var(--border-default)] rounded-xl p-6 mb-8">
        <h3 class="text-lg font-semibold mb-4">${escapeHtml(i18n.t('results.contribution_chart_title'))}</h3>
        <div class="chart-container" style="max-width: 820px;">
          <canvas id="contribution-chart"></canvas>
        </div>
      </section>
    `;
  }

  function renderMatrixCell(row, critId) {
    const raw = row.rawScores[critId] || 0;
    const norm = row.normalizedScores?.[critId] || 0;
    const weighted = row.criteriaScores?.[critId] || 0;
    const cls = raw <= 3 ? 'score-low' : raw <= 6 ? 'score-mid' : 'score-high';

    if (matrixViewMode === 'raw') {
      return `<td class="text-center"><span class="${cls} px-2 py-0.5 rounded text-xs font-mono font-semibold">${raw}</span></td>`;
    }
    if (matrixViewMode === 'normalized') {
      return `<td class="text-center font-mono text-xs">${norm.toFixed(4)}</td>`;
    }
    if (matrixViewMode === 'weighted') {
      return `<td class="text-center font-mono text-xs font-semibold text-[var(--accent-primary)]">${weighted.toFixed(4)}</td>`;
    }

    // Full breakdown: Raw + Normalized + Weighted
    return `
      <td class="text-center">
        <div class="matrix-cell-breakdown">
          <span class="${cls} px-2 py-0.5 rounded text-xs font-mono font-semibold">${raw}</span>
          <span class="matrix-cell-sub">r: ${norm.toFixed(3)}</span>
          <span class="matrix-cell-weighted">w·r: ${weighted.toFixed(4)}</span>
        </div>
      </td>
    `;
  }

  function buildWhatIfPanelHtml(studentId) {
    if (!criteriaData.length) return '';
    const activeWeights = whatIfWeights || Object.fromEntries(criteriaData.map((c) => [c.id, Number(c.weight)]));
    const totalRaw = criteriaData.reduce((s, c) => s + Number(activeWeights[c.id] ?? c.weight ?? 0), 0);

    return `
      <section id="whatif-panel" class="bg-[var(--bg-secondary)] border border-[var(--border-default)] rounded-xl p-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <div class="flex items-center gap-2">
              <h3 class="text-lg font-semibold">${escapeHtml(i18n.t('results.whatif_title'))}</h3>
              <span id="whatif-badge" class="${whatIfWeights !== null ? '' : 'hidden '}text-[10px] font-mono px-2 py-0.5 rounded-full badge-soft-warning">${escapeHtml(i18n.t('results.whatif_active'))}</span>
            </div>
            <p class="text-xs text-[var(--text-secondary)] mt-1">${escapeHtml(i18n.t('results.whatif_subtitle'))}</p>
          </div>
          <button type="button" data-action="whatif-reset" data-student-id="${studentId}" class="px-3.5 py-2 text-xs font-medium rounded-lg bg-[var(--bg-tertiary)] hover:bg-[var(--border-default)] border border-[var(--border-default)] text-[var(--text-primary)] transition-colors shrink-0">
            ${escapeHtml(i18n.t('results.whatif_reset'))}
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${criteriaData
            .map((c) => {
              const rawVal = Number(activeWeights[c.id] ?? c.weight ?? 0);
              const pct = totalRaw > 0 ? ((rawVal / totalRaw) * 100).toFixed(1) : '0.0';
              return `
              <div class="p-3.5 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-default)]">
                <div class="flex items-center justify-between gap-2 mb-2">
                  <span class="text-xs font-semibold truncate" title="${escapeHtml(c.name)}">${escapeHtml(c.name)}</span>
                  <span class="text-[11px] font-mono text-[var(--accent-primary)] font-semibold shrink-0" id="whatif-val-${c.id}">
                    ${rawVal.toFixed(2)} (${pct}%)
                  </span>
                </div>
                <input type="range" min="0" max="1" step="0.05" value="${rawVal}"
                  data-crit-id="${c.id}" class="whatif-slider"
                  aria-label="${escapeHtml(c.name)} weight slider">
              </div>
            `;
            })
            .join('')}
        </div>
      </section>
    `;
  }

  function attachWhatIfListeners(studentId) {
    const sliders = document.querySelectorAll('.whatif-slider');
    if (!sliders.length) return;

    sliders.forEach((slider) => {
      slider.addEventListener('input', () => {
        if (!whatIfWeights) {
          whatIfWeights = Object.fromEntries(criteriaData.map((c) => [c.id, Number(c.weight)]));
        }
        whatIfWeights[Number(slider.dataset.critId)] = parseFloat(slider.value);

        // Update slider value labels
        const total = criteriaData.reduce((sum, c) => sum + Number(whatIfWeights[c.id] ?? 0), 0);
        criteriaData.forEach((c) => {
          const val = Number(whatIfWeights[c.id] ?? 0);
          const pct = total > 0 ? ((val / total) * 100).toFixed(1) : '0.0';
          const label = document.getElementById(`whatif-val-${c.id}`);
          if (label) label.textContent = `${val.toFixed(2)} (${pct}%)`;
        });

        document.getElementById('whatif-badge')?.classList.remove('hidden');

        // Recalculate & update output + charts smoothly
        const result = getActiveResultForStudent(studentId);
        const outputEl = document.getElementById('results-dynamic-output');
        if (outputEl && result) {
          outputEl.innerHTML = buildDynamicResultsHtml(result);
          renderResultCharts(studentId, result);
        }
      });
    });
  }

  function renderResultCharts(studentId, precomputedResult = null) {
    const result = precomputedResult || getActiveResultForStudent(studentId);
    if (!result || !result.ranked.length) return;

    const specById = Object.fromEntries(specsData.map((s) => [Number(s.id), s]));
    const criteriaList = result.criteriaUsed && result.criteriaUsed.length ? result.criteriaUsed : criteriaData;

    // Bar chart (0–10 scale)
    window.charts.renderBarChart('bar-chart', {
      labels: result.ranked.map((r) => {
        const spec = specById[Number(r.specialization_id)];
        return spec?.code ? `${spec.code} · ${r.specialization_name.length > 18 ? r.specialization_name.slice(0, 16) + '…' : r.specialization_name}` : r.specialization_name;
      }),
      fullLabels: result.ranked.map((r) => r.specialization_name),
      scores: result.ranked.map((r) => Number((r.score * 10).toFixed(2))),
    });

    // Radar chart (raw 1–10 profile)
    window.charts.renderRadarChart('radar-chart', {
      criteriaLabels: criteriaList.map((c) => c.name),
      datasets: specsData.map((s) => ({
        label: s.name,
        values: criteriaList.map((c) => result.matrix[s.id]?.[c.id] || 0),
      })),
    });

    // Horizontal stacked bar chart (weighted contributions on 0–10 scale)
    window.charts.renderWeightedContributionChart('contribution-chart', {
      labels: result.ranked.map((r) => {
        const spec = specById[Number(r.specialization_id)];
        return spec?.code ? `${spec.code} · ${r.specialization_name}` : r.specialization_name;
      }),
      datasets: criteriaList.map((c) => ({
        label: c.name,
        values: result.ranked.map((r) => Number(((r.criteriaScores?.[c.id] || 0) * 10).toFixed(3))),
      })),
    });
  }

  function rankBadge(rank) {
    const cls =
      rank === 1 ? 'rank-badge--gold' : rank === 2 ? 'rank-badge--silver' : rank === 3 ? 'rank-badge--bronze' : 'rank-badge--default';
    return `<span class="rank-badge ${cls}">${rank}</span>`;
  }

  /* ----------------------------------------------------------
     Modal Management
  ---------------------------------------------------------- */
  function openModal(title, bodyHtml, onSave) {
    let overlay = document.getElementById('modal-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'modal-overlay';
      overlay.className = 'modal-overlay';
      document.body.appendChild(overlay);
    }

    overlay.innerHTML = `
      <div class="modal-content p-6">
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-lg font-semibold">${escapeHtml(title)}</h3>
          <button id="modal-close" class="p-1.5 rounded-md hover:bg-[var(--bg-tertiary)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">
            ${icon('close', 18)}
          </button>
        </div>
        <form id="modal-form">
          ${bodyHtml}
          <div class="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-[var(--border-default)]">
            <button type="button" id="modal-cancel" class="px-4 py-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg hover:bg-[var(--bg-tertiary)] transition-colors" data-i18n="common.cancel">${i18n.t('common.cancel')}</button>
            <button type="submit" class="px-5 py-2 text-sm font-medium bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-lg transition-colors" data-i18n="common.save">${i18n.t('common.save')}</button>
          </div>
        </form>
      </div>
    `;

    // Show modal
    requestAnimationFrame(() => overlay.classList.add('active'));

    // Close handlers
    const close = () => {
      overlay.classList.remove('active');
      setTimeout(() => (overlay.innerHTML = ''), 300);
    };

    overlay.querySelector('#modal-close').addEventListener('click', close);
    overlay.querySelector('#modal-cancel').addEventListener('click', close);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) close();
    });

    // Escape key
    const escHandler = (e) => {
      if (e.key === 'Escape') {
        close();
        document.removeEventListener('keydown', escHandler);
      }
    };
    document.addEventListener('keydown', escHandler);

    // Save handler
    overlay.querySelector('#modal-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (onSave) {
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);
        await onSave(data);
      }
      close();
    });
  }

  function modalField(label, name, type = 'text', value = '', required = true, options = null) {
    if (options) {
      return `
        <div class="mb-4">
          <label class="block text-sm font-medium mb-1.5 text-[var(--text-secondary)]">${escapeHtml(label)}</label>
          <select name="${name}" class="w-full px-3 py-2 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-[var(--text-primary)] text-sm focus:border-[var(--accent-primary)] focus:outline-none" ${required ? 'required' : ''}>
            ${options.map((o) => `<option value="${o.value}" ${o.value === value ? 'selected' : ''}>${escapeHtml(o.label)}</option>`).join('')}
          </select>
        </div>
      `;
    }

    if (type === 'password') {
      const inputId = `modal-field-${name}`;
      return `
        <div class="mb-4">
          <label for="${inputId}" class="block text-sm font-medium mb-1.5 text-[var(--text-secondary)]">${escapeHtml(label)}</label>
          <div class="relative">
            <input id="${inputId}" type="password" name="${name}" value="${escapeHtml(String(value))}"
              class="w-full pl-3 pr-10 py-2 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-[var(--text-primary)] text-sm focus:border-[var(--accent-primary)] focus:outline-none"
              ${required ? 'required' : ''}>
            <button type="button" data-toggle-password="${inputId}"
              class="absolute inset-y-0 right-0 pr-3 flex items-center text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              aria-label="${escapeHtml(i18n.t('auth.show_password'))}" aria-pressed="false" title="${escapeHtml(i18n.t('auth.show_password'))}">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
            </button>
          </div>
        </div>
      `;
    }

    return `
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1.5 text-[var(--text-secondary)]">${escapeHtml(label)}</label>
        <input type="${type}" name="${name}" value="${escapeHtml(String(value))}"
          class="w-full px-3 py-2 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-[var(--text-primary)] text-sm focus:border-[var(--accent-primary)] focus:outline-none"
          ${required ? 'required' : ''}
          ${type === 'number' ? 'step="0.01" min="0" max="1"' : ''}>
      </div>
    `;
  }

  /* ----------------------------------------------------------
     CRUD Operations (Modals)
  ---------------------------------------------------------- */
  function openStudentModal(student = null) {
    const isEdit = !!student;
    const title = isEdit ? i18n.t('students.edit') : i18n.t('students.add');
    const body = `
      ${student?.id ? `<input type="hidden" name="id" value="${student.id}">` : ''}
      ${modalField(i18n.t('students.username'), 'username', 'text', student?.username || '')}
      ${modalField(i18n.t('students.fullname'), 'fullname', 'text', student?.fullname || '')}
      ${modalField(i18n.t('students.email'), 'email', 'email', student?.email || '')}
      ${!isEdit ? modalField(i18n.t('auth.password'), 'password', 'password') : ''}
      ${modalField(
        i18n.t('students.role'),
        'role',
        'text',
        student?.role || 'student',
        true,
        [
          { value: 'student', label: i18n.t('header.role_student') },
          { value: 'admin', label: i18n.t('header.role_admin') },
        ]
      )}
    `;

    openModal(title, body, async (data) => {
      const nameParts = (data.fullname || '').trim().split(/\s+/);
      const firstName = nameParts[0] || data.username || 'Student';
      const lastName = nameParts.slice(1).join(' ') || 'User';

      const payload = {
        action: isEdit ? 'update' : 'create',
        first_name: firstName,
        last_name: lastName,
        email: data.email,
        username: data.username,
        role: data.role || 'student',
      };
      if (isEdit) payload.id = Number(data.id);
      if (data.password) payload.password = data.password;

      try {
        await api('students.php', 'POST', payload);
        showToast(i18n.t('common.success'), 'success');
        await loadAllData();
        renderStudentsTab();
      } catch (err) {
        if (err.status && err.status >= 400 && err.status < 500) {
          showToast(err.message, 'error');
          return;
        }
        // Fallback for offline demo
        if (isEdit) {
          const idx = studentsData.findIndex((s) => s.id == data.id);
          if (idx >= 0) Object.assign(studentsData[idx], data);
        } else {
          data.id = studentsData.length + 1;
          studentsData.push(data);
        }
        showToast(i18n.t('common.success'), 'success');
        renderStudentsTab();
      }
    });
  }

  function openSpecModal(spec = null) {
    const isEdit = !!spec;
    const title = isEdit ? i18n.t('specs.edit') : i18n.t('specs.add');
    const body = `
      ${spec?.id ? `<input type="hidden" name="id" value="${spec.id}">` : ''}
      ${modalField(i18n.t('specs.code'), 'code', 'text', spec?.code || '')}
      ${modalField(i18n.t('specs.name_en'), 'name_en', 'text', spec?.name_en || spec?.name || '')}
      ${modalField(i18n.t('specs.name_fr'), 'name_fr', 'text', spec?.name_fr || spec?.name || '')}
      ${modalField(i18n.t('specs.desc_en'), 'description_en', 'text', spec?.description_en || spec?.description || '', false)}
      ${modalField(i18n.t('specs.desc_fr'), 'description_fr', 'text', spec?.description_fr || spec?.description || '', false)}
    `;

    openModal(title, body, async (data) => {
      const payload = {
        action: isEdit ? 'update' : 'create',
        code: (data.code || '').toUpperCase(),
        name_en: data.name_en || data.code,
        name_fr: data.name_fr || data.name_en || data.code,
        description_en: data.description_en || '',
        description_fr: data.description_fr || data.description_en || '',
      };
      if (isEdit) payload.id = Number(data.id);

      try {
        await api('specializations.php', 'POST', payload);
        showToast(i18n.t('common.success'), 'success');
        await loadAllData();
        renderSpecsTab();
      } catch (err) {
        if (err.status && err.status >= 400 && err.status < 500) {
          showToast(err.message, 'error');
          return;
        }
        if (isEdit) {
          const idx = specsData.findIndex((s) => s.id == data.id);
          if (idx >= 0) Object.assign(specsData[idx], data, { name: data.name_en });
        } else {
          data.id = specsData.length + 1;
          data.name = data.name_en;
          specsData.push(data);
        }
        showToast(i18n.t('common.success'), 'success');
        renderSpecsTab();
      }
    });
  }

  function openCriterionModal(criterion = null) {
    const isEdit = !!criterion;
    const title = isEdit ? i18n.t('criteria.edit') : i18n.t('criteria.add');
    const body = `
      ${criterion?.id ? `<input type="hidden" name="id" value="${criterion.id}">` : ''}
      ${modalField(i18n.t('criteria.name_en'), 'name_en', 'text', criterion?.name_en || criterion?.name || '')}
      ${modalField(i18n.t('criteria.name_fr'), 'name_fr', 'text', criterion?.name_fr || criterion?.name || '')}
      ${modalField(
        i18n.t('criteria.type'),
        'type',
        'text',
        criterion?.type || 'maximize',
        true,
        [
          { value: 'maximize', label: i18n.t('criteria.maximize') },
          { value: 'minimize', label: i18n.t('criteria.minimize') },
        ]
      )}
      ${modalField(i18n.t('criteria.weight'), 'weight', 'number', criterion?.weight ?? '0.15')}
    `;

    openModal(title, body, async (data) => {
      const payload = {
        action: isEdit ? 'update' : 'create',
        name_en: data.name_en,
        name_fr: data.name_fr || data.name_en,
        type: data.type,
        weight: parseFloat(data.weight),
      };
      if (isEdit) payload.id = Number(data.id);

      try {
        await api('criteria.php', 'POST', payload);
        showToast(i18n.t('common.success'), 'success');
        await loadAllData();
        renderCriteriaTab();
      } catch (err) {
        if (err.status && err.status >= 400 && err.status < 500) {
          showToast(err.message, 'error');
          return;
        }
        if (isEdit) {
          const idx = criteriaData.findIndex((c) => c.id == data.id);
          if (idx >= 0) Object.assign(criteriaData[idx], data, { name: data.name_en });
        } else {
          data.id = criteriaData.length + 1;
          data.name = data.name_en;
          criteriaData.push(data);
        }
        showToast(i18n.t('common.success'), 'success');
        renderCriteriaTab();
      }
    });
  }

  async function deleteItem(type, id) {
    const confirmKeys = {
      student: 'students.delete_confirm',
      spec: 'specs.delete_confirm',
      criterion: 'criteria.delete_confirm',
    };

    if (!confirm(i18n.t(confirmKeys[type]))) return;

    const endpoints = {
      student: 'students.php',
      spec: 'specializations.php',
      criterion: 'criteria.php',
    };

    try {
      await api(endpoints[type], 'POST', { action: 'delete', id: Number(id) });
      showToast(i18n.t('common.success'), 'success');
      await loadAllData();
    } catch {
      // Demo mode: local removal
      if (type === 'student') studentsData = studentsData.filter((s) => s.id != id);
      else if (type === 'spec') specsData = specsData.filter((s) => s.id != id);
      else if (type === 'criterion') criteriaData = criteriaData.filter((c) => c.id != id);
      showToast(i18n.t('common.success'), 'success');
    }

    renderActiveTab();
  }

  /* ----------------------------------------------------------
     Event Delegation
  ---------------------------------------------------------- */
  function initEventDelegation() {
    document.addEventListener('click', (e) => {
      const toggleBtn = e.target.closest('[data-toggle-password]');
      if (toggleBtn) {
        const input = document.getElementById(toggleBtn.dataset.togglePassword);
        if (input) {
          const show = input.type === 'password';
          input.type = show ? 'text' : 'password';
          const label = i18n.t(show ? 'auth.hide_password' : 'auth.show_password');
          toggleBtn.setAttribute('aria-label', label);
          toggleBtn.setAttribute('aria-pressed', show ? 'true' : 'false');
          toggleBtn.title = label;
          toggleBtn.innerHTML = show
            ? '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/></svg>'
            : '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>';
        }
        return;
      }

      const btn = e.target.closest('[data-action]');
      if (!btn) return;

      const action = btn.dataset.action;
      const id = btn.dataset.id ? Number(btn.dataset.id) : null;

      switch (action) {
        // Students
        case 'add-student':
          openStudentModal();
          break;
        case 'edit-student':
          openStudentModal(studentsData.find((s) => s.id === id));
          break;
        case 'delete-student':
          deleteItem('student', id);
          break;

        // Specializations
        case 'add-spec':
          openSpecModal();
          break;
        case 'edit-spec':
          openSpecModal(specsData.find((s) => s.id === id));
          break;
        case 'delete-spec':
          deleteItem('spec', id);
          break;

        // Criteria
        case 'add-criterion':
          openCriterionModal();
          break;
        case 'edit-criterion':
          openCriterionModal(criteriaData.find((c) => c.id === id));
          break;
        case 'delete-criterion':
          deleteItem('criterion', id);
          break;
        case 'normalize-weights':
          normalizeCriteriaWeights();
          break;

        // Navigation shortcut (Simon's Decision Process)
        case 'go-tab':
          if (btn.dataset.tabTarget) {
            switchTab(btn.dataset.tabTarget);
          }
          break;

        // Evaluations
        case 'save-evaluations': {
          const studentId = btn.dataset.studentId || document.getElementById('eval-student-select')?.value;
          if (!studentId) {
            showToast(i18n.t('eval.no_student'), 'warning');
            break;
          }
          const { valid, evaluations: evals } = collectEvaluations(studentId);
          if (!valid) {
            showToast(i18n.t('eval.error_range'), 'error');
            break;
          }
          saveEvaluations(studentId, evals);
          break;
        }

        case 'export-dossier': {
          const sid = document.getElementById('results-student-select')?.value || window.auth.getUser()?.student_id || window.auth.getUser()?.id;
          if (!sid) {
            showToast(i18n.t('results.no_data'), 'warning');
            break;
          }
          window.open(`api/report.php?student_id=${sid}&format=html`, '_blank');
          break;
        }

        case 'reset-evaluations': {
          const studentId = btn.dataset.studentId || document.getElementById('eval-student-select')?.value;
          if (!studentId) {
            showToast(i18n.t('eval.no_student'), 'warning');
            break;
          }
          resetEvaluations(Number(studentId));
          break;
        }

        case 'preview-results': {
          const sid = document.getElementById('eval-student-select')?.value || window.auth.getUser()?.student_id || window.auth.getUser()?.id;
          if (!sid) break;
          const { valid: v, evaluations: previewEvals } = collectEvaluations(sid);
          if (!v) {
            showToast(i18n.t('eval.error_incomplete'), 'warning');
            break;
          }
          selectedStudentId = Number(sid);
          previewStudentIds.add(Number(sid));
          whatIfWeights = null;
          evaluationsData = evaluationsData.filter((e) => Number(e.student_id) !== Number(sid));
          evaluationsData.push(...previewEvals);
          switchTab('results');
          break;
        }

        // Results view & What-If controls
        case 'matrix-view': {
          const view = btn.dataset.view;
          if (view) {
            matrixViewMode = view;
            const sid = window.auth.isAdmin() ? selectedStudentId : (window.auth.getUser()?.student_id || window.auth.getUser()?.id);
            const outputEl = document.getElementById('results-dynamic-output');
            const result = sid ? getActiveResultForStudent(sid) : null;
            if (outputEl && result) {
              outputEl.innerHTML = buildDynamicResultsHtml(result);
              renderResultCharts(sid, result);
            }
          }
          break;
        }

        case 'whatif-reset': {
          whatIfWeights = null;
          const sid = btn.dataset.studentId ? Number(btn.dataset.studentId) : selectedStudentId;
          if (sid) {
            renderResultsView(sid);
          }
          break;
        }
      }
    });
  }

  async function normalizeCriteriaWeights() {
    try {
      await api('criteria.php', 'POST', { action: 'normalize' });
      showToast(i18n.t('criteria.normalized_success'), 'success');
      await loadAllData();
      renderCriteriaTab();
    } catch {
      const total = criteriaData.reduce((sum, c) => sum + Number(c.weight || 0), 0);
      if (total > 0) {
        criteriaData.forEach((c) => {
          c.weight = Math.round((Number(c.weight) / total) * 100) / 100;
        });
      }
      showToast(i18n.t('criteria.normalized_success'), 'success');
      renderCriteriaTab();
    }
  }

  async function saveEvaluations(studentId, evals) {
    try {
      await api('evaluations.php', 'POST', {
        action: 'save',
        student_id: Number(studentId),
        evaluations: evals,
      });
      previewStudentIds.delete(Number(studentId));
      delete serverResultCache[Number(studentId)];
      showToast(i18n.t('eval.saved'), 'success');
      await loadAllData();
      if (window.auth.isAdmin()) {
        await loadStudentEvaluations(Number(studentId));
      }
    } catch {
      evals.forEach((ev) => {
        const idx = evaluationsData.findIndex(
          (e) =>
            Number(e.student_id) === Number(ev.student_id) &&
            Number(e.specialization_id) === Number(ev.specialization_id) &&
            Number(e.criterion_id) === Number(ev.criterion_id)
        );
        if (idx >= 0) {
          evaluationsData[idx].score = ev.score;
        } else {
          evaluationsData.push(ev);
        }
      });
      previewStudentIds.delete(Number(studentId));
      delete serverResultCache[Number(studentId)];
      showToast(i18n.t('eval.saved'), 'success');
    }
  }

  async function resetEvaluations(studentId) {
    if (!confirm(i18n.t('eval.reset_confirm'))) return;
    try {
      await api('evaluations.php', 'POST', {
        action: 'delete',
        student_id: Number(studentId),
      });
    } catch (err) {
      if (err.status && err.status !== 404 && err.status < 500) {
        showToast(err.message, 'error');
        return;
      }
    }
    evaluationsData = evaluationsData.filter((e) => Number(e.student_id) !== Number(studentId));
    previewStudentIds.delete(Number(studentId));
    delete serverResultCache[Number(studentId)];
    showToast(i18n.t('eval.reset_done'), 'info');
    renderEvaluationsTab();
  }

  /* ----------------------------------------------------------
     Helpers
  ---------------------------------------------------------- */
  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str ?? '';
    return div.innerHTML;
  }

  function emptyState(message) {
    return `
      <div class="empty-state">
        ${icons.chart}
        <p>${escapeHtml(message)}</p>
      </div>
    `;
  }

  /* ----------------------------------------------------------
     Loading Spinner helper
  ---------------------------------------------------------- */
  function showLoading(container) {
    const el = typeof container === 'string' ? document.getElementById(container) : container;
    if (el) {
      el.innerHTML = `<div class="flex items-center justify-center py-12"><span class="spinner spinner--lg"></span></div>`;
    }
  }

  /* ----------------------------------------------------------
     On Login
  ---------------------------------------------------------- */
  async function onLogin() {
    selectedStudentId = null;
    whatIfWeights = null;
    serverResultCache = {};
    previewStudentIds = new Set();
    applyRoleView();
    showLoading('panel-dashboard');
    await loadAllData();
    switchTab('dashboard');
  }

  function refreshLocalizedLabels() {
    const lang = i18n.getCurrentLanguage();
    specsData = specsData.map((s) => ({
      ...s,
      name: lang === 'fr' ? (s.name_fr || s.name_en || s.name) : (s.name_en || s.name_fr || s.name),
      description: lang === 'fr' ? (s.description_fr || s.description_en || s.description) : (s.description_en || s.description_fr || s.description),
    }));
    criteriaData = criteriaData.map((c) => ({
      ...c,
      name: lang === 'fr' ? (c.name_fr || c.name_en || c.name) : (c.name_en || c.name_fr || c.name),
    }));
    serverResultCache = {};
  }

  /* ----------------------------------------------------------
     Initialization
  ---------------------------------------------------------- */
  function init() {
    initTheme();
    initLanguage();
    initEventDelegation();
    window.auth.init();

    // Tab navigation
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Theme toggle (Dashboard + Stitch landing header)
    document.getElementById('btn-theme')?.addEventListener('click', toggleTheme);
    document.getElementById('sp-theme-btn')?.addEventListener('click', toggleTheme);

    // Language toggle (Dashboard + Stitch landing header)
    document.getElementById('lang-en')?.addEventListener('click', () => {
      i18n.setLanguage('en');
      updateLangButtons();
      refreshLocalizedLabels();
      if (window.auth.isLoggedIn()) renderActiveTab();
    });
    document.getElementById('lang-fr')?.addEventListener('click', () => {
      i18n.setLanguage('fr');
      updateLangButtons();
      refreshLocalizedLabels();
      if (window.auth.isLoggedIn()) renderActiveTab();
    });
    document.getElementById('sp-lang-btn')?.addEventListener('click', toggleLanguage);

    // Check session
    window.auth.checkSession();
  }

  // Public API
  return { init, api, showToast, onLogin, icon };
})();

window.app = app;

// Bootstrap on DOM ready
document.addEventListener('DOMContentLoaded', () => app.init());
