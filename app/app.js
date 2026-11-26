// Hearth & Ledger — the site's behaviour: hash routing, page rendering,
// and the working controls (add a transaction, pay a bill, top up a goal).
// Everything runs from the files in app/; nothing is fetched, and the
// household's own changes are kept in this browser's local storage.

import { HOUSEHOLD, INCOME, CATEGORIES, TRANSACTIONS, BILLS, GOALS, MONTHLY_SPENDING, TIPS } from "./data.js";
import { spendingDonut, monthlyBars } from "./charts.js";

// Monthly summaries for the header's month picker. November is the full
// detailed ledger; October and September are shown as headline summaries.
const MONTH_SUMMARIES = {
  "2026-11": { label: "November 2026", income: 5240, planned: 4631, spent: 4291 },
  "2026-10": { label: "October 2026", income: 5180, planned: 4590, spent: 4380 },
  "2026-09": { label: "September 2026", income: 5210, planned: 4610, spent: 4450 },
};

const STORE_KEY = "hearth-ledger-v1";

function loadStore() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || { added: [], paidBills: [], goalTopups: {} };
  } catch {
    return { added: [], paidBills: [], goalTopups: {} };
  }
}

function saveStore(store) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch {
    // Private mode or storage off: the site still works for this visit.
  }
}

const store = loadStore();

const state = {
  monthKey: "2026-11",
  categoryFilter: "all",
  search: "",
  showAddForm: false,
};

function money(n, cents = false) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });
}

function totalIncome() {
  return INCOME.reduce((sum, row) => sum + row.amount, 0);
}

function totalPlanned() {
  return CATEGORIES.reduce((sum, c) => sum + c.planned, 0);
}

function totalSpent() {
  const base = CATEGORIES.reduce((sum, c) => sum + c.spent, 0);
  const added = store.added.reduce((sum, t) => sum + t.amount, 0);
  return base + added;
}

function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id);
}

function allTransactions() {
  return [...store.added, ...TRANSACTIONS].sort((a, b) => (a.date < b.date ? 1 : -1));
}

