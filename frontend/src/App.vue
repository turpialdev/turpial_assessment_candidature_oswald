<script setup lang="ts">
import { ref } from "vue";
import { RouterLink, useRouter } from "vue-router";

const menuOpen = ref(false);
const router = useRouter();

const toggleMenu = () => { menuOpen.value = !menuOpen.value; };
const closeMenu  = () => { menuOpen.value = false; };

// Close menu after navigation
router.afterEach(() => closeMenu());
</script>

<template>
  <header class="topbar">
    <div class="header-inner">
      <!-- Brand -->
      <div class="brand-section">
        <RouterLink to="/" class="brand" @click="closeMenu">
          <img src="./assets/logo.svg" alt="Turpial Loans Logo" class="brand-logo" height="28" width="42" />
          <span>TurpialLoans</span>
        </RouterLink>
      </div>

      <!-- Desktop nav -->
      <nav class="nav-links">
        <RouterLink to="/" class="nav-link" active-class="active">Directory</RouterLink>
        <a class="nav-link" href="#">Loans</a>
        <a class="nav-link" href="#">Reconciliation</a>
        <a class="nav-link" href="#">Reports</a>
      </nav>

      <!-- Desktop actions + hamburger -->
      <div class="nav-actions">
        <button class="nav-btn-icon" aria-label="Notifications">
          <span class="material-symbols-outlined">notifications</span>
        </button>
        <button class="nav-btn-icon" aria-label="Settings">
          <span class="material-symbols-outlined">settings</span>
        </button>
        <button class="nav-btn-icon" aria-label="Account">
          <span class="material-symbols-outlined">account_circle</span>
        </button>
        <!-- Hamburger — only visible on mobile -->
        <button
          class="nav-btn-icon hamburger"
          :class="{ 'is-open': menuOpen }"
          aria-label="Toggle menu"
          @click="toggleMenu"
        >
          <span class="material-symbols-outlined">{{ menuOpen ? 'close' : 'menu' }}</span>
        </button>
      </div>
    </div>
  </header>

  <!-- Mobile slide-down drawer -->
  <Transition name="drawer">
    <nav v-if="menuOpen" class="mobile-nav" @click.self="closeMenu">
      <RouterLink to="/"  class="mobile-nav-link" active-class="active" @click="closeMenu">
        <span class="material-symbols-outlined">folder_open</span>
        Directory
      </RouterLink>
      <a class="mobile-nav-link" href="#" @click="closeMenu">
        <span class="material-symbols-outlined">account_balance</span>
        Loans
      </a>
      <a class="mobile-nav-link" href="#" @click="closeMenu">
        <span class="material-symbols-outlined">balance</span>
        Reconciliation
      </a>
      <a class="mobile-nav-link" href="#" @click="closeMenu">
        <span class="material-symbols-outlined">bar_chart</span>
        Reports
      </a>
    </nav>
  </Transition>

  <!-- Backdrop -->
  <Transition name="fade">
    <div v-if="menuOpen" class="backdrop" @click="closeMenu" />
  </Transition>

  <main class="wrap">
    <RouterView />
  </main>
</template>

<style scoped>
/* ── Topbar ──────────────────────────────────────────────────────────────── */
.topbar {
  background: var(--bg-dark);
  padding: 0 24px;
  box-shadow: var(--shadow-sm);
  position: sticky;
  top: 0;
  z-index: 100;
}

@media (max-width: 480px) {
  .topbar { padding: 0 16px; }
}

.header-inner {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 64px;
}

/* ── Brand ───────────────────────────────────────────────────────────────── */
.brand-section { display: flex; align-items: center; }

.brand {
  color: #ffffff;
  font-weight: 800;
  font-size: 1.5rem;
  text-decoration: none;
  letter-spacing: -0.02em;
  transition: opacity 0.2s ease;
  display: flex;
  align-items: center;
  gap: 10px;
}

.brand:hover { opacity: 0.9; }

.brand-logo { height: 28px; width: auto; flex-shrink: 0; }

@media (max-width: 480px) {
  .brand { font-size: 1.15rem; gap: 7px; }
  .brand-logo { height: 22px; }
}

/* ── Desktop nav links ───────────────────────────────────────────────────── */
.nav-links {
  display: flex;
  align-items: center;
  gap: 24px;
  height: 100%;
}

/* Hide desktop nav on mobile */
@media (max-width: 768px) { .nav-links { display: none; } }

.nav-link {
  color: var(--text-muted);
  text-decoration: none;
  font-weight: 500;
  font-size: 0.925rem;
  transition: color 0.15s ease;
  height: 64px;
  display: flex;
  align-items: center;
  border-bottom: 2px solid transparent;
  padding: 0 4px;
}
.nav-link:hover { color: #ffffff; }
.nav-link.active { color: var(--accent); font-weight: 700; border-bottom-color: var(--accent); }

/* ── Desktop actions ─────────────────────────────────────────────────────── */
.nav-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

@media (max-width: 480px) { .nav-actions { gap: 4px; } }

.nav-btn-icon {
  background: none;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  padding: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.15s ease;
  border-radius: var(--radius-sm);
}
.nav-btn-icon:hover { color: #ffffff; }

/* Hide action buttons (notifications, settings, account) on mobile — keep hamburger */
@media (max-width: 768px) {
  .nav-actions .nav-btn-icon:not(.hamburger) { display: none; }
}

/* Hamburger only shown on mobile */
.hamburger { display: none; }
@media (max-width: 768px) { .hamburger { display: flex; } }

/* ── Mobile drawer ───────────────────────────────────────────────────────── */
.mobile-nav {
  position: fixed;
  top: 64px;
  left: 0;
  right: 0;
  background: var(--bg-dark);
  z-index: 99;
  display: flex;
  flex-direction: column;
  padding: 8px 0 16px;
  border-bottom: 2px solid var(--accent);
  box-shadow: var(--shadow-md);
}

.mobile-nav-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 24px;
  color: var(--text-muted);
  text-decoration: none;
  font-size: 0.95rem;
  font-weight: 500;
  transition: all 0.15s ease;
  border-left: 3px solid transparent;
}

.mobile-nav-link:hover,
.mobile-nav-link.active {
  color: #ffffff;
  background-color: rgba(255, 255, 255, 0.05);
  border-left-color: var(--accent);
}

.mobile-nav-link .material-symbols-outlined { font-size: 1.1rem; }

/* Only show mobile nav on ≤768px viewports */
@media (min-width: 769px) { .mobile-nav { display: none !important; } }

/* ── Backdrop ────────────────────────────────────────────────────────────── */
.backdrop {
  position: fixed;
  inset: 64px 0 0 0;
  background: rgba(0, 0, 0, 0.45);
  z-index: 98;
}
@media (min-width: 769px) { .backdrop { display: none !important; } }

/* ── Transitions ─────────────────────────────────────────────────────────── */
.drawer-enter-active,
.drawer-leave-active {
  transition: opacity 0.2s ease, transform 0.22s ease;
}
.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

.fade-enter-active,
.fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from,
.fade-leave-to { opacity: 0; }

/* ── Main wrapper ────────────────────────────────────────────────────────── */
.wrap {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px;
}
@media (max-width: 768px) { .wrap { padding: 24px 16px; } }
@media (max-width: 480px) { .wrap { padding: 16px 12px; } }
</style>
