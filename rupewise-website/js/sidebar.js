// sidebar.js — builds the menu on the left of every app page (the same menu everywhere)

// Small line icons drawn with SVG (no icon library needed)
function icon(inner) {
  return `<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
}

const ICONS = {
  dashboard: icon('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
  transactions: icon('<path d="M4 8h14l-4-4"/><path d="M20 16H6l4 4"/>'),
  analytics: icon('<path d="M4 20V11"/><path d="M10 20V5"/><path d="M16 20v-7"/><path d="M22 20H2"/>'),
  budgets: icon('<path d="M19 11c0-3-2.5-5-6-5H9a5 5 0 0 0-5 5v3a4 4 0 0 0 2 3.5V20h3v-2h4v2h3v-3.5a4 4 0 0 0 1-2.5Z"/><path d="M16 10h.01"/>'),
  goals: icon('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'),
  subscriptions: icon('<path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>'),
  insights: icon('<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2V17h6v-.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2Z"/>'),
  profile: icon('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>'),
  settings: icon('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/>'),
  logout: icon('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>'),
};

// The menu. "page" is the file each item opens.
const MAIN_MENU = [
  { page: "dashboard.html", label: "Dashboard", icon: "dashboard" },
  { page: "transactions.html", label: "Transactions", icon: "transactions" },
  { page: "analytics.html", label: "Analytics", icon: "analytics" },
  { page: "budgets.html", label: "Budgets", icon: "budgets" },
  { page: "goals.html", label: "Savings Goals", icon: "goals" },
  { page: "subscriptions.html", label: "Subscriptions", icon: "subscriptions" },
  { page: "insights.html", label: "Insights", icon: "insights" },
];

const ACCOUNT_MENU = [
  { page: "profile.html", label: "Profile", icon: "profile" },
  { page: "settings.html", label: "Settings", icon: "settings" },
];

// One menu link. The link for the page we are on gets the "active" style.
function menuLink(item, currentPage) {
  const active = item.page === currentPage ? " active" : "";
  return `<a href="${item.page}" class="nav-button${active}">${ICONS[item.icon]}<span>${item.label}</span></a>`;
}

// Draw the whole sidebar on every app page
function buildSidebar() {
  const sidebar = document.querySelector(".sidebar");
  if (!sidebar) return;

  const currentPage = window.location.pathname.split("/").pop() || "index.html";

  sidebar.innerHTML = `
    <div class="sidebar-logo">₹ RupeeWise</div>
    <nav class="sidebar-nav">
      ${MAIN_MENU.map((item) => menuLink(item, currentPage)).join("")}
      <div class="nav-divider"></div>
      ${ACCOUNT_MENU.map((item) => menuLink(item, currentPage)).join("")}
      <button class="nav-button logout-button" onclick="logout()">${ICONS.logout}<span>Log out</span></button>
    </nav>
  `;
}

buildSidebar();