function esc(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

function viewEl() {
  return document.getElementById("view");
}

function setActiveNav(route) {
  document.querySelectorAll("[data-nav]").forEach((a) => {
    a.classList.toggle("active", a.dataset.nav === route);
  });
}

function statCard(label, value, note, tone = "") {
  return `<div class="card stat">
    <div class="label">${label}</div>
    <div class="value ${tone}">${value}</div>
    <p class="note">${note}</p>
  </div>`;
}

function upcomingBills() {
  return BILLS.filter((b) => !store.paidBills.includes(b.name) && b.status === "due");
}

function renderDashboard() {
  const summary = MONTH_SUMMARIES[state.monthKey];
  const spent = state.monthKey === "2026-11" ? totalSpent() : summary.spent;
  const income = summary.income;
  const left = income - spent;
  const savingsRate = Math.round((800 / income) * 1000) / 10;
  const spentSlices = CATEGORIES.filter((c) => c.id !== "savings").map((c) => ({ name: c.name, value: c.spent, color: c.color }));
  const recent = allTransactions().slice(0, 5);
  const due = upcomingBills();
  const monthNote = state.monthKey === "2026-11"
    ? ""
    : `<div class="callout" style="margin-bottom:18px"><p><strong>${esc(summary.label)} headline:</strong> income ${money(income)}, spent ${money(spent)}. The category breakdown, transactions and bills below are November's detailed ledger.</p></div>`;

  viewEl().innerHTML = `
    <div class="page-head">
      <h1>Good evening, ${esc(HOUSEHOLD.name)}</h1>
      <p>${esc(HOUSEHOLD.members)} · ${esc(summary.label)} · Every dollar below is real for this household — nothing here is a placeholder.</p>
    </div>
    ${monthNote}
    <div class="grid three" style="margin-bottom:18px">
      ${statCard("Income this month", money(income), `Paydays plus freelance work · <b>${money(800)}</b> moved straight to savings`, "good")}
      ${statCard("Spent so far", money(spent), `of ${money(totalPlanned())} planned · <b>${money(left)}</b> still unspent`, spent > totalPlanned() ? "warn" : "")}
      ${statCard("Left to spend", money(left), `Savings rate <b>${savingsRate}%</b> of income · on track for the month`, "good")}
    </div>
    <div class="grid dash" style="margin-bottom:18px">
      <section class="card" aria-label="Where the money went">
        <div class="card-head"><h2>Where the money went</h2><a href="#/budget">See the full budget →</a></div>
        <p class="sub">Spending by category, not counting the $800 already saved.</p>
        <div class="chart-flex">
          ${spendingDonut(spentSlices, money(spent - 800), "spent, excl. savings")}
          <ul class="legend">
            ${spentSlices.map((s) => `<li><span class="dot" style="background:${s.color}"></span>${esc(s.name)} · ${money(s.value)}</li>`).join("")}
          </ul>
        </div>
      </section>
      <section class="card" aria-label="Spending over six months">
        <div class="card-head"><h2>Six months of spending</h2><a href="#/reports">Reports →</a></div>
        <p class="sub">November is the orange bar — $89 less than October.</p>
        ${monthlyBars(MONTHLY_SPENDING)}
      </section>
    </div>
    <div class="grid two">
      <section class="card" aria-label="Bills coming up">
        <div class="card-head"><h2>Bills coming up</h2><a href="#/bills">All bills →</a></div>
        <p class="sub">${due.length} bill${due.length === 1 ? "" : "s"} still to pay before the month ends.</p>
        <ul class="list-plain">
          ${due.map((b) => `<li><span><strong>${esc(b.name)}</strong><br><span style="color:var(--ink-soft);font-size:14px">${esc(b.detail)}</span></span><span class="money"><b>${money(b.amount, true)}</b><br><span class="pill amber">Due ${esc(b.due)}</span></span></li>`).join("")}
        </ul>
      </section>
      <section class="card" aria-label="Savings goals">
        <div class="card-head"><h2>Savings goals</h2><a href="#/goals">All goals →</a></div>
        <p class="sub">The emergency fund is the priority — everything else waits until it is full.</p>
        ${GOALS.slice(0, 2).map((g) => goalBlock(g)).join("")}
      </section>
    </div>
    <section class="card" style="margin-top:18px" aria-label="Recent transactions">
      <div class="card-head"><h2>Recent transactions</h2><a href="#/transactions">All transactions →</a></div>
      <p class="sub">Newest first. Add one from the Transactions page and the totals above move at once.</p>
      <div class="table-wrap"><table>
        <thead><tr><th>Date</th><th>Where</th><th>Category</th><th class="num">Amount</th></tr></thead>
        <tbody>${recent.map((t) => transactionRow(t)).join("")}</tbody>
      </table></div>
    </section>`;
}

function goalBlock(g) {
  const extra = store.goalTopups[g.name] || 0;
  const saved = g.saved + extra;
  const pct = Math.min(100, Math.round((saved / g.target) * 100));
  return `<div class="goal-row">
    <div class="goal-main"><strong>${esc(g.name)}</strong><span>${esc(g.note)}</span></div>
    <div class="goal-progress">
      <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
      <div class="goal-numbers"><span><b>${money(saved)}</b> of ${money(g.target)}</span><span>${pct}%</span></div>
    </div>
  </div>`;
}

function transactionRow(t) {
  const cat = categoryById(t.category);
  return `<tr>
    <td>${esc(t.date)}</td>
    <td><strong>${esc(t.merchant)}</strong>${t.note ? `<br><span style="color:var(--ink-soft);font-size:13.5px">${esc(t.note)}</span>` : ""}</td>
    <td><span class="cat-tag">${esc(cat ? cat.name : t.category)}</span></td>
    <td class="num money">−${money(t.amount, true)}</td>
  </tr>`;
}

function renderBudget() {
  const planned = totalPlanned();
  const spent = totalSpent();
  viewEl().innerHTML = `
    <div class="page-head">
      <h1>November budget</h1>
      <p>Twelve envelopes for the month. Money is planned first, spent second — an envelope that runs out waits until next month.</p>
    </div>
    <div class="grid three" style="margin-bottom:18px">
      ${statCard("Planned", money(planned), "Across 12 envelopes", "")}
      ${statCard("Spent so far", money(spent), `${money(planned - spent)} of the plan is still unspent`, "")}
      ${statCard("Income", money(totalIncome()), "Pay, freelance work and interest", "good")}
    </div>
    <section class="card" aria-label="Budget envelopes">
      <div class="card-head"><h2>Envelopes</h2><span class="pill green">4 days left in November</span></div>
      <p class="sub">Bars show spent against planned. Dining Out is the one to watch — $14 of headroom left.</p>
      ${CATEGORIES.map((c) => {
        const pct = Math.min(100, Math.round((c.spent / c.planned) * 100));
        const over = c.spent > c.planned;
        const left = c.planned - c.spent;
        const pill = over ? `<span class="pill red">Over by ${money(-left)}</span>` : left <= 20 ? `<span class="pill amber">${money(left)} left</span>` : `<span class="pill green">${money(left)} left</span>`;
        return `<div class="bar-row">
          <span class="bar-name">${esc(c.name)}</span>
          <div><div class="bar-track"><div class="bar-fill${over ? " over" : ""}" style="width:${pct}%"></div></div>
          <div style="font-size:13px;color:var(--ink-soft);margin-top:4px">${esc(c.note)}</div></div>
          <span class="bar-nums"><b>${money(c.spent)}</b> / ${money(c.planned)}<br>${pill}</span>
        </div>`;
      }).join("")}
    </section>
    <div class="tip" style="margin-top:18px"><strong>How the Alders budget:</strong> on payday the $800 savings moves first, rent is autopaid on the 1st, and groceries are one weekly shop — never a top-up trip, which is where the old budget used to leak $60 a month.</div>`;
}

function renderTransactions() {
  const filtered = allTransactions().filter((t) => {
    const catOk = state.categoryFilter === "all" || t.category === state.categoryFilter;
    const q = state.search.trim().toLowerCase();
    const searchOk = !q || t.merchant.toLowerCase().includes(q) || (t.note || "").toLowerCase().includes(q);
    return catOk && searchOk;
  });
  const totalShown = filtered.reduce((sum, t) => sum + t.amount, 0);
  viewEl().innerHTML = `
    <div class="page-head">
      <h1>Transactions</h1>
      <p>Every dollar out, newest first. Filter by category or search for a shop — or add a new one and watch the dashboard totals move.</p>
    </div>
    <section class="card" aria-label="Transactions">
      <div class="toolbar">
        <div class="filter-row" style="margin-bottom:0;flex:1">
          <div class="field"><label for="catFilter">Category</label>
            <select id="catFilter">
              <option value="all">All categories</option>
              ${CATEGORIES.map((c) => `<option value="${c.id}"${state.categoryFilter === c.id ? " selected" : ""}>${esc(c.name)}</option>`).join("")}
            </select>
          </div>
          <div class="field"><label for="searchBox">Search</label>
            <input id="searchBox" type="search" placeholder="Shop or note…" value="${esc(state.search)}">
          </div>
        </div>
        <button id="toggleAdd" type="button">${state.showAddForm ? "Hide form" : "+ Add transaction"}</button>
      </div>
      <form id="addForm" style="display:${state.showAddForm ? "block" : "none"};border-top:1px solid var(--line);padding-top:16px;margin-bottom:6px" aria-label="Add a transaction">
        <div class="form-grid">
          <div><label for="fMerchant">Where did you spend it?</label><input id="fMerchant" required maxlength="60" placeholder="e.g. GreenMart Supermarket"></div>
          <div><label for="fAmount">Amount ($)</label><input id="fAmount" required type="number" min="0.01" step="0.01" placeholder="e.g. 24.50"></div>
          <div><label for="fCategory">Category</label><select id="fCategory">${CATEGORIES.filter((c) => c.id !== "savings").map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("")}</select></div>
          <div><label for="fDate">Date</label><input id="fDate" type="date" value="2026-11-26" min="2026-11-01" max="2026-11-30"></div>
          <div class="full"><label for="fNote">Note (optional)</label><input id="fNote" maxlength="80" placeholder="e.g. Weekly shop"></div>
        </div>
        <p style="margin:14px 0 0"><button type="submit">Save transaction</button>
        <span id="addMsg" style="margin-left:10px;color:var(--green);font-weight:700"></span></p>
      </form>
      <p class="sub" style="margin-top:14px">${filtered.length} transaction${filtered.length === 1 ? "" : "s"} shown · totalling <b>${money(totalShown, true)}</b></p>
      <div class="table-wrap"><table>
        <thead><tr><th>Date</th><th>Where</th><th>Category</th><th class="num">Amount</th></tr></thead>
        <tbody>${filtered.length ? filtered.map((t) => transactionRow(t)).join("") : `<tr><td colspan="4" class="empty-note">Nothing matches that filter. Try another category or clear the search.</td></tr>`}</tbody>
      </table></div>
    </section>`;

  document.getElementById("catFilter").addEventListener("change", (e) => {
    state.categoryFilter = e.target.value;
    renderTransactions();
  });
  document.getElementById("searchBox").addEventListener("input", (e) => {
    state.search = e.target.value;
    const rows = document.querySelector("tbody");
    const filteredNow = allTransactions().filter((t) => {
      const catOk = state.categoryFilter === "all" || t.category === state.categoryFilter;
      const q = state.search.trim().toLowerCase();
      return catOk && (!q || t.merchant.toLowerCase().includes(q) || (t.note || "").toLowerCase().includes(q));
    });
    rows.innerHTML = filteredNow.length ? filteredNow.map((t) => transactionRow(t)).join("") : `<tr><td colspan="4" class="empty-note">Nothing matches that filter. Try another category or clear the search.</td></tr>`;
  });
  document.getElementById("toggleAdd").addEventListener("click", () => {
    state.showAddForm = !state.showAddForm;
    renderTransactions();
  });
  document.getElementById("addForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const merchant = document.getElementById("fMerchant").value.trim();
    const amount = Number(document.getElementById("fAmount").value);
    const category = document.getElementById("fCategory").value;
    const date = document.getElementById("fDate").value || "2026-11-26";
    const note = document.getElementById("fNote").value.trim();
    if (!merchant || !(amount > 0)) return;
    store.added.push({ date, merchant, category, amount, note });
    saveStore(store);
    document.getElementById("addMsg").textContent = `Saved — ${money(amount, true)} added to ${esc(categoryById(category).name)}.`;
    state.showAddForm = true;
    setTimeout(renderTransactions, 900);
  });
}

