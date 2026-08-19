<script setup lang="ts"></script>

<template>
  <header class="topbar">
    <div class="header-inner">
      <div class="brand-section">
        <RouterLink to="/" class="brand">
          TurpialLoans
        </RouterLink>
      </div>
      <div class="nav-links">
        <RouterLink to="/" class="nav-link" active-class="active">Directory</RouterLink>
        <a class="nav-link" href="#">Loans</a>
        <a class="nav-link" href="#">Reconciliation</a>
        <a class="nav-link" href="#">Reports</a>
      </div>
      <div class="nav-actions">
        <button class="nav-btn-icon">
          <span class="material-symbols-outlined">notifications</span>
        </button>
        <button class="nav-btn-icon">
          <span class="material-symbols-outlined">settings</span>
        </button>
        <div class="user-avatar">
          <img alt="Financial Controller Profile" src="https://lh3.googleusercontent.com/aida-public/AB6AXuASbC433tVBnITkEey1X3nJKPLXzvELK9nSq5eOjJ-4J7y3mo9wbfewlQIFMQ62xrkqm-EpnarC1ndOhLRfFV8BJ5rqsXvQZvJz667HbvTpeU8CR6635BcR5ZdpdzdwN4xVIp6dRblAWudC9zi6VC1iV4PRzp6lKlVWwnxlVDOD4J1LZ5bSg2of2XDPsw_oHjWYqpCGAfWy4J1CwDT_79hMBhuzDYlvkiz5zz29kRhA1j6z7dnIlMFc"/>
        </div>
      </div>
    </div>
  </header>
  <main class="wrap">
    <RouterView />
  </main>
</template>

<style scoped>
.topbar {
  background: #1f1f1f; /* nav-bg */
  padding: 0 24px;
  box-shadow: var(--shadow-sm);
  position: sticky;
  top: 0;
  z-index: 50;
}

.header-inner {
  max-width: 1200px; /* container-max */
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 64px;
}

.brand-section {
  display: flex;
  align-items: center;
}

.brand {
  color: #ffffff;
  font-weight: 800;
  font-size: 1.5rem;
  text-decoration: none;
  letter-spacing: -0.02em;
  transition: opacity 0.2s ease;
}

.brand:hover {
  opacity: 0.9;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 24px;
  height: 100%;
}

@media (max-width: 768px) {
  .nav-links {
    display: none;
  }
}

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

.nav-link:hover {
  color: #ffffff;
}

.nav-link.active {
  color: var(--accent);
  font-weight: 700;
  border-bottom-color: var(--accent);
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.btn-directory-back {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px 16px;
  border: 1px solid var(--outline);
  border-radius: var(--radius-md);
  color: #ffffff;
  background: transparent;
  font-weight: 500;
  font-size: 0.85rem;
  transition: all 0.2s ease;
  text-decoration: none;
}

@media (max-width: 768px) {
  .btn-directory-back {
    display: none;
  }
}

.btn-directory-back:hover {
  background-color: var(--outline-variant);
  color: var(--primary);
  border-color: var(--outline-variant);
}

.nav-btn-icon {
  background: none;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.15s ease;
}

.nav-btn-icon:hover {
  color: #ffffff;
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  overflow: hidden;
  border: 1px solid var(--border);
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.wrap {
  max-width: 1200px; /* container-max */
  margin: 0 auto;
  padding: 32px 24px;
}
</style>
