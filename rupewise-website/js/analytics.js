// analytics.js — draws the charts on analytics.html

async function initAnalytics() {
  const data = await loadData();
  const transactions = data.transactions;

  // The last 6 months, oldest first. Example: { key: "2026-07", label: "Jul" }
  const now = new Date();
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: toISODate(d).slice(0, 7), // "YYYY-MM"
      label: d.toLocaleDateString("en-IN", { month: "short" }),
    });
  }

  // Add up income and expenses for each month
  const totals = months.map((m) => {
    const inMonth = transactions.filter((t) => t.date.slice(0, 7) === m.key);
    const income = inMonth
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    const expense = inMonth
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    return { ...m, income, expense };
  });

  // The tallest bar is 100%; every other bar is measured against it
  const tallest = Math.max(1, ...totals.map((m) => Math.max(m.income, m.expense)));

  document.getElementById("month-chart").innerHTML = totals
    .map(
      (m) => `
        <div class="month-col">
          <div class="bars">
            <div class="bar income" style="height: ${(m.income / tallest) * 100}%" title="Income ${formatMoney(m.income)}"></div>
            <div class="bar expense" style="height: ${(m.expense / tallest) * 100}%" title="Expenses ${formatMoney(m.expense)}"></div>
          </div>
          <span class="month-label">${m.label}</span>
        </div>`
    )
    .join("");

  // This month's spending per category, biggest first
  const rows = Object.entries(groupByCategory(transactions)).sort((a, b) => b[1] - a[1]);
  const totalSpent = rows.reduce((sum, [, amount]) => sum + amount, 0);
  const listBox = document.getElementById("category-list");

  if (rows.length === 0) {
    listBox.innerHTML = '<p class="empty-text">No expenses this month yet.</p>';
    return;
  }

  listBox.innerHTML = rows
    .map(([category, amount]) => {
      const share = totalSpent > 0 ? (amount / totalSpent) * 100 : 0;
      return `
        <div class="cat-row">
          <div class="cat-labels">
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

initAnalytics();