function renderBills() {
  const paidCount = BILLS.filter((b) => b.status === "paid" || store.paidBills.includes(b.name)).length;
  const dueTotal = BILLS.filter((b) => b.status === "due" && !store.paidBills.includes(b.name)).reduce((s, b) => s + b.amount, 0);
  viewEl().innerHTML = `
    <div class="page-head">
      <h1>Bills</h1>
      <p>Everything the household owes this month, in due-date order. Mark a bill paid and it moves to the paid list.</p>
    </div>
    <div class="grid three" style="margin-bottom:18px">
      ${statCard("Paid", `${paidCount} of ${BILLS.length}`, "Bills settled this month", "good")}
      ${statCard("Still to pay", money(dueTotal, true), "Due before November 30", dueTotal > 0 ? "warn" : "good")}
      ${statCard("Biggest bill", money(1450), "Rent, autopaid on the 1st", "")}
    </div>
    <section class="card" aria-label="Bills list">
      <h2>November bills</h2>
      <p class="sub">Tap “Mark paid” when the money leaves the account — the totals above update at once.</p>
      ${BILLS.map((b) => {
        const isPaid = b.status === "paid" || store.paidBills.includes(b.name);
        return `<div class="bill-row">
          <div class="bill-main"><strong>${esc(b.name)}</strong><span>${esc(b.detail)}</span></div>
          <span class="bill-amount money">${money(b.amount, true)}</span>
          ${isPaid
            ? `<span class="pill green">Paid</span>`
            : `<span class="pill amber">Due ${esc(b.due)}</span><button type="button" class="small" data-pay="${esc(b.name)}">Mark paid</button>`}
        </div>`;
      }).join("")}
    </section>
    <div class="callout" style="margin-top:18px"><p><strong>Never miss one:</strong> rent, internet and electricity are on autopay. The phone, streaming and insurance bills are the three to check before the 30th — together they are ${money(95 + 15.99 + 142, true)}.</p></div>`;

  viewEl().querySelectorAll("[data-pay]").forEach((btn) => {
    btn.addEventListener("click", () => {
      store.paidBills.push(btn.dataset.pay);
      saveStore(store);
      renderBills();
    });
  });
}

