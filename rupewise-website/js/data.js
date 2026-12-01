// data.js — category lists and the sample data shown on the very first visit

// Categories used in dropdowns
const expenseCategories = [
  "Food",
  "Groceries",
  "Shopping",
  "Transport",
  "Bills",
  "Rent",
  "Entertainment",
  "Health",
  "Education",
  "Other",
];

const incomeCategories = ["Salary", "Freelance", "Other Income"];

// Returns a "YYYY-MM-DD" string for a day of the CURRENT month,
// so the sample data always falls in this month.
function dayOfThisMonth(day) {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${String(day).padStart(2, "0")}`;
}

// Builds the starting data. A function (not a fixed object) so the dates are fresh.
function makeSampleData() {
  return {
    transactions: [
      { id: "t1", title: "Monthly salary", amount: 85000, type: "income", category: "Salary", date: dayOfThisMonth(1) },
      { id: "t2", title: "Logo design project", amount: 12000, type: "income", category: "Freelance", date: dayOfThisMonth(5) },
      { id: "t3", title: "Savings interest", amount: 1200, type: "income", category: "Other Income", date: dayOfThisMonth(18) },
      { id: "t4", title: "House rent", amount: 22000, type: "expense", category: "Rent", date: dayOfThisMonth(1) },
      { id: "t5", title: "Electricity bill", amount: 1850, type: "expense", category: "Bills", date: dayOfThisMonth(7) },
      { id: "t6", title: "Weekly groceries", amount: 3450, type: "expense", category: "Groceries", date: dayOfThisMonth(3) },
      { id: "t7", title: "Supermarket top-up", amount: 2800, type: "expense", category: "Groceries", date: dayOfThisMonth(20) },
      { id: "t8", title: "Dinner with friends", amount: 1450, type: "expense", category: "Food", date: dayOfThisMonth(4) },
      { id: "t9", title: "Lunch order", amount: 450, type: "expense", category: "Food", date: dayOfThisMonth(14) },
      { id: "t10", title: "Cab to office", amount: 380, type: "expense", category: "Transport", date: dayOfThisMonth(6) },
      { id: "t11", title: "Petrol", amount: 1500, type: "expense", category: "Transport", date: dayOfThisMonth(15) },
      { id: "t12", title: "Wireless headphones", amount: 2499, type: "expense", category: "Shopping", date: dayOfThisMonth(9) },
      { id: "t13", title: "Movie tickets", amount: 900, type: "expense", category: "Entertainment", date: dayOfThisMonth(12) },
      { id: "t14", title: "Pharmacy", amount: 740, type: "expense", category: "Health", date: dayOfThisMonth(10) },
      { id: "t15", title: "Online course", amount: 499, type: "expense", category: "Education", date: dayOfThisMonth(11) },
    ],
    budgets: [
      { id: "b1", category: "Food", limit: 5000 },
      { id: "b2", category: "Groceries", limit: 6000 },
      { id: "b3", category: "Shopping", limit: 3000 },
      { id: "b4", category: "Entertainment", limit: 2000 },
    ],
    goals: [
      { id: "g1", title: "Emergency fund", target: 100000, saved: 35000 },
      { id: "g2", title: "New laptop", target: 80000, saved: 12000 },
    ],
    subscriptions: [
      { id: "s1", name: "Netflix", amount: 649, billingDay: 8 },
      { id: "s2", name: "Spotify", amount: 119, billingDay: 12 },
      { id: "s3", name: "Gym membership", amount: 1500, billingDay: 1 },
    ],
  };
}
