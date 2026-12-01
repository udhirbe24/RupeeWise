// dashboard.js — fills the greeting, numbers, bars, bills and recent list on dashboard.html

// Morning, afternoon or evening, based on the clock
function timeOfDayGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

// The next date a bill falls due. billingDay is 1–28.
function nextBillingDate(billingDay) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let due = new Date(now.getFullYear(), now.getMonth(), billingDay);
  if (due < today) {
    due = new Date(now.getFullYear(), now.getMonth() + 1, billingDay);
  }
  return due;
}

// How many whole days from today until the date
function daysUntil(date) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((date - today) / 86400000);
}

async function initDashboard() {
  // Greeting with the user's name (the server knows who is logged in)
  let name = "";
  try {
    const response = await fetch("/api/me");
    if (response.ok) name = (await response.json()).username;
  } catch (error) {
    console.error("Could not load the user name:", error);
  }
  document.getElementById("greeting").textContent = name
    ? `${timeOfDayGreeting()}, ${name}`
    : timeOfDayGreeting();

  // Load the saved data for this account
  const data = await loadData();
  const transactions = data.transactions;

  // ----- Current month totals -----
  const income = getMonthTotal(transactions, "income");
  const expenses = getMonthTotal(transactions, "expense");
  const balance = income - expenses;
  const savingsRate = income > 0 ? Math.round((balance / income) * 100) : 0;

  // ----- Today's date under the greeting -----
  document.getElementById("today").textContent = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // ----- Stat cards -----
  document.getElementById("stat-income").textContent = formatMoney(income);
  document.getElementById("stat-expenses").textContent = formatMoney(expenses);
  document.getElementById("stat-balance").textContent = formatMoney(balance);
  document.getElementById("stat-savings").textContent = savingsRate + "%";

  // ----- Spending by category (biggest first) -----
  const categoryRows = Object.entries(groupByCategory(transactions)).sort((a, b) => b[1] - a[1]);
  const barsBox = document.getElementById("category-bars");

  if (categoryRows.length === 0) {
    barsBox.innerHTML = '<p class="empty-text">No expenses this month yet.</p>';
  } else {
    barsBox.innerHTML = categoryRows
      .map(([category, amount]) => {
        // This category's share of all expenses (0 to 100)
        const share = expenses > 0 ? (amount / expenses) * 100 : 0;
        return `
          <div class="category-row">
            <div class="category-labels">
              <span>${escapeHtml(category)}</span>
              <span class="muted">${formatMoney(amount)} · ${Math.round(share)}%</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill goal" style="width: ${share}%"></div>
            </div>
          </div>`;
      })
      .join("");
  }

  // ----- Upcoming bills: subscriptions in the next 30 days -----
  const upcoming = data.subscriptions
    .map((s) => {
      const due = nextBillingDate(s.billingDay);
      return { ...s, due, days: daysUntil(due) };
    })
    .sort((a, b) => a.days - b.days)
    .slice(0, 5);

  const upcomingBox = document.getElementById("upcoming-list");
  if (upcoming.length === 0) {
    upcomingBox.innerHTML = '<p class="empty-text">No subscriptions yet.</p>';
  } else {
    upcomingBox.innerHTML = upcoming
      .map((s) => {
        const soon = s.days <= 3 ? " bill-soon" : "";
        const when = s.days === 0 ? "Due today" : s.days === 1 ? "Due tomorrow" : `Due in ${s.days} days`;
        const month = s.due.toLocaleDateString("en-IN", { month: "short" });
        return `
          <div class="bill-row">
            <div class="bill-date">
              <span>${s.due.getDate()}</span>
              <small>${month}</small>
            </div>
            <div class="bill-info">
              <p class="bill-name">${escapeHtml(s.name)}</p>
              <p class="muted recent-meta${soon}">${when}</p>
            </div>
            <span class="bill-amount">${formatMoney(s.amount)}</span>
          </div>`;
      })
      .join("");
  }

  // ----- 5 most recent transactions -----
  const recent = sortNewestFirst(transactions).slice(0, 5);
  const recentBox = document.getElementById("recent-list");

  if (recent.length === 0) {
    recentBox.innerHTML = '<p class="empty-text">No transactions yet.</p>';
  } else {
    recentBox.innerHTML = recent
      .map((t) => {
        const sign = t.type === "income" ? "+" : "-";
        const cssClass = t.type === "income" ? "amount-income" : "amount-expense";
        return `
          <div class="recent-row">
            <div>
              <p class="recent-title">${escapeHtml(t.title)}</p>
              <p class="muted recent-meta">${escapeHtml(t.category)} · ${formatDate(t.date)}</p>
            </div>
            <span class="${cssClass}">${sign}${formatMoney(t.amount)}</span>
          </div>`;
      })
      .join("");
  }
}

initDashboard();