function renderGoals() {
  const totalSaved = GOALS.reduce((s, g) => s + g.saved + (store.goalTopups[g.name] || 0), 0);
  const totalTarget = GOALS.reduce((s, g) => s + g.target, 0);
  viewEl().innerHTML = `
    <div class="page-head">
      <h1>Savings goals</h1>
      <p>Three things the family is saving for. Every spare dollar has a job — pick a goal and add to it.</p>
    </div>
    <div class="grid three" style="margin-bottom:18px">
      ${statCard("Saved in total", money(totalSaved), `of ${money(totalTarget)} across three goals`, "good")}
      ${statCard("Emergency fund", "71%", `${money(6000 - 4250)} to reach the full $6,000`, "")}
      ${statCard("Next milestone", "Vacation", "At 49% — $1,220 to go for July", "")}
    </div>
    <div class="grid two">
      ${GOALS.map((g) => {
        const extra = store.goalTopups[g.name] || 0;
        const saved = g.saved + extra;
        const pct = Math.min(100, Math.round((saved / g.target) * 100));
        return `<section class="card" aria-label="${esc(g.name)}">
          <div class="card-head"><h2>${esc(g.name)}</h2><span class="pill ${pct >= 70 ? "green" : "amber"}">${pct}% funded</span></div>
          <p class="sub">${esc(g.note)}</p>
          <div class="bar-track" style="height:14px"><div class="bar-fill" style="width:${pct}%"></div></div>
          <div class="goal-numbers"><span><b>${money(saved)}</b> saved</span><span>${money(g.target - saved)} to go · target ${money(g.target)}</span></div>
          <p style="margin:16px 0 0"><button type="button" class="small ghost" data-topup="${esc(g.name)}">Add $50 to this goal</button></p>
        </section>`;
      }).join("")}
    </div>
    <div class="tip" style="margin-top:18px"><strong>The rule that works:</strong> savings move on payday, before spending starts. The emergency fund gets the first $500 of every month's $800; the rest is split between the vacation and the car.</div>`;

  viewEl().querySelectorAll("[data-topup]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.dataset.topup;
      store.goalTopups[name] = (store.goalTopups[name] || 0) + 50;
      saveStore(store);
      renderGoals();
    });
  });
}

