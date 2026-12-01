// transactions.js — add, search, filter, delete and export transactions on transactions.html

async function initTransactions() {
  // Page elements
  const form = document.getElementById("transaction-form");
  const titleInput = document.getElementById("t-title");
  const amountInput = document.getElementById("t-amount");
  const typeSelect = document.getElementById("t-type");
  const categorySelect = document.getElementById("t-category");
  const dateInput = document.getElementById("t-date");
  const searchInput = document.getElementById("search");
  const filterSelect = document.getElementById("type-filter");
  const exportButton = document.getElementById("export-btn");
  const rowsBody = document.getElementById("transaction-rows");
  const emptyMsg = document.getElementById("no-transactions");

  // Load this account's saved data
  let data = await loadData();

  // Show income categories or expense categories, depending on the Type dropdown
  function updateCategoryOptions() {
    const list = typeSelect.value === "income" ? incomeCategories : expenseCategories;
    fillCategorySelect(categorySelect, list);
  }

  // Draw the table using the search box and the filter
  function render() {
    const query = searchInput.value.trim().toLowerCase();
    const typeFilter = filterSelect.value;

    const visible = sortNewestFirst(data.transactions).filter((t) => {
      const matchesSearch =
        t.title.toLowerCase().includes(query) || t.category.toLowerCase().includes(query);
      const matchesType = typeFilter === "all" || t.type === typeFilter;
      return matchesSearch && matchesType;
    });

    rowsBody.innerHTML = visible
      .map((t) => {
        const sign = t.type === "income" ? "+" : "-";
        const cssClass = t.type === "income" ? "amount-income" : "amount-expense";
        return `
          <tr>
            <td>${formatDate(t.date)}</td>
            <td>${escapeHtml(t.title)}</td>
            <td>${escapeHtml(t.category)}</td>
            <td><span class="pill">${t.type === "income" ? "Income" : "Expense"}</span></td>
            <td class="${cssClass}">${sign}${formatMoney(t.amount)}</td>
            <td><button class="btn btn-danger btn-small" data-id="${t.id}">Delete</button></td>
          </tr>`;
      })
      .join("");

    emptyMsg.hidden = visible.length > 0;
  }

  // After a new expense, warn if its category is now close to, or over, its budget
  function checkBudget(category) {
    const budget = data.budgets.find((b) => b.category === category);
    if (!budget || budget.limit <= 0) return;

    const spent = groupByCategory(data.transactions)[category] || 0;
    const percent = (spent / budget.limit) * 100;

    if (percent > 100) {
      toast(`${category} is over budget (${formatMoney(spent)} of ${formatMoney(budget.limit)}).`, "error");
    } else if (percent >= 80) {
      toast(`${category} has used ${Math.round(percent)}% of its budget.`, "warning");
    }
  }

  // Add a new transaction when the form is submitted
  form.addEventListener("submit", (e) => {
    e.preventDefault(); // stop the page from reloading

    const title = titleInput.value.trim();
    const amount = Number(amountInput.value);
    if (!title || !amount || amount <= 0) {
      toast("Please enter a title and an amount greater than 0.", "error");
      return;
    }

    const newTransaction = {
      id: Date.now().toString(),
      title,
      amount,
      type: typeSelect.value,
      category: categorySelect.value,
      date: dateInput.value,
    };

    data.transactions = [newTransaction, ...data.transactions];
    saveData(data);
    toast("Transaction added.", "success");

    if (newTransaction.type === "expense") checkBudget(newTransaction.category);

    // Clear the form and put back today's date
    form.reset();
    dateInput.value = toISODate(new Date());
    updateCategoryOptions();
    render();
  });

  // Delete: one listener on the table body handles every Delete button
  rowsBody.addEventListener("click", (e) => {
    const button = e.target.closest("button[data-id]");
    if (!button) return;

    data.transactions = data.transactions.filter((t) => t.id !== button.dataset.id);
    saveData(data);
    toast("Transaction deleted.", "info");
    render();
  });

  // Export every transaction as a CSV file that opens in Excel or Google Sheets
  exportButton.addEventListener("click", () => {
    // Stop spreadsheet programs from running text that starts with = + - @
    const safe = (value) => {
      const text = String(value);
      return /^[=+\-@]/.test(text) ? "'" + text : text;
    };
    // Wrap each value in quotes and double any quotes inside it
    const quote = (value) => `"${safe(value).replace(/"/g, '""')}"`;

    const rows = [["Date", "Title", "Category", "Type", "Amount"]].concat(
      sortNewestFirst(data.transactions).map((t) => [t.date, t.title, t.category, t.type, t.amount])
    );
    const csv = rows.map((row) => row.map(quote).join(",")).join("\r\n");

    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `rupeewise-transactions-${toISODate(new Date())}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast("CSV file downloaded.", "success");
  });

  // Re-draw when searching or filtering
  searchInput.addEventListener("input", render);
  filterSelect.addEventListener("change", render);

  // When the type changes, the category list changes too
  typeSelect.addEventListener("change", updateCategoryOptions);

  // Starting state
  dateInput.value = toISODate(new Date());
  updateCategoryOptions();
  render();
}

initTransactions();
