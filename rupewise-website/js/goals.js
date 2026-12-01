// goals.js — savings goals with "Add money" on goals.html

async function initGoals() {
  const form = document.getElementById("goal-form");
  const titleInput = document.getElementById("g-title");
  const targetInput = document.getElementById("g-target");
  const grid = document.getElementById("goal-grid");
  const emptyMsg = document.getElementById("no-goals");

  let data = await loadData();

  // Draw one card per goal
  function render() {
    grid.innerHTML = data.goals
      .map((g) => {
        const percent = g.target > 0 ? (g.saved / g.target) * 100 : 0;
        const done = g.saved >= g.target;
        // Purple while saving, green once complete
        const fillClass = done ? "goal-done" : "goal";

        return `
          <div class="card goal-card">
            <div class="goal-header">
              <h2>${escapeHtml(g.title)}</h2>
              <button class="btn btn-danger btn-small" data-delete="${g.id}">Delete</button>
            </div>
            <p class="goal-numbers"><span>${formatMoney(g.saved)}</span> of ${formatMoney(g.target)}</p>
            <div class="progress-track">
              <div class="progress-fill ${fillClass}" style="width: ${Math.min(percent, 100)}%"></div>
            </div>
            ${done ? '<p class="goal-done-text">Goal reached</p>' : ""}
            <div class="add-money-row">
              <input class="input" type="number" min="0" placeholder="Amount" id="add-${g.id}" />
              <button class="btn" data-add="${g.id}">Add money</button>
            </div>
          </div>`;
      })
      .join("");

    emptyMsg.hidden = data.goals.length > 0;
  }

  // Create a goal
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const title = titleInput.value.trim();
    const target = Number(targetInput.value);
    if (!title || !target || target <= 0) {
      toast("Enter a goal title and a target amount greater than 0.", "error");
      return;
    }

    data.goals = [...data.goals, { id: Date.now().toString(), title, target, saved: 0 }];
    saveData(data);
    titleInput.value = "";
    targetInput.value = "";
    render();
  });

  // Clicks inside the goal cards: "Add money" or "Delete"
  grid.addEventListener("click", (e) => {
    // Add money
    const addButton = e.target.closest("button[data-add]");
    if (addButton) {
      const id = addButton.dataset.add;
      const input = document.getElementById("add-" + id);
      const amount = Number(input.value);

      if (!amount || amount <= 0) {
        toast("Enter an amount greater than 0.", "error");
        return;
      }

      data.goals = data.goals.map((g) => (g.id === id ? { ...g, saved: g.saved + amount } : g));
      saveData(data);
      render();
      return;
    }

    // Delete a goal
    const deleteButton = e.target.closest("button[data-delete]");
    if (deleteButton) {
      data.goals = data.goals.filter((g) => g.id !== deleteButton.dataset.delete);
      saveData(data);
      render();
    }
  });

  render();
}

initGoals();
