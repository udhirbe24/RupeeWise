// profile.js — shows the logged-in user's name and data counts on profile.html

async function initProfile() {
  // Who is logged in? The server knows this from the session cookie.
  try {
    const response = await fetch("/api/me");
    if (response.ok) {
      const me = await response.json();
      document.getElementById("username").textContent = me.username;
      document.getElementById("avatar").textContent = me.username.charAt(0);
    }
  } catch (error) {
    console.error("Could not load the profile:", error);
  }

  // How many items this account has
  const data = await loadData();
  document.getElementById("count-transactions").textContent = data.transactions.length;
  document.getElementById("count-budgets").textContent = data.budgets.length;
  document.getElementById("count-goals").textContent = data.goals.length;
  document.getElementById("count-subs").textContent = data.subscriptions.length;
}

initProfile();
