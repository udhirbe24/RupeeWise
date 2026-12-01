// profile.js — shows the logged-in user's name and data counts on profile.html

async function initProfile() {
  // Who is logged in?
  const username = await getCurrentUsername();
  if (username) {
    document.getElementById("username").textContent = username;
    document.getElementById("avatar").textContent = username.charAt(0);
  }

  // How many items this account has
  const data = await loadData();
  document.getElementById("count-transactions").textContent = data.transactions.length;
  document.getElementById("count-budgets").textContent = data.budgets.length;
  document.getElementById("count-goals").textContent = data.goals.length;
  document.getElementById("count-subs").textContent = data.subscriptions.length;
}

initProfile();
