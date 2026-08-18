/* ============================================================
   Phambuka GAS ERP — data store (localStorage), seed & helpers
   ============================================================ */
"use strict";

var VAT_RATE = 0.15; // South African VAT
var CURRENCY = "ZAR";

var KEYS = {
  customers: "phambuka:customers",
  products: "phambuka:products",
  quotes: "phambuka:quotes",
  invoices: "phambuka:invoices",
  orders: "phambuka:orders",
  deliveries: "phambuka:deliveries",
  employees: "phambuka:employees",
  counters: "phambuka:counters",
  seeded: "phambuka:seeded:v1",
  theme: "phambuka:theme",
};

/* ---------- low-level storage ---------- */
function _load(key, fallback) {
  try {
    var raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}
function _save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

/* ---------- helpers ---------- */
function uid(prefix) {
  return prefix + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function esc(v) {
  if (v === null || v === undefined) return "";
  return String(v)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

var _money = new Intl.NumberFormat("en-ZA", { style: "currency", currency: CURRENCY, minimumFractionDigits: 2 });
function money(v) { return _money.format(Number(v) || 0); }

var _dateFmt = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" });
function fmtDate(v) {
  if (!v) return "\u2014";
  var d = new Date(String(v).length === 10 ? v + "T00:00:00" : v);
  if (isNaN(d.getTime())) return "\u2014";
  return _dateFmt.format(d);
}
function todayISO() { return new Date().toISOString().slice(0, 10); }
function addDaysISO(iso, days) {
  var d = new Date((iso || todayISO()) + "T00:00:00");
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}
function initials(name) {
  return String(name || "?").split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join("");
}
function num(v) { return Number(v) || 0; }

/* ---------- document totals ---------- */
function docTotals(items) {
  var subtotal = (items || []).reduce(function (s, it) { return s + num(it.qty) * num(it.price); }, 0);
  var vat = subtotal * VAT_RATE;
  return { subtotal: subtotal, vat: vat, total: subtotal + vat };
}

/* ---------- status metadata (label -> badge colour) ---------- */
var STATUS_COLORS = {
  // quotes
  Draft: "gray", Sent: "blue", Accepted: "green", Declined: "red",
  // invoices
  Unpaid: "amber", Paid: "green", Overdue: "red",
  // orders
  Logged: "blue", Processing: "amber", Fulfilled: "green", Cancelled: "gray",
  // deliveries
  Scheduled: "blue", "In Transit": "amber", Delivered: "green", Failed: "red",
  // employees
  Active: "green", "On Leave": "amber", Terminated: "gray",
};
function statusColor(s) { return STATUS_COLORS[s] || "gray"; }

var QUOTE_STATUSES = ["Draft", "Sent", "Accepted", "Declined"];
var INVOICE_STATUSES = ["Unpaid", "Paid", "Overdue"];
var ORDER_STATUSES = ["Logged", "Processing", "Fulfilled", "Cancelled"];
var DELIVERY_STATUSES = ["Scheduled", "In Transit", "Delivered", "Failed"];
var EMPLOYEE_STATUSES = ["Active", "On Leave", "Terminated"];
var CUSTOMER_TYPES = ["Residential", "Commercial", "Industrial"];
var DEPARTMENTS = ["Operations", "Sales", "Delivery", "Finance", "Admin"];
var EMPLOYMENT_TYPES = ["Full-time", "Part-time", "Contract"];
var PRODUCT_CATEGORIES = ["Refill", "Cylinder", "Bulk", "Accessory"];

/* ---------- data access ---------- */
var DB = {
  customers: function () { return _load(KEYS.customers, []); },
  products: function () { return _load(KEYS.products, []); },
  quotes: function () { return _load(KEYS.quotes, []); },
  invoices: function () { return _load(KEYS.invoices, []); },
  orders: function () { return _load(KEYS.orders, []); },
  deliveries: function () { return _load(KEYS.deliveries, []); },
  employees: function () { return _load(KEYS.employees, []); },

  save: function (name, list) { _save(KEYS[name], list); },

  find: function (name, id) {
    var list = _load(KEYS[name], []);
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  },
  upsert: function (name, record) {
    var list = _load(KEYS[name], []);
    var idx = -1;
    for (var i = 0; i < list.length; i++) if (list[i].id === record.id) { idx = i; break; }
    if (idx >= 0) list[idx] = record; else list.push(record);
    _save(KEYS[name], list);
    return record;
  },
  remove: function (name, id) {
    var list = _load(KEYS[name], []).filter(function (r) { return r.id !== id; });
    _save(KEYS[name], list);
  },

  customer: function (id) { return DB.find("customers", id); },
  product: function (id) { return DB.find("products", id); },

  nextNumber: function (kind) {
    var counters = _load(KEYS.counters, {});
    var prefixes = { quote: "QUO", invoice: "INV", order: "ORD", delivery: "DEL" };
    var start = counters[kind] || 1000;
    var next = start + 1;
    counters[kind] = next;
    _save(KEYS.counters, counters);
    return prefixes[kind] + "-" + next;
  },

  /* adjust product stock by delta (can be negative); never below 0 */
  adjustStock: function (productId, delta) {
    var list = _load(KEYS.products, []);
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === productId) {
        list[i].stock = Math.max(0, num(list[i].stock) + num(delta));
        break;
      }
    }
    _save(KEYS.products, list);
  },
};

/* ---------- seed ---------- */
function seedIfNeeded() {
  if (localStorage.getItem(KEYS.seeded)) return;
  var now = new Date().toISOString();

  var customers = [
    { id: "cus-zanele", name: "Zanele Household", type: "Residential", contact: "Zanele Ngcobo", email: "zanele.n@example.co.za", phone: "+27 82 461 0092", address: "14 Marigold Ave, Durban North, KZN", createdAt: now },
    { id: "cus-umhlanga", name: "Umhlanga Bistro", type: "Commercial", contact: "Rajesh Naidoo", email: "orders@umhlangabistro.co.za", phone: "+27 31 566 3321", address: "8 Chartwell Dr, Umhlanga Rocks, KZN", createdAt: now },
    { id: "cus-phoenix", name: "Phoenix Industrial Park", type: "Industrial", contact: "Facilities Dept", email: "procure@phoenixpark.co.za", phone: "+27 31 500 7788", address: "Unit 3, Phoenix Ind. Park, Phoenix, KZN", createdAt: now },
    { id: "cus-kwamashu", name: "KwaMashu Spaza Store", type: "Commercial", contact: "Bhekani Zulu", email: "bhekani.spaza@example.co.za", phone: "+27 79 220 5510", address: "H Section 221, KwaMashu, KZN", createdAt: now },
    { id: "cus-thabo", name: "Thabo Nkosi", type: "Residential", contact: "Thabo Nkosi", email: "thabo.nkosi@example.co.za", phone: "+27 83 774 1188", address: "22 Acacia Rd, Pinetown, KZN", createdAt: now },
  ];

  var products = [
    { id: "prd-lpg5", sku: "LPG-5R", name: "5kg Cylinder Refill", size: "5kg", category: "Refill", unit: "cylinder", price: 210, cost: 150, stock: 8, reorder: 20 },
    { id: "prd-lpg9", sku: "LPG-9R", name: "9kg Cylinder Refill", size: "9kg", category: "Refill", unit: "cylinder", price: 340, cost: 250, stock: 124, reorder: 40 },
    { id: "prd-lpg19", sku: "LPG-19R", name: "19kg Cylinder Refill", size: "19kg", category: "Refill", unit: "cylinder", price: 690, cost: 520, stock: 62, reorder: 25 },
    { id: "prd-lpg48", sku: "LPG-48R", name: "48kg Cylinder Refill", size: "48kg", category: "Refill", unit: "cylinder", price: 1650, cost: 1300, stock: 18, reorder: 20 },
    { id: "prd-lpg9new", sku: "LPG-9N", name: "9kg Cylinder (New, Filled)", size: "9kg", category: "Cylinder", unit: "cylinder", price: 780, cost: 600, stock: 34, reorder: 15 },
    { id: "prd-bulk", sku: "LPG-BULK", name: "Bulk LPG", size: "per kg", category: "Bulk", unit: "kg", price: 34, cost: 27, stock: 5200, reorder: 1000 },
    { id: "prd-reg", sku: "ACC-REG", name: "Regulator + Hose Kit", size: "\u2014", category: "Accessory", unit: "unit", price: 260, cost: 180, stock: 46, reorder: 20 },
  ];

  var employees = [
    { id: "emp-sipho", name: "Sipho Dlamini", role: "Operations Manager", department: "Operations", employmentType: "Full-time", email: "sipho@phambukagas.co.za", phone: "+27 82 100 2003", salary: 42000, hireDate: "2022-03-01", status: "Active" },
    { id: "emp-nomsa", name: "Nomsa Khumalo", role: "Sales Consultant", department: "Sales", employmentType: "Full-time", email: "nomsa@phambukagas.co.za", phone: "+27 83 220 4411", salary: 24000, hireDate: "2023-06-15", status: "Active" },
    { id: "emp-bongani", name: "Bongani Mthembu", role: "Delivery Driver", department: "Delivery", employmentType: "Full-time", email: "bongani@phambukagas.co.za", phone: "+27 79 553 9987", salary: 16500, hireDate: "2023-01-10", status: "Active" },
    { id: "emp-ayanda", name: "Ayanda Zulu", role: "Accountant", department: "Finance", employmentType: "Full-time", email: "ayanda@phambukagas.co.za", phone: "+27 84 611 7742", salary: 32000, hireDate: "2021-09-20", status: "On Leave" },
    { id: "emp-lerato", name: "Lerato Moloi", role: "Warehouse Assistant", department: "Operations", employmentType: "Part-time", email: "lerato@phambukagas.co.za", phone: "+27 76 902 1156", salary: 12000, hireDate: "2024-02-05", status: "Active" },
    { id: "emp-jabu", name: "Jabu Ndlovu", role: "Delivery Driver", department: "Delivery", employmentType: "Contract", email: "jabu@phambukagas.co.za", phone: "+27 71 448 3320", salary: 14000, hireDate: "2024-11-01", status: "Active" },
  ];

  function item(pid, qty) {
    var p = products.filter(function (x) { return x.id === pid; })[0];
    return { productId: pid, name: p.name, size: p.size, qty: qty, price: p.price };
  }

  var t = todayISO();
  var quotes = [
    { id: "quo-1", number: "QUO-1001", customerId: "cus-umhlanga", date: addDaysISO(t, -6), validUntil: addDaysISO(t, 8), status: "Sent", items: [item("prd-lpg19", 6), item("prd-reg", 2)], notes: "Restaurant monthly supply.", createdAt: now, invoiceId: null },
    { id: "quo-2", number: "QUO-1002", customerId: "cus-phoenix", date: addDaysISO(t, -2), validUntil: addDaysISO(t, 12), status: "Draft", items: [item("prd-lpg48", 8)], notes: "Awaiting procurement sign-off.", createdAt: now, invoiceId: null },
  ];

  var invoices = [
    { id: "inv-1", number: "INV-1001", customerId: "cus-zanele", date: addDaysISO(t, -20), dueDate: addDaysISO(t, -6), status: "Paid", items: [item("prd-lpg9", 1)], notes: "", createdAt: now, quoteId: null, paidAt: addDaysISO(t, -14) },
    { id: "inv-2", number: "INV-1002", customerId: "cus-kwamashu", date: addDaysISO(t, -12), dueDate: addDaysISO(t, 2), status: "Unpaid", items: [item("prd-lpg9", 8), item("prd-lpg19", 3)], notes: "Spaza resale stock.", createdAt: now, quoteId: null, paidAt: null },
    { id: "inv-3", number: "INV-1003", customerId: "cus-phoenix", date: addDaysISO(t, -40), dueDate: addDaysISO(t, -10), status: "Overdue", items: [item("prd-lpg48", 5), item("prd-bulk", 300)], notes: "", createdAt: now, quoteId: null, paidAt: null },
  ];

  var orders = [
    { id: "ord-1", number: "ORD-1001", customerId: "cus-zanele", date: addDaysISO(t, -1), status: "Processing", items: [item("prd-lpg9", 2)], notes: "Call on arrival.", createdAt: now, deliveryId: "del-1" },
    { id: "ord-2", number: "ORD-1002", customerId: "cus-umhlanga", date: t, status: "Logged", items: [item("prd-lpg19", 4)], notes: "", createdAt: now, deliveryId: null },
    { id: "ord-3", number: "ORD-1003", customerId: "cus-kwamashu", date: addDaysISO(t, -3), status: "Fulfilled", items: [item("prd-lpg9", 8), item("prd-lpg19", 3)], notes: "", createdAt: now, deliveryId: "del-2" },
  ];

  var deliveries = [
    { id: "del-1", number: "DEL-1001", orderId: "ord-1", customerId: "cus-zanele", driver: "emp-bongani", vehicle: "ND 512-345", address: "14 Marigold Ave, Durban North, KZN", scheduledDate: addDaysISO(t, 1), status: "Scheduled", notes: "", createdAt: now },
    { id: "del-2", number: "DEL-1002", orderId: "ord-3", customerId: "cus-kwamashu", driver: "emp-jabu", vehicle: "ND 778-991", address: "H Section 221, KwaMashu, KZN", scheduledDate: addDaysISO(t, -2), status: "Delivered", notes: "Left with store owner.", createdAt: now },
  ];

  _save(KEYS.customers, customers);
  _save(KEYS.products, products);
  _save(KEYS.employees, employees);
  _save(KEYS.quotes, quotes);
  _save(KEYS.invoices, invoices);
  _save(KEYS.orders, orders);
  _save(KEYS.deliveries, deliveries);
  _save(KEYS.counters, { quote: 1002, invoice: 1003, order: 1003, delivery: 1002 });
  localStorage.setItem(KEYS.seeded, "1");
}

/* ---------- theme ---------- */
var Theme = {
  get: function () { return document.documentElement.getAttribute("data-theme") || "light"; },
  set: function (t) {
    document.documentElement.setAttribute("data-theme", t);
    try { localStorage.setItem(KEYS.theme, t); } catch (e) {}
  },
  toggle: function () { Theme.set(Theme.get() === "dark" ? "light" : "dark"); },
};
