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

<style>
:root {
  --font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
  --bg-primary: #f1f1f1; /* background from stitch */
  --bg-card: #ffffff;
  --text-main: #1c1b1b; /* on-surface */
  --text-muted: #444748; /* on-surface-variant */
  --primary: #060607; /* primary */
  --accent: #fbd403; /* accent-yellow */
  --accent-light: #ffd70d; /* secondary-container */
  --border: #c4c7c7; /* outline-variant */
  --outline: #747878;
  --success: #10b981; /* success-green */
  --success-bg: #ecfdf5;
  --danger: #ba1a1a; /* error */
  --danger-bg: #ffdad6; /* error-container */
  --warning: #f59e0b;
  --warning-bg: #fffbeb;
  --info: #3b82f6;
  --info-bg: #eff6ff;
  --shadow-sm: 0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.02);
  --shadow-md: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1);
  --radius-sm: 0.25rem; /* rounded DEFAULT / sm */
  --radius-md: 0.5rem; /* rounded lg */
  --radius-lg: 0.75rem; /* rounded xl */
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  background-color: var(--bg-primary);
  font-family: var(--font-family);
  color: var(--text-main);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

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

/* Common Page Title Style */
h1 {
  font-size: 2.25rem; /* display-lg */
  font-weight: 700;
  margin-top: 0;
  margin-bottom: 24px;
  color: var(--primary);
  letter-spacing: -0.02em;
}

h2 {
  font-size: 1.5rem; /* headline-md */
  font-weight: 600;
  margin-top: 0;
  margin-bottom: 16px;
  color: var(--primary);
  letter-spacing: -0.01em;
}

/* Beautiful Table Styles */
.table-container {
  background: var(--bg-card);
  border-radius: var(--radius-lg); /* rounded xl */
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
  overflow: hidden;
  margin-bottom: 24px;
}

table {
  border-collapse: collapse;
  width: 100%;
  font-size: 0.875rem; /* body-sm */
}

th {
  background-color: #f7f3f2; /* surface-container-low */
  font-weight: 700;
  color: var(--text-muted);
  text-transform: uppercase;
  font-size: 0.75rem; /* label-caps */
  letter-spacing: 0.05em;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border);
}

td {
  padding: 14px 16px;
  border-bottom: 1px solid var(--border);
  color: var(--text-main);
}

tr:last-child td {
  border-bottom: none;
}

tr:hover td {
  background-color: #fafafa;
}

/* Common Link Styles */
a {
  color: var(--info);
  text-decoration: none;
  font-weight: 500;
  transition: color 0.15s ease;
}

a:hover {
  color: #1d4ed8;
}

/* Utility classes */
.text-right { text-align: right; }
.text-center { text-align: center; }
.font-mono { font-family: var(--font-mono); }
.font-semibold { font-weight: 600; }

.badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 8px;
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: var(--radius-sm);
}

.badge-success {
  background-color: var(--success-bg);
  color: var(--success);
}

.badge-danger {
  background-color: var(--danger-bg);
  color: var(--danger);
}

.badge-warning {
  background-color: var(--warning-bg);
  color: var(--warning);
}

.badge-info {
  background-color: var(--info-bg);
  color: var(--info);
}

.card {
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  padding: 24px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
  margin-bottom: 24px;
}
</style>