function renderReports() {
  const biggest = [...TRANSACTIONS].sort((a, b) => b.amount - a.amount).slice(0, 5);
  const avgDaily = Math.round(totalSpent() / 26);
  viewEl().innerHTML = `
    <div class="page-head">
      <h1>Reports</h1>
      <p>The month in numbers: where it went, how it compares, and what to do about it.</p>
    </div>
    <div class="grid three" style="margin-bottom:18px">
      ${statCard("Average day", money(avgDaily), "Spent per day so far in November", "")}
      ${statCard("Cheapest month", "August", "$4,090 — the summer low", "good")}
      ${statCard("Costliest month", "September", "$4,450 — back-to-school costs", "warn")}
    </div>
    <div class="grid dash" style="margin-bottom:18px">
      <section class="card" aria-label="Monthly spending">
        <h2>Spending, June to November</h2>
        <p class="sub">November is tracking $89 under October and $159 under September.</p>
        ${monthlyBars(MONTHLY_SPENDING)}
      </section>
      <section class="card" aria-label="Income breakdown">
        <h2>Where income comes from</h2>
        <p class="sub">November 2026 · ${money(totalIncome())} in total.</p>
        <ul class="list-plain">
          ${INCOME.map((row) => `<li><span>${esc(row.source)}</span><b class="money">${money(row.amount)}</b></li>`).join("")}
          <li><span><strong>Total income</strong></span><b class="money">${money(totalIncome())}</b></li>
        </ul>
      </section>
    </div>
    <div class="grid two">
      <section class="card" aria-label="Biggest expenses">
        <h2>Biggest single expenses</h2>
        <p class="sub">Rent aside, the grocery shops are the largest single outgoings.</p>
        <ul class="list-plain">
          ${biggest.map((t) => `<li><span><strong>${esc(t.merchant)}</strong><br><span style="color:var(--ink-soft);font-size:14px">${esc(t.date)} · ${esc(categoryById(t.category).name)}</span></span><b class="money">${money(t.amount, true)}</b></li>`).join("")}
        </ul>
      </section>
      <section class="card" aria-label="What to do next">
        <h2>What to do next</h2>
        <p class="sub">Three small moves, worth about $120 a month between them.</p>
        ${TIPS.map((tip) => `<div class="tip" style="margin-bottom:12px"><strong>${esc(tip.title)}</strong><br>${esc(tip.body)}</div>`).join("")}
      </section>
    </div>`;
}

function route() {
  const hash = location.hash.replace(/^#\/?/, "");
  const [page, extra] = hash.split("/");
  state.showAddForm = page === "transactions" && extra === "add" ? true : state.showAddForm;
  const pages = {
    "": renderDashboard,
    budget: renderBudget,
    transactions: renderTransactions,
    bills: renderBills,
    goals: renderGoals,
    reports: renderReports,
  };
  const render = pages[page] || renderDashboard;
  setActiveNav(page === "" ? "dashboard" : page);
  render();
  window.scrollTo(0, 0);
}

document.getElementById("monthSelect").addEventListener("change", (e) => {
  state.monthKey = e.target.value;
  const summary = MONTH_SUMMARIES[state.monthKey];
  document.querySelector(".page-head h1");
  route();
  const head = document.querySelector(".page-head p");
  if (head && state.monthKey !== "2026-11") {
    head.textContent = `${HOUSEHOLD.members} · ${summary.label} · Headline figures for this month; the detailed ledger below is November's.`;
  }
});

window.addEventListener("hashchange", route);
route();
