// Hearth & Ledger — the Alder household's budget data for November 2026.
// All figures are sample data written for this site. Totals are kept
// consistent: income $5,240, planned spending $4,631, spent so far $4,291.

export const HOUSEHOLD = {
  name: "The Alder Household",
  month: "November 2026",
  monthKey: "2026-11",
  members: "Mara & Dev Alder, plus Noor (9) and Jay (6)",
  currency: "USD",
};

export const INCOME = [
  { source: "Mara — teaching salary", amount: 2850 },
  { source: "Dev — warehouse supervisor salary", amount: 1800 },
  { source: "Dev — weekend furniture repairs", amount: 540 },
  { source: "Savings account interest", amount: 50 },
];

export const CATEGORIES = [
  { id: "housing", name: "Housing", planned: 1450, spent: 1450, color: "#2e5e4e", note: "Rent, paid on the 1st" },
  { id: "groceries", name: "Groceries", planned: 620, spent: 548, color: "#c96f4a", note: "Weekly shop at GreenMart" },
  { id: "utilities", name: "Utilities", planned: 215, spent: 198, color: "#3d6e8e", note: "Power, water, internet" },
  { id: "transport", name: "Transport", planned: 320, spent: 287, color: "#d9a441", note: "Fuel, bus passes, parking" },
  { id: "dining", name: "Dining Out", planned: 240, spent: 226, color: "#8a6fb8", note: "Two family meals out a week" },
  { id: "entertainment", name: "Entertainment", planned: 150, spent: 132, color: "#5b8c5a", note: "Cinema, books, games" },
  { id: "health", name: "Health", planned: 180, spent: 95, color: "#b3402e", note: "Pharmacy and check-ups" },
  { id: "kids", name: "Kids & School", planned: 260, spent: 214, color: "#4a7a96", note: "School lunches, clubs, supplies" },
  { id: "clothing", name: "Clothing & Home", planned: 190, spent: 167, color: "#a8763e", note: "Winter coats, bedding" },
  { id: "subscriptions", name: "Subscriptions", planned: 86, spent: 86, color: "#6b7f76", note: "Streaming, music, cloud" },
  { id: "savings", name: "Savings", planned: 800, spent: 800, color: "#1f4436", note: "Moved to savings on payday" },
  { id: "misc", name: "Miscellaneous", planned: 120, spent: 88, color: "#9a8f7a", note: "The buffer for surprises" },
];

export const TRANSACTIONS = [
  { date: "2026-11-25", merchant: "GreenMart Supermarket", category: "groceries", amount: 86.40, note: "Weekly shop" },
  { date: "2026-11-24", merchant: "Sunrise Diner", category: "dining", amount: 48.20, note: "Family dinner out" },
  { date: "2026-11-23", merchant: "Fuel Stop on 5th Ave", category: "transport", amount: 41.75, note: "Dev's car, full tank" },
  { date: "2026-11-22", merchant: "Riverside Pharmacy", category: "health", amount: 32.10, note: "Jay's cough syrup" },
  { date: "2026-11-21", merchant: "Corner Cinema", category: "entertainment", amount: 38.00, note: "Saturday film, four tickets" },
  { date: "2026-11-20", merchant: "GreenMart Supermarket", category: "groceries", amount: 94.15, note: "Weekly shop + baking supplies" },
  { date: "2026-11-18", merchant: "Kids' Bookstore", category: "kids", amount: 27.50, note: "Noor's reading list" },
  { date: "2026-11-17", merchant: "City Power Co.", category: "utilities", amount: 118.60, note: "October electricity bill" },
  { date: "2026-11-15", merchant: "Metro Transit", category: "transport", amount: 60.00, note: "Two monthly bus passes" },
  { date: "2026-11-14", merchant: "Farmers Market", category: "groceries", amount: 34.80, note: "Vegetables and eggs" },
  { date: "2026-11-12", merchant: "Thrift & Thread", category: "clothing", amount: 56.00, note: "Jay's winter coat" },
  { date: "2026-11-10", merchant: "School Canteen", category: "kids", amount: 42.00, note: "Two weeks of lunches" },
  { date: "2026-11-08", merchant: "GreenMart Supermarket", category: "groceries", amount: 78.90, note: "Weekly shop" },
  { date: "2026-11-05", merchant: "Stream & Sound", category: "subscriptions", amount: 15.99, note: "Family streaming plan" },
  { date: "2026-11-03", merchant: "Home Hardware", category: "clothing", amount: 24.30, note: "New bedding set" },
  { date: "2026-11-01", merchant: "Maple Court Rentals", category: "housing", amount: 1450.00, note: "November rent" },
];

export const BILLS = [
  { name: "Rent — Maple Court", amount: 1450.00, due: "Nov 1", status: "paid", detail: "Autopay from checking" },
  { name: "Electricity — City Power Co.", amount: 118.60, due: "Nov 12", status: "paid", detail: "Paid online Nov 11" },
  { name: "Internet — NorthLink", amount: 79.00, due: "Nov 15", status: "paid", detail: "Autopay from checking" },
  { name: "Water — City Water", amount: 46.20, due: "Nov 18", status: "paid", detail: "Paid online Nov 17" },
  { name: "Gym — Riverside Fitness", amount: 38.00, due: "Nov 25", status: "paid", detail: "Family membership" },
  { name: "Phone — NorthLink Mobile", amount: 95.00, due: "Nov 28", status: "due", detail: "Two lines, due in 2 days" },
  { name: "Streaming — Stream & Sound", amount: 15.99, due: "Nov 30", status: "due", detail: "Monthly family plan" },
  { name: "Home insurance — SafeHaven", amount: 142.00, due: "Nov 30", status: "due", detail: "Quarterly premium" },
];

export const GOALS = [
  { name: "Emergency fund", target: 6000, saved: 4250, note: "$1,750 to go — covers about 6 weeks of essentials" },
  { name: "Family vacation — the coast", target: 2400, saved: 1180, note: "$1,220 to go — booked for next July" },
  { name: "New car down payment", target: 8000, saved: 2050, note: "$5,950 to go — aiming for spring 2027" },
];

export const MONTHLY_SPENDING = [
  { month: "Jun", spent: 4180 },
  { month: "Jul", spent: 4320 },
  { month: "Aug", spent: 4090 },
  { month: "Sep", spent: 4450 },
  { month: "Oct", spent: 4380 },
  { month: "Nov", spent: 4291 },
];

export const TIPS = [
  { title: "Groceries are $72 under plan", body: "Three weekly shops came in under $95. Keep the list on the fridge door and shop once a week — the extra trips are where the budget leaks." },
  { title: "Dining out is close to its cap", body: "$226 of $240 is spent with four days left. One home-cooked family dinner instead of a takeaway keeps this envelope green." },
  { title: "Savings moved first, not last", body: "The $800 moved to savings on payday, before any spending. That one habit is why the emergency fund is at 71%." },
];
