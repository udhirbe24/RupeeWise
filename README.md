# RupeeWise

Mindful Personal Finance & Wealth Management Platform built for university students and early-career earners in India. RupeeWise tracks income, expenses, monthly category budgets, savings goals, recurring subscriptions, and rule-based financial insights using plain HTML5, CSS3, Vanilla JavaScript, and a zero-dependency Node.js backend.

- **Live Demo (GitHub Pages)**: https://udhirbe24.github.io/RupeeWise/ (runs in browser static mode using `localStorage`)
- **Local Mode**: Stores account credentials and financial records locally on the host machine via `server.js` with no external npm packages, no bank account linking, and no SMS access.

---

## Features

- **Account Isolation & Security**: Per-user registration and login with `scrypt` password hashing, `crypto.timingSafeEqual` verification, `HttpOnly` session cookies, and isolated `data/user-<id>.json` storage written atomically via temporary files.
- **Monthly Dashboard**: Time-of-day greeting, 4 summary KPIs (Income, Expenses, Balance, Savings Rate), category spending bars, upcoming bills sorted by due date, and the 5 most recent transactions.
- **Full Transaction Ledger**: Add income/expenses, search by title or category (press `/` to focus search), filter by type, delete entries, and export to CSV (with spreadsheet formula-injection protection).
- **Budgets with Early Alerts**: Set one monthly limit per expense category with colour-coded progress bars (green `< 80%`, amber `80%–100%`, red `> 100%`) and toast alerts when adding expenses.
- **Savings Goals & Subscriptions**: Create savings targets with incremental contributions, track recurring bills (billing day `1–28`) with monthly/yearly totals, and view 6-month Analytics and threshold-based Insights.
- **Sample Data Demo**: First-time logins automatically initialize a realistic Indian Rupee (`₹`) sample dataset (`makeSampleData()`), which can also be restored from Settings.

---

## Pages

| Page | File | Description |
| :--- | :--- | :--- |
| Landing | `rupewise-website/index.html` | Product overview, features, and onboarding steps |
| Log in / Register | `rupewise-website/login.html` | Tabbed authentication view |
| Dashboard | `rupewise-website/dashboard.html` | Monthly summary, category bars, upcoming bills, recent transactions |
| Transactions | `rupewise-website/transactions.html` | Add, search (`/`), filter, delete, and CSV export |
| Budgets | `rupewise-website/budgets.html` | Monthly spending limits and progress status per category |
| Savings Goals | `rupewise-website/goals.html` | Savings targets with inline "Add money" updates |
| Subscriptions | `rupewise-website/subscriptions.html` | Recurring monthly bills (`1–28`) and annual totals |
| Analytics | `rupewise-website/analytics.html` | 6-month income vs. expenses chart and category shares |
| Insights | `rupewise-website/insights.html` | Threshold-based recommendations from account numbers |
| Profile | `rupewise-website/profile.html` | Username, avatar initial, record counts, and logout |
| Settings | `rupewise-website/settings.html` | Reset account data to the default sample dataset |

---

## Tech Stack

- **Backend**: Node.js built-in `http`, `fs`, `path`, and `crypto` modules (`rupewise-website/server.js`, zero npm dependencies)
- **Frontend**: HTML5, CSS3 custom properties (`global.css` + 11 per-page stylesheets), Vanilla JavaScript with `fetch`
- **Storage**: Local JSON files under `rupewise-website/data/` (gitignored)
- **Typography**: Inter (Google Fonts)

---

## Running Locally

### Prerequisites
- [Node.js](https://nodejs.org/) (LTS recommended)

### Option 1: Windows Launcher
Double-click `rupewise-website/start-rupewise.bat`. It verifies Node.js is installed, starts the server on port `5050`, and opens `http://localhost:5050` in your browser.

### Option 2: Terminal
```bash
cd rupewise-website
node server.js
```
Then open `http://localhost:5050` in your browser. (You can override the port with the `PORT` environment variable.)

---

## Project Structure

```text
.
├── RupeeWise_Mini_Project_Report.pdf   # UCS542: UI/UX Design Mini Project Report (with UI screenshots)
├── README.md
├── .gitignore
└── rupewise-website/
    ├── server.js                       # HTTP server, auth & JSON data API
    ├── package.json
    ├── start-rupewise.bat              # Windows one-click launcher (port 5050)
    ├── *.html                          # 11 application pages
    ├── css/                            # global.css + per-page stylesheets
    ├── js/                             # data.js, common.js, sidebar.js + page scripts
    └── data/                           # Created at runtime for users.json & user-<id>.json
```

---

## Academic Context

- **Course**: UCS542: UI/UX Design (Mini Project)
- **Institution**: Thapar Institute of Engineering and Technology, Patiala
- **Submitted By**: Uday Dhir (`1024030168`)
- **Under the Guidance of**: Ms. Mandeep Kaur
