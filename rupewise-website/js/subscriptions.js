// subscriptions.js — recurring bills, totals and the list on subscriptions.html

async function initSubscriptions() {
  const form = document.getElementById("sub-form");
  const nameInput = document.getElementById("s-name");
  const amountInput = document.getElementById("s-amount");
  const dayInput = document.getElementById("s-day");
  const rowsBody = document.getElementById("sub-rows");
  const emptyMsg = document.getElementById("no-subs");

  let data = await loadData();

  // Draw totals and the table
  function render() {
    // Monthly total = all amounts added together. Yearly = monthly x 12
    const monthly = data.subscriptions.reduce((sum, s) => sum + Number(s.amount), 0);
    document.getElementById("monthly-total").textContent = formatMoney(monthly);
    document.getElementById("yearly-total").textContent = formatMoney(monthly * 12);

    rowsBody.innerHTML = data.subscriptions
      .map(
        (s) => `
          <tr>
            <td>${escapeHtml(s.name)}</td>
            <td>${formatMoney(s.amount)}</td>
            <td class="muted">Every month on the ${ordinal(s.billingDay)}</td>
            <td><button class="btn btn-danger btn-small" data-id="${s.id}">Delete</button></td>
          </tr>`
      )
      .join("");

    emptyMsg.hidden = data.subscriptions.length > 0;
  }

  // Add a subscription
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = nameInput.value.trim();
    const price = Number(amountInput.value);
    const day = Number(dayInput.value);

    if (!name || !price || price <= 0) {
      toast("Enter a name and an amount greater than 0.", "error");
      return;
    }
    // Days 1–28 work in every month, including February
    if (!day || day < 1 || day > 28) {
      toast("Billing day must be between 1 and 28.", "error");
      return;
    }

    data.subscriptions = [
      ...data.subscriptions,
      { id: Date.now().toString(), name, amount: price, billingDay: day },
    ];
    saveData(data);
    form.reset();
    render();
  });

  // Delete a subscription
  rowsBody.addEventListener("click", (e) => {
    const button = e.target.closest("button[data-id]");
    if (!button) return;

    data.subscriptions = data.subscriptions.filter((s) => s.id !== button.dataset.id);
    saveData(data);
    render();
  });

  render();
}

initSubscriptions();
