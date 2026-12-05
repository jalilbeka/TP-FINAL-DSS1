/* ============================================================
   DSS University — Authentication Module
   ============================================================ */

const auth = (() => {
  let currentUser = null;

  /**
   * Get the current authenticated user (in-memory only).
   */
  function getUser() {
    return currentUser;
  }

  function isLoggedIn() {
    return currentUser !== null;
  }

  function isAdmin() {
    return currentUser?.role === 'admin';
  }
  /**
 * Validate registration form data.
 */
function validateRegistration(username, password, email, fullname) {

    if (!/^[a-zA-Z0-9._-]{3,50}$/.test(username)) {
        return {
            valid: false,
            message: 'Username must be 3-50 characters (letters, numbers, ., _, -).'
        };
    }

    if (password.length < 6) {
        return {
            valid: false,
            message: 'Password must contain at least 6 characters.'
        };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
        return {
            valid: false,
            message: 'Please enter a valid email address.'
        };
    }

    if (fullname.length < 2) {
        return {
            valid: false,
            message: 'Full name must contain at least 2 characters.'
        };
    }

    return {
        valid: true,
        message: ''
    };
}

  /**
   * Attempt login via API.
   */
  async function login(username, password) {
    try {
      const res = await window.app.api('auth.php', 'POST', {
        action: 'login',
        username,
        password,
      });

      if (res && res.success) {
        currentUser = res.data || res.user;
        if (currentUser && !currentUser.id && currentUser.user_id) {
          currentUser.id = currentUser.student_id || currentUser.user_id;
        }
        onAuthStateChanged(true);
        return { success: true };
      }

      return { success: false, message: res?.message || i18n.t('auth.error_credentials') };
    } catch (err) {
      return { success: false, message: i18n.t('auth.error_credentials') };
    }
  }

  /**
   * Attempt registration via API.
   */
  async function register(username, password, email, fullname) {
    try {
      const nameParts = (fullname || '').trim().split(/\s+/);
      const firstName = nameParts[0] || username;
      const lastName = nameParts.slice(1).join(' ') || 'Student';

      const res = await window.app.api('auth.php', 'POST', {
        action: 'register',
        username,
        password,
        email,
        fullname,
        first_name: firstName,
        last_name: lastName,
      });

      if (res && res.success) {
        return { success: true, message: i18n.t('auth.register_success') };
      }

      return { success: false, message: res?.message || i18n.t('common.error') };
    } catch (err) {
      const field = err?.data?.data?.field;
      if (err?.status === 409) {
        if (field === 'email') return { success: false, message: i18n.t('auth.error_email_exists') };
        if (field === 'username') return { success: false, message: i18n.t('auth.error_exists') };
      }
      return { success: false, message: err?.message || i18n.t('common.error') };
    }
  }

  /**
   * Check session with backend.
   */
  async function checkSession() {
    try {
      const res = await window.app.api('auth.php', 'POST', { action: 'check' });
      if (res && res.success && res.data) {
        currentUser = res.data;
        if (currentUser && !currentUser.id && currentUser.user_id) {
          currentUser.id = currentUser.student_id || currentUser.user_id;
        }
        onAuthStateChanged(true);
        return true;
      }
    } catch {
      // not logged in
    }
    onAuthStateChanged(false);
    return false;
  }

  /**
   * Logout.
   */
  async function logout() {
    try {
      await window.app.api('auth.php', 'POST', { action: 'logout' });
    } catch {
      // ignore
    }
    currentUser = null;
    onAuthStateChanged(false);
  }

  /**
   * Show or clear inline feedback inside the Stitch auth dialog (Top Layer safe).
   */
  function setModalAlert(message = '', type = 'error') {
    const el = document.getElementById('auth-modal-alert');
    if (!el) return;
    if (!message) {
      el.className = 'hidden px-3.5 py-2.5 rounded-xl text-xs font-medium border';
      el.textContent = '';
      return;
    }
    const styles =
      type === 'success'
        ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-600 dark:text-emerald-400'
        : 'bg-red-500/10 border-red-500/35 text-red-600 dark:text-red-400';
    el.className = `px-3.5 py-2.5 rounded-xl text-xs font-medium border ${styles}`;
    el.textContent = message;
  }

  /**
   * Toggle UI based on authentication state.
   */
  function onAuthStateChanged(loggedIn) {
    const authScreen = document.getElementById('auth-screen');
    const dashboard = document.getElementById('dashboard');
    const modal = document.getElementById('auth-modal');

    if (loggedIn) {
      if (modal?.open) modal.close();
      setModalAlert('');
      authScreen?.classList.add('hidden');
      dashboard?.classList.remove('hidden');
      window.app?.onLogin?.();
    } else {
      authScreen?.classList.remove('hidden');
      dashboard?.classList.add('hidden');
    }
  }

  /**
   * Open the Stitch <dialog id="auth-modal"> in login or register mode.
   */
  function openModal(mode = 'login') {
    switchTab(mode);
    setModalAlert('');
    const modal = document.getElementById('auth-modal');
    if (modal && !modal.open) {
      modal.showModal();
    }
  }

  /**
   * Switch between login and registration tabs inside Stitch modal.
   */
  function switchTab(type) {
    const isLogin = type !== 'register';
    const loginTab = document.getElementById('auth-tab-login');
    const registerTab = document.getElementById('auth-tab-register');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const modalTitle = document.getElementById('auth-modal-title');

    const activePill = 'py-2 rounded-full bg-skydeep dark:bg-primaryblue text-white dark:text-darkbg text-xs font-semibold transition-colors';
    const inactivePill = 'py-2 rounded-full text-mutedink dark:text-darkmuted text-xs font-semibold hover:text-ink dark:hover:text-darkink transition-colors';

    setModalAlert('');

    if (isLogin) {
      if (loginTab) loginTab.className = activePill;
      if (registerTab) registerTab.className = inactivePill;
      loginForm?.classList.remove('hidden');
      loginForm?.classList.add('flex');
      registerForm?.classList.add('hidden');
      registerForm?.classList.remove('flex');
      if (modalTitle) {
        modalTitle.setAttribute('data-i18n', 'landing.modal_login_title');
        modalTitle.textContent = i18n.t('landing.modal_login_title');
      }
    } else {
      if (loginTab) loginTab.className = inactivePill;
      if (registerTab) registerTab.className = activePill;
      loginForm?.classList.add('hidden');
      loginForm?.classList.remove('flex');
      registerForm?.classList.remove('hidden');
      registerForm?.classList.add('flex');
      if (modalTitle) {
        modalTitle.setAttribute('data-i18n', 'landing.modal_reg_title');
        modalTitle.textContent = i18n.t('landing.modal_reg_title');
      }
    }
  }

  /**
   * Initialize auth UI event listeners.
   */
  function init() {
    const loginTab = document.getElementById('auth-tab-login');
    const registerTab = document.getElementById('auth-tab-register');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const modal = document.getElementById('auth-modal');
    const menuBtn = document.getElementById('sp-menu-btn');
    const mobileMenu = document.getElementById('sp-mobile-menu');

    // Open Stitch auth dialog triggers
    document.querySelectorAll('[data-open-auth]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
          mobileMenu.classList.add('hidden');
          mobileMenu.classList.remove('flex');
          menuBtn?.setAttribute('aria-expanded', 'false');
        }
        openModal(btn.dataset.openAuth || 'login');
      });
    });

    // Close dialog button & backdrop click
    document.getElementById('auth-modal-close')?.addEventListener('click', () => modal?.close());
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) modal.close();
    });

    // Mobile hamburger popover toggle
    menuBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = mobileMenu?.classList.contains('hidden');
      mobileMenu?.classList.toggle('hidden', !willOpen);
      mobileMenu?.classList.toggle('flex', Boolean(willOpen));
      menuBtn.setAttribute('aria-expanded', String(Boolean(willOpen)));
    });

    mobileMenu?.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        mobileMenu.classList.remove('flex');
        menuBtn?.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', (e) => {
      if (mobileMenu && !mobileMenu.classList.contains('hidden') && !mobileMenu.contains(e.target) && e.target !== menuBtn && !menuBtn?.contains(e.target)) {
        mobileMenu.classList.add('hidden');
        mobileMenu.classList.remove('flex');
        menuBtn?.setAttribute('aria-expanded', 'false');
      }
    });

    // Tab toggle between login and register
    loginTab?.addEventListener('click', () => switchTab('login'));
    registerTab?.addEventListener('click', () => switchTab('register'));

    // Login form submission
    loginForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = document.getElementById('login-username')?.value.trim();
      const password = document.getElementById('login-password')?.value;

      if (!username || !password) {
        setModalAlert(i18n.t('auth.error_empty'), 'error');
        window.app.showToast(i18n.t('auth.error_empty'), 'error');
        return;
      }

      const btn = loginForm.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.innerHTML = `<span class="spinner"></span>`;

      const result = await login(username, password);

      btn.disabled = false;
      btn.innerHTML = `<span data-i18n="landing.modal_login_submit">${i18n.t('landing.modal_login_submit')}</span>`;

      if (!result.success) {
        setModalAlert(result.message, 'error');
        window.app.showToast(result.message, 'error');
      }
    });

    // Register form submission
    registerForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = document.getElementById('register-username')?.value.trim();
      const password = document.getElementById('register-password')?.value;
      const email = document.getElementById('register-email')?.value.trim();
      const fullname = document.getElementById('register-fullname')?.value.trim();

      if (!username || !password || !email || !fullname) {
        setModalAlert(i18n.t('auth.error_empty'), 'error');
        window.app.showToast(i18n.t('auth.error_empty'), 'error');
        return;
      }

      const validation = validateRegistration(username, password, email, fullname);
      if (!validation.valid) {
        setModalAlert(validation.message, 'error');
        window.app.showToast(validation.message, 'error');
        return;
      }

      const btn = registerForm.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.innerHTML = `<span class="spinner"></span>`;

      const result = await register(username, password, email, fullname);

      btn.disabled = false;
      btn.innerHTML = `<span data-i18n="landing.modal_reg_submit">${i18n.t('landing.modal_reg_submit')}</span>`;

      if (result.success) {
        registerForm.reset();
        switchTab('login');
        setModalAlert(result.message, 'success');
        window.app.showToast(result.message, 'success');
        if (document.getElementById('login-username')) {
          document.getElementById('login-username').value = username;
        }
      } else {
        setModalAlert(result.message, 'error');
        window.app.showToast(result.message, 'error');
      }
    });

    // Logout button
    document.getElementById('btn-logout')?.addEventListener('click', async () => {
      await logout();
      window.app.showToast(i18n.t('header.logout'), 'info');
    });
  }

  return { init, openModal, getUser, isLoggedIn, isAdmin, login, register, logout, checkSession };
})();

window.auth = auth;
