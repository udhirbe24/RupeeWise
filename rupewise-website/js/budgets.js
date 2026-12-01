// budgets.js — monthly budgets with progress bars on budgets.html

async function initBudgets() {
  const form = document.getElementById("budget-form");
  const categorySelect = document.getElementById("b-category");
  const limitInput = document.getElementById("b-limit");
  const grid = document.getElementById("budget-grid");
  const emptyMsg = document.getElementById("no-budgets");

  let data = await loadData();

  // Fill the category dropdown with expense categories
  fillCategorySelect(categorySelect, expenseCategories);

  // Draw one card per budget
  function render() {
    // Total spent this month per category, e.g. { Food: 1900 }
    const spentByCategory = groupByCategory(data.transactions);

    grid.innerHTML = data.budgets
      .map((b) => {
        const spent = spentByCategory[b.category] || 0;
        const percent = b.limit > 0 ? (spent / b.limit) * 100 : 0;

        // Color: green under 80%, orange 80–100%, red over 100%
        let colorClass = "ok";
        if (percent > 100) colorClass = "over";
        else if (percent >= 80) colorClass = "warn";

        const overText = percent > 100 ? " — over budget!" : "";

        return `
          <div class="card budget-card">
            <div class="budget-header">
              <h2>${escapeHtml(b.category)}</h2>
              <button class="btn btn-danger btn-small" data-id="${b.id}">Delete</button>
            </div>
            <p class="budget-numbers"><span>${formatMoney(spent)}</span> of ${formatMoney(b.limit)}</p>
            <div class="progress-track">
              <div class="progress-fill ${colorClass}" style="width: ${Math.min(percent, 100)}%"></div>
            </div>
            <p class="muted budget-percent">${Math.round(percent)}% used${overText}</p>
          </div>`;
      })
      .join("");

    emptyMsg.hidden = data.budgets.length > 0;
  }

  // Add a budget
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const amount = Number(limitInput.value);
    const category = categorySelect.value;

    if (!amount || amount <= 0) {
      toast("Please enter a limit greater than 0.", "error");
      return;
    }
    // One budget per category keeps things simple
    if (data.budgets.some((b) => b.category === category)) {
      toast(`You already have a budget for ${category}.`, "warning");
      return;
    }

    data.budgets = [...data.budgets, { id: Date.now().toString(), category, limit: amount }];
    saveData(data);
    limitInput.value = "";
    render();
  });

  // Delete a budget (one listener handles every button)
  grid.addEventListener("click", (e) => {
    const button = e.target.closest("button[data-id]");
    if (!button) return;

    data.budgets = data.budgets.filter((b) => b.id !== button.dataset.id);
    saveData(data);
    render();
  });

  render();
}

initBudgets();
