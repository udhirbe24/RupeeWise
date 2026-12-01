// insights.js — writes simple tips from the user's own numbers on insights.html

async function initInsights() {
  const data = await loadData();
  const tips = []; // each tip: { kind: "good" | "warn" | "bad" | "info", text: "..." }

  // 1. Savings rate this month
  const income = getMonthTotal(data.transactions, "income");
  const expenses = getMonthTotal(data.transactions, "expense");
  if (income === 0) {
    tips.push({ kind: "info", text: "Add this month's income to see your savings rate." });
  } else {
    const rate = Math.round(((income - expenses) / income) * 100);
    if (rate >= 20) {
      tips.push({ kind: "good", text: `You are saving ${rate}% of your income this month. Keep it up.` });
    } else if (rate >= 0) {
      tips.push({ kind: "warn", text: `You are saving ${rate}% of your income this month. Aim for 20% or more.` });
    } else {
      tips.push({ kind: "bad", text: `You spent ${formatMoney(expenses - income)} more than you earned this month.` });
    }
  }

  // 2. Budgets that are close to, or over, their limit
  const spentByCategory = groupByCategory(data.transactions);
  data.budgets.forEach((b) => {
    const spent = spentByCategory[b.category] || 0;
    const percent = b.limit > 0 ? (spent / b.limit) * 100 : 0;
    if (percent > 100) {
      tips.push({ kind: "bad", text: `${b.category} is over budget by ${formatMoney(spent - b.limit)}.` });
    } else if (percent >= 80) {
      tips.push({ kind: "warn", text: `${b.category} has used ${Math.round(percent)}% of its budget.` });
    }
  });

  // 3. Subscriptions
  const monthlySubs = data.subscriptions.reduce((sum, s) => sum + Number(s.amount), 0);
  if (monthlySubs > 0) {
    tips.push({
      kind: "info",
      text: `Your subscriptions cost ${formatMoney(monthlySubs)} a month (${formatMoney(monthlySubs * 12)} a year). Cancel the ones you rarely use.`,
    });
  }

  // 4. Savings goals
  data.goals.forEach((g) => {
    if (g.saved >= g.target) {
      tips.push({ kind: "good", text: `You reached your goal "${g.title}". Well done.` });
    } else {
      const percent = g.target > 0 ? Math.round((g.saved / g.target) * 100) : 0;
      tips.push({
        kind: "info",
        text: `"${g.title}" is ${percent}% done. ${formatMoney(g.target - g.saved)} to go.`,
      });
    }
  });

  // 5. Biggest expense this month
  const biggest = Object.entries(spentByCategory).sort((a, b) => b[1] - a[1])[0];
  if (biggest) {
    tips.push({ kind: "info", text: `Your biggest expense this month is ${biggest[0]} at ${formatMoney(biggest[1])}.` });
  }

  const box = document.getElementById("tips");
  if (tips.length === 0) {
    box.innerHTML = '<p class="empty-text">Nothing to show yet. Add some transactions first.</p>';
    return;
  }
  box.innerHTML = tips
    .map((t) => `<div class="tip ${t.kind}">${escapeHtml(t.text)}</div>`)
    .join("");
}

initInsights();
