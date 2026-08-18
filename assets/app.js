/* ============================================================
   Phambuka GAS ERP — application (router, views, actions)
   Depends on assets/store.js
   ============================================================ */
"use strict";

var view = document.getElementById("view");
var topbarTitle = document.getElementById("topbar-title");

/* ---------- render helpers ---------- */
function render(html) {
  view.innerHTML = html;
  window.scrollTo(0, 0);
}
function pageHead(title, sub, actions) {
  return (
    '<div class="page-head"><div>' +
    '<h1 class="page-title">' + esc(title) + "</h1>" +
    (sub ? '<p class="page-sub">' + esc(sub) + "</p>" : "") +
    "</div>" +
    (actions ? '<div class="page-actions">' + actions + "</div>" : "") +
    "</div>"
  );
}
function badge(status) {
  return '<span class="badge ' + statusColor(status) + '">' + esc(status) + "</span>";
}
function iconEl(paths) { return '<svg viewBox="0 0 24 24" class="icon">' + paths + "</svg>"; }
function plusBtn(href, label) {
  return '<a class="btn btn-primary" href="' + href + '">' + iconEl('<path d="M12 5v14M5 12h14"/>') + esc(label) + "</a>";
}
function backLink(href, label) {
  return '<a class="link backlink" href="' + href + '">' + iconEl('<path d="m15 18-6-6 6-6"/>') + esc(label) + "</a>";
}
function emptyState(msg, actionHtml) {
  return (
    '<div class="empty">' +
    iconEl('<path d="M3 7h18M3 12h18M3 17h18"/>') +
    "<div>" + esc(msg) + "</div>" +
    (actionHtml ? '<div style="margin-top:14px">' + actionHtml + "</div>" : "") +
    "</div>"
  );
}
function customerName(id) { var c = DB.customer(id); return c ? c.name : "\u2014"; }
function customerLink(id) {
  var c = DB.customer(id);
  if (!c) return "\u2014";
  return '<a class="primary-cell" href="#/customers/' + esc(c.id) + '">' + esc(c.name) + "</a>";
}
function employeeName(id) { var e = DB.find("employees", id); return e ? e.name : "\u2014"; }
function money0(v) { return money(v); }
function sortByDateDesc(list, field) {
  return list.slice().sort(function (a, b) { return String(b[field] || "").localeCompare(String(a[field] || "")); });
}

/* ============================================================
   DASHBOARD
   ============================================================ */
function viewDashboard() {
  var customers = DB.customers();
  var invoices = DB.invoices();
  var orders = DB.orders();
  var deliveries = DB.deliveries();
  var products = DB.products();

  var revenuePaid = invoices.filter(function (i) { return i.status === "Paid"; })
    .reduce(function (s, i) { return s + docTotals(i.items).total; }, 0);
  var outstanding = invoices.filter(function (i) { return i.status === "Unpaid" || i.status === "Overdue"; })
    .reduce(function (s, i) { return s + docTotals(i.items).total; }, 0);
  var activeOrders = orders.filter(function (o) { return o.status === "Logged" || o.status === "Processing"; }).length;
  var pendingDeliveries = deliveries.filter(function (d) { return d.status === "Scheduled" || d.status === "In Transit"; });
  var lowStock = products.filter(function (p) { return num(p.stock) <= num(p.reorder); });

  function stat(label, value, hint, paths) {
    return (
      '<div class="card stat"><div class="stat-top">' +
      '<span class="stat-label">' + esc(label) + "</span>" +
      '<span class="stat-ico">' + iconEl(paths) + "</span></div>" +
      '<div class="stat-value">' + value + "</div>" +
      (hint ? '<div class="stat-hint">' + esc(hint) + "</div>" : "") +
      "</div>"
    );
  }

  var recent = sortByDateDesc(orders, "date").slice(0, 6);
  var orderRows = recent.length
    ? recent.map(function (o) {
        var tt = docTotals(o.items);
        return "<tr>" +
          '<td><a class="primary-cell" href="#/orders/' + esc(o.id) + '">' + esc(o.number) + "</a></td>" +
          "<td>" + customerLink(o.customerId) + "</td>" +
          '<td class="nowrap muted">' + fmtDate(o.date) + "</td>" +
          "<td>" + badge(o.status) + "</td>" +
          '<td class="num nowrap">' + money(tt.total) + "</td>" +
          "</tr>";
      }).join("")
    : '<tr><td colspan="5"><div class="empty" style="padding:26px">No orders yet.</div></td></tr>';

  var lowRows = lowStock.length
    ? lowStock.map(function (p) {
        return "<tr>" +
          '<td><span class="primary-cell">' + esc(p.name) + "</span><div class=\"subcell\">" + esc(p.sku) + "</div></td>" +
          '<td class="num"><span class="badge red plain">' + num(p.stock) + "</span></td>" +
          '<td class="num muted">' + num(p.reorder) + "</td>" +
          "</tr>";
      }).join("")
    : '<tr><td colspan="3"><div class="empty" style="padding:26px">All stock above reorder levels.</div></td></tr>';

  var delRows = pendingDeliveries.length
    ? sortByDateDesc(pendingDeliveries, "scheduledDate").reverse().slice(0, 5).map(function (d) {
        return '<div class="kv"><span class="k">' + esc(customerName(d.customerId)) +
          '<div class="subcell">' + esc(d.number) + " \u00b7 " + esc(employeeName(d.driver)) + "</div></span>" +
          '<span class="v" style="text-align:right">' + fmtDate(d.scheduledDate) + "<div style=\"margin-top:4px\">" + badge(d.status) + "</div></span></div>";
      }).join("")
    : '<div class="empty" style="padding:20px">No pending deliveries.</div>';

  render(
    pageHead("Dashboard", "Overview of sales, operations and stock for Phambuka GAS.", plusBtn("#/orders/new", "Log Order")) +
    '<div class="grid stat-grid">' +
    stat("Customers", String(customers.length), "Active accounts", '<path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/>') +
    stat("Revenue (paid)", money(revenuePaid), "Settled invoices", '<path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>') +
    stat("Outstanding", money(outstanding), "Unpaid + overdue", '<path d="M12 8v4l3 2"/><circle cx="12" cy="12" r="9"/>') +
    stat("Pending deliveries", String(pendingDeliveries.length), activeOrders + " active orders", '<path d="M1 3h15v13H1z"/><path d="M16 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>') +
    "</div>" +
    '<div class="detail-grid" style="margin-top:20px">' +
    '<div class="panel"><div class="panel-head"><h2 class="panel-title">Recent orders</h2><a class="link" href="#/orders">View all</a></div>' +
    '<div class="table-wrap"><table><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Status</th><th class="num">Total</th></tr></thead><tbody>' + orderRows + "</tbody></table></div></div>" +
    '<div class="panel"><div class="panel-head"><h2 class="panel-title">Low stock</h2><a class="link" href="#/stock">Stock</a></div>' +
    '<div class="table-wrap"><table><thead><tr><th>Product</th><th class="num">Qty</th><th class="num">Reorder</th></tr></thead><tbody>' + lowRows + "</tbody></table></div></div>" +
    "</div>" +
    '<div class="panel"><div class="panel-head"><h2 class="panel-title">Upcoming deliveries</h2><a class="link" href="#/deliveries">Schedule</a></div><div class="section-pad">' + delRows + "</div></div>"
  );
}

/* ============================================================
   CUSTOMERS
   ============================================================ */
function viewCustomers() {
  var customers = DB.customers();
  var body;
  if (!customers.length) {
    body = emptyState("No customers yet.", plusBtn("#/customers/new", "New Customer"));
  } else {
    var rows = customers.map(function (c) {
      var orders = DB.orders().filter(function (o) { return o.customerId === c.id; }).length;
      return "<tr>" +
        '<td><div class="cell-user"><span class="avatar">' + esc(initials(c.name)) + "</span>" +
        '<div><a class="primary-cell" href="#/customers/' + esc(c.id) + '">' + esc(c.name) + "</a>" +
        '<div class="subcell">' + esc(c.contact || "") + "</div></div></div></td>" +
        "<td>" + typeBadge(c.type) + "</td>" +
        '<td class="muted nowrap">' + esc(c.phone || "\u2014") + "</td>" +
        '<td class="muted">' + esc(c.email || "\u2014") + "</td>" +
        '<td class="num">' + orders + "</td>" +
        "</tr>";
    }).join("");
    body = '<div class="panel"><div class="table-wrap"><table><thead><tr><th>Customer</th><th>Type</th><th>Phone</th><th>Email</th><th class="num">Orders</th></tr></thead><tbody>' + rows + "</tbody></table></div></div>";
  }
  render(pageHead("Customers", customers.length + " account" + (customers.length === 1 ? "" : "s"), plusBtn("#/customers/new", "New Customer")) + body);
}
function typeBadge(type) {
  var c = type === "Industrial" ? "purple" : type === "Commercial" ? "blue" : "gray";
  return '<span class="badge ' + c + '">' + esc(type) + "</span>";
}
function viewCustomerNew() {
  render(
    pageHead("New Customer", "Add a customer account.") +
    backLink("#/customers", "Back to customers") +
    '<form class="panel section-pad form" data-form="customer">' +
    '<div class="alert" data-role="error" style="display:none"></div>' +
    '<div class="form-grid cols-2">' +
    fieldInput("Business / customer name", "name", "e.g. Umhlanga Bistro", true) +
    fieldSelect("Customer type", "type", CUSTOMER_TYPES) +
    fieldInput("Contact person", "contact", "e.g. Jane Doe") +
    fieldInput("Phone", "phone", "+27 ...") +
    fieldInput("Email", "email", "name@example.co.za", false, "email") +
    fieldInput("Address", "address", "Street, suburb, city") +
    "</div>" +
    formButtons("Save customer", "#/customers")
  );
}
function viewCustomerDetail(id) {
  var c = DB.customer(id);
  if (!c) return notFound("Customer", "#/customers");
  var orders = sortByDateDesc(DB.orders().filter(function (o) { return o.customerId === id; }), "date");
  var invoices = sortByDateDesc(DB.invoices().filter(function (i) { return i.customerId === id; }), "date");

  var orderList = orders.length ? orders.map(function (o) {
    return "<tr><td><a class='primary-cell' href='#/orders/" + esc(o.id) + "'>" + esc(o.number) + "</a></td>" +
      "<td class='muted nowrap'>" + fmtDate(o.date) + "</td><td>" + badge(o.status) + "</td>" +
      "<td class='num'>" + money(docTotals(o.items).total) + "</td></tr>";
  }).join("") : "<tr><td colspan='4'><div class='empty' style='padding:22px'>No orders.</div></td></tr>";

  var invList = invoices.length ? invoices.map(function (i) {
    return "<tr><td><a class='primary-cell' href='#/invoices/" + esc(i.id) + "'>" + esc(i.number) + "</a></td>" +
      "<td class='muted nowrap'>" + fmtDate(i.date) + "</td><td>" + badge(i.status) + "</td>" +
      "<td class='num'>" + money(docTotals(i.items).total) + "</td></tr>";
  }).join("") : "<tr><td colspan='4'><div class='empty' style='padding:22px'>No invoices.</div></td></tr>";

  render(
    pageHead(c.name, c.contact || "", typeBadge(c.type)) +
    backLink("#/customers", "Back to customers") +
    '<div class="detail-grid">' +
    '<div><div class="panel"><div class="panel-head"><h2 class="panel-title">Orders</h2>' + plusBtn("#/orders/new", "New Order") + "</div>" +
    "<div class='table-wrap'><table><thead><tr><th>Order</th><th>Date</th><th>Status</th><th class='num'>Total</th></tr></thead><tbody>" + orderList + "</tbody></table></div></div>" +
    '<div class="panel"><div class="panel-head"><h2 class="panel-title">Invoices</h2></div>' +
    "<div class='table-wrap'><table><thead><tr><th>Invoice</th><th>Date</th><th>Status</th><th class='num'>Total</th></tr></thead><tbody>" + invList + "</tbody></table></div></div></div>" +
    '<div><div class="panel section-pad"><h2 class="section-title">Contact details</h2>' +
    '<div class="kv"><span class="k">Phone</span><span class="v">' + esc(c.phone || "\u2014") + "</span></div>" +
    '<div class="kv"><span class="k">Email</span><span class="v">' + esc(c.email || "\u2014") + "</span></div>" +
    '<div class="kv"><span class="k">Address</span><span class="v" style="text-align:right;max-width:60%">' + esc(c.address || "\u2014") + "</span></div>" +
    "</div></div></div>"
  );
}

/* ============================================================
   STOCK CONTROL
   ============================================================ */
function viewStock() {
  var products = DB.products();
  var stockValue = products.reduce(function (s, p) { return s + num(p.stock) * num(p.cost); }, 0);
  var low = products.filter(function (p) { return num(p.stock) <= num(p.reorder); }).length;

  var rows = products.map(function (p) {
    var isLow = num(p.stock) <= num(p.reorder);
    return "<tr>" +
      "<td><span class='primary-cell'>" + esc(p.name) + "</span><div class='subcell'>" + esc(p.category) + " \u00b7 " + esc(p.size) + "</div></td>" +
      "<td class='mono muted'>" + esc(p.sku) + "</td>" +
      "<td class='num'>" + money(p.price) + "</td>" +
      "<td class='num'>" + (isLow ? "<span class='badge red plain'>" + num(p.stock) + "</span>" : "<strong>" + num(p.stock) + "</strong>") + " <span class='faint'>" + esc(p.unit) + "</span></td>" +
      "<td class='num muted'>" + num(p.reorder) + "</td>" +
      "<td class='num'><a class='btn btn-outline btn-sm' href='#/stock/adjust/" + esc(p.id) + "'>Adjust</a></td>" +
      "</tr>";
  }).join("");

  render(
    pageHead("Stock Control", products.length + " products \u00b7 " + low + " low", plusBtn("#/stock/new", "New Product")) +
    '<div class="grid stat-grid" style="grid-template-columns:repeat(2,1fr)">' +
    '<div class="card stat"><span class="stat-label">Stock value (at cost)</span><div class="stat-value">' + money(stockValue) + "</div></div>" +
    '<div class="card stat"><span class="stat-label">Low-stock products</span><div class="stat-value">' + low + "</div></div>" +
    "</div>" +
    '<div class="panel" style="margin-top:20px"><div class="table-wrap"><table><thead><tr><th>Product</th><th>SKU</th><th class="num">Price</th><th class="num">In stock</th><th class="num">Reorder</th><th></th></tr></thead><tbody>' + rows + "</tbody></table></div></div>"
  );
}
function viewStockNew() {
  render(
    pageHead("New Product", "Add an item to stock.") +
    backLink("#/stock", "Back to stock") +
    '<form class="panel section-pad form" data-form="product">' +
    '<div class="alert" data-role="error" style="display:none"></div>' +
    '<div class="form-grid cols-2">' +
    fieldInput("Product name", "name", "e.g. 9kg Cylinder Refill", true) +
    fieldInput("SKU", "sku", "e.g. LPG-9R") +
    fieldSelect("Category", "category", PRODUCT_CATEGORIES) +
    fieldInput("Size", "size", "e.g. 9kg") +
    fieldInput("Unit", "unit", "cylinder / kg / unit") +
    fieldNumber("Selling price (R)", "price", "0", "0.01") +
    fieldNumber("Cost price (R)", "cost", "0", "0.01") +
    fieldNumber("Opening stock", "stock", "0", "1") +
    fieldNumber("Reorder level", "reorder", "0", "1") +
    "</div>" +
    formButtons("Save product", "#/stock")
  );
}
function viewStockAdjust(id) {
  var p = DB.product(id);
  if (!p) return notFound("Product", "#/stock");
  render(
    pageHead("Adjust Stock", p.name) +
    backLink("#/stock", "Back to stock") +
    '<form class="panel section-pad form" data-form="stock-adjust" data-id="' + esc(p.id) + '" style="max-width:560px">' +
    '<div class="alert" data-role="error" style="display:none"></div>' +
    '<div class="kv"><span class="k">Current stock</span><span class="v">' + num(p.stock) + " " + esc(p.unit) + "</span></div>" +
    '<div class="form-grid cols-2">' +
    fieldSelect("Movement", "direction", ["Receive (in)", "Issue (out)"]) +
    fieldNumber("Quantity", "qty", "0", "1", true) +
    "</div>" +
    fieldInput("Reason / note", "reason", "e.g. Stock delivery from depot") +
    formButtons("Apply adjustment", "#/stock")
  );
}

/* ============================================================
   ORDERS
   ============================================================ */
function viewOrders() {
  var orders = sortByDateDesc(DB.orders(), "date");
  var body;
  if (!orders.length) body = emptyState("No orders logged yet.", plusBtn("#/orders/new", "Log Order"));
  else {
    var rows = orders.map(function (o) {
      var qty = o.items.reduce(function (s, it) { return s + num(it.qty); }, 0);
      return "<tr>" +
        "<td><a class='primary-cell' href='#/orders/" + esc(o.id) + "'>" + esc(o.number) + "</a></td>" +
        "<td>" + customerLink(o.customerId) + "</td>" +
        "<td class='muted nowrap'>" + fmtDate(o.date) + "</td>" +
        "<td class='num muted'>" + qty + "</td>" +
        "<td>" + badge(o.status) + "</td>" +
        "<td class='num nowrap'>" + money(docTotals(o.items).total) + "</td>" +
        "</tr>";
    }).join("");
    body = "<div class='panel'><div class='table-wrap'><table><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th class='num'>Items</th><th>Status</th><th class='num'>Total</th></tr></thead><tbody>" + rows + "</tbody></table></div></div>";
  }
  render(pageHead("Orders", orders.length + " order" + (orders.length === 1 ? "" : "s"), plusBtn("#/orders/new", "Log Order")) + body);
}
function viewOrderNew() {
  var customers = DB.customers();
  if (!customers.length) {
    return render(pageHead("Log Order") + backLink("#/orders", "Back to orders") +
      emptyState("Add a customer first.", plusBtn("#/customers/new", "New Customer")));
  }
  resetLineDraft();
  render(
    pageHead("Log Order", "Record a customer order.") +
    backLink("#/orders", "Back to orders") +
    '<form class="form" data-form="order">' +
    '<div class="alert" data-role="error" style="display:none"></div>' +
    '<div class="panel section-pad"><div class="form-grid cols-3">' +
    fieldCustomerSelect(customers, null) +
    fieldDate("Order date", "date", todayISO()) +
    fieldSelect("Status", "status", ORDER_STATUSES) +
    "</div>" +
    fieldInput("Notes", "notes", "Delivery instructions, etc.") +
    "</div>" +
    lineEditorPanel() +
    formButtons("Log order", "#/orders")
  );
}
function viewOrderDetail(id) {
  var o = DB.find("orders", id);
  if (!o) return notFound("Order", "#/orders");
  var c = DB.customer(o.customerId);
  var tt = docTotals(o.items);
  var delivery = o.deliveryId ? DB.find("deliveries", o.deliveryId) : null;

  var deliveryBox = delivery
    ? '<div class="kv"><span class="k">Delivery</span><span class="v" style="text-align:right"><a class="link" href="#/deliveries">' + esc(delivery.number) + "</a><div style='margin-top:4px'>" + badge(delivery.status) + "</div></span></div>"
    : '<a class="btn btn-primary" style="width:100%;justify-content:center;margin-top:8px" href="#" data-action="order-schedule" data-id="' + esc(o.id) + '">Schedule delivery</a>';

  render(
    pageHead(o.number, (c ? c.name : "") + " \u00b7 " + fmtDate(o.date), statusSelect("orders", o.id, o.status, ORDER_STATUSES)) +
    backLink("#/orders", "Back to orders") +
    '<div class="detail-grid">' +
    '<div class="panel">' + itemsTable(o.items, tt) + (o.notes ? '<div class="section-pad" style="border-top:1px solid var(--border)"><span class="faint">Notes</span><div>' + esc(o.notes) + "</div></div>" : "") + "</div>" +
    '<div><div class="panel section-pad"><h2 class="section-title">Customer</h2>' +
    "<div style='font-weight:600'>" + esc(c ? c.name : "\u2014") + "</div>" +
    "<div class='muted' style='font-size:13px;margin-top:2px'>" + esc(c ? c.phone : "") + "</div>" +
    "<div class='muted' style='font-size:13px'>" + esc(c ? c.address : "") + "</div>" +
    deliveryBox + "</div></div></div>"
  );
}

/* ============================================================
   DELIVERIES
   ============================================================ */
function viewDeliveries() {
  var deliveries = sortByDateDesc(DB.deliveries(), "scheduledDate");
  var body;
  if (!deliveries.length) body = emptyState("No deliveries scheduled.", plusBtn("#/deliveries/new", "Schedule Delivery"));
  else {
    var rows = deliveries.map(function (d) {
      return "<tr>" +
        "<td><span class='primary-cell'>" + esc(d.number) + "</span>" + (d.orderId ? "<div class='subcell'>" + esc((DB.find("orders", d.orderId) || {}).number || "") + "</div>" : "") + "</td>" +
        "<td>" + customerLink(d.customerId) + "</td>" +
        "<td class='muted'>" + esc(employeeName(d.driver)) + "<div class='subcell'>" + esc(d.vehicle || "") + "</div></td>" +
        "<td class='muted nowrap'>" + fmtDate(d.scheduledDate) + "</td>" +
        "<td>" + statusSelect("deliveries", d.id, d.status, DELIVERY_STATUSES) + "</td>" +
        "</tr>";
    }).join("");
    body = "<div class='panel'><div class='table-wrap'><table><thead><tr><th>Delivery</th><th>Customer</th><th>Driver</th><th>Scheduled</th><th>Status</th></tr></thead><tbody>" + rows + "</tbody></table></div></div>";
  }
  render(pageHead("Deliveries", deliveries.length + " scheduled", plusBtn("#/deliveries/new", "Schedule Delivery")) + body);
}
function viewDeliveryNew() {
  var customers = DB.customers();
  if (!customers.length) {
    return render(pageHead("Schedule Delivery") + backLink("#/deliveries", "Back to deliveries") +
      emptyState("Add a customer first.", plusBtn("#/customers/new", "New Customer")));
  }
  var drivers = DB.employees().filter(function (e) { return e.department === "Delivery" && e.status === "Active"; });
  if (!drivers.length) drivers = DB.employees();
  var pre = deliveryPrefill || {};
  deliveryPrefill = null;
  var preCust = pre.customerId || null;

  render(
    pageHead("Schedule Delivery", "Assign a driver and date.") +
    backLink("#/deliveries", "Back to deliveries") +
    '<form class="panel section-pad form" data-form="delivery"' + (pre.orderId ? ' data-order="' + esc(pre.orderId) + '"' : "") + ">" +
    '<div class="alert" data-role="error" style="display:none"></div>' +
    '<div class="form-grid cols-2">' +
    fieldCustomerSelect(customers, preCust) +
    fieldSelectKV("Driver", "driver", drivers.map(function (d) { return { value: d.id, label: d.name + " (" + d.role + ")" }; })) +
    fieldInput("Vehicle reg.", "vehicle", "e.g. ND 512-345") +
    fieldDate("Scheduled date", "scheduledDate", todayISO()) +
    "</div>" +
    fieldInput("Delivery address", "address", "Street, suburb, city", true, "text", pre.address || "") +
    fieldInput("Notes", "notes", "Access instructions, etc.") +
    formButtons("Schedule delivery", "#/deliveries")
  );
}

/* ============================================================
   QUOTES
   ============================================================ */
function viewQuotes() {
  var quotes = sortByDateDesc(DB.quotes(), "date");
  var body;
  if (!quotes.length) body = emptyState("No quotes yet.", plusBtn("#/quotes/new", "New Quote"));
  else {
    var rows = quotes.map(function (q) {
      return "<tr>" +
        "<td><a class='primary-cell' href='#/quotes/" + esc(q.id) + "'>" + esc(q.number) + "</a></td>" +
        "<td>" + customerLink(q.customerId) + "</td>" +
        "<td class='muted nowrap'>" + fmtDate(q.date) + "</td>" +
        "<td class='muted nowrap'>" + fmtDate(q.validUntil) + "</td>" +
        "<td>" + badge(q.status) + "</td>" +
        "<td class='num nowrap'>" + money(docTotals(q.items).total) + "</td>" +
        "</tr>";
    }).join("");
    body = "<div class='panel'><div class='table-wrap'><table><thead><tr><th>Quote</th><th>Customer</th><th>Date</th><th>Valid until</th><th>Status</th><th class='num'>Total</th></tr></thead><tbody>" + rows + "</tbody></table></div></div>";
  }
  render(pageHead("Quotes", quotes.length + " quote" + (quotes.length === 1 ? "" : "s"), plusBtn("#/quotes/new", "New Quote")) + body);
}
function viewQuoteNew() {
  var customers = DB.customers();
  if (!customers.length) return render(pageHead("New Quote") + backLink("#/quotes", "Back to quotes") + emptyState("Add a customer first.", plusBtn("#/customers/new", "New Customer")));
  resetLineDraft();
  render(
    pageHead("New Quote", "Prepare a quotation.") +
    backLink("#/quotes", "Back to quotes") +
    '<form class="form" data-form="quote">' +
    '<div class="alert" data-role="error" style="display:none"></div>' +
    '<div class="panel section-pad"><div class="form-grid cols-3">' +
    fieldCustomerSelect(customers, null) +
    fieldDate("Quote date", "date", todayISO()) +
    fieldDate("Valid until", "validUntil", addDaysISO(todayISO(), 14)) +
    "</div>" +
    fieldInput("Notes", "notes", "Terms, scope, etc.") +
    "</div>" +
    lineEditorPanel() +
    formButtons("Save quote", "#/quotes")
  );
}
function viewQuoteDetail(id) {
  var q = DB.find("quotes", id);
  if (!q) return notFound("Quote", "#/quotes");
  var c = DB.customer(q.customerId);
  var tt = docTotals(q.items);
  var actions = statusSelect("quotes", q.id, q.status, QUOTE_STATUSES);
  var convert = q.invoiceId
    ? '<a class="btn btn-outline" href="#/invoices/' + esc(q.invoiceId) + '">View invoice</a>'
    : '<a class="btn btn-primary" href="#" data-action="quote-convert" data-id="' + esc(q.id) + '">Convert to invoice</a>';

  render(
    pageHead(q.number, (c ? c.name : "") + " \u00b7 " + fmtDate(q.date), actions + convert) +
    backLink("#/quotes", "Back to quotes") +
    '<div class="detail-grid">' +
    '<div class="panel">' + itemsTable(q.items, tt) + (q.notes ? '<div class="section-pad" style="border-top:1px solid var(--border)"><span class="faint">Notes</span><div>' + esc(q.notes) + "</div></div>" : "") + "</div>" +
    '<div><div class="panel section-pad"><h2 class="section-title">Details</h2>' +
    "<div class='kv'><span class='k'>Customer</span><span class='v'>" + esc(c ? c.name : "\u2014") + "</span></div>" +
    "<div class='kv'><span class='k'>Valid until</span><span class='v'>" + fmtDate(q.validUntil) + "</span></div>" +
    "<div class='kv'><span class='k'>Status</span><span class='v'>" + badge(q.status) + "</span></div>" +
    "</div></div></div>"
  );
}

/* ============================================================
   INVOICES
   ============================================================ */
function viewInvoices() {
  var invoices = sortByDateDesc(DB.invoices(), "date");
  var body;
  if (!invoices.length) body = emptyState("No invoices yet.", plusBtn("#/invoices/new", "New Invoice"));
  else {
    var rows = invoices.map(function (i) {
      return "<tr>" +
        "<td><a class='primary-cell' href='#/invoices/" + esc(i.id) + "'>" + esc(i.number) + "</a></td>" +
        "<td>" + customerLink(i.customerId) + "</td>" +
        "<td class='muted nowrap'>" + fmtDate(i.date) + "</td>" +
        "<td class='muted nowrap'>" + fmtDate(i.dueDate) + "</td>" +
        "<td>" + badge(i.status) + "</td>" +
        "<td class='num nowrap'>" + money(docTotals(i.items).total) + "</td>" +
        "</tr>";
    }).join("");
    body = "<div class='panel'><div class='table-wrap'><table><thead><tr><th>Invoice</th><th>Customer</th><th>Date</th><th>Due</th><th>Status</th><th class='num'>Total</th></tr></thead><tbody>" + rows + "</tbody></table></div></div>";
  }
  render(pageHead("Invoices", invoices.length + " invoice" + (invoices.length === 1 ? "" : "s"), plusBtn("#/invoices/new", "New Invoice")) + body);
}
function viewInvoiceNew() {
  var customers = DB.customers();
  if (!customers.length) return render(pageHead("New Invoice") + backLink("#/invoices", "Back to invoices") + emptyState("Add a customer first.", plusBtn("#/customers/new", "New Customer")));
  resetLineDraft();
  render(
    pageHead("New Invoice", "Create an invoice.") +
    backLink("#/invoices", "Back to invoices") +
    '<form class="form" data-form="invoice">' +
    '<div class="alert" data-role="error" style="display:none"></div>' +
    '<div class="panel section-pad"><div class="form-grid cols-3">' +
    fieldCustomerSelect(customers, null) +
    fieldDate("Invoice date", "date", todayISO()) +
    fieldDate("Due date", "dueDate", addDaysISO(todayISO(), 14)) +
    "</div>" +
    fieldInput("Notes", "notes", "Payment terms, references, etc.") +
    "</div>" +
    lineEditorPanel() +
    formButtons("Save invoice", "#/invoices")
  );
}
function viewInvoiceDetail(id) {
  var inv = DB.find("invoices", id);
  if (!inv) return notFound("Invoice", "#/invoices");
  var c = DB.customer(inv.customerId);
  var tt = docTotals(inv.items);
  var actions = statusSelect("invoices", inv.id, inv.status, INVOICE_STATUSES) +
    (inv.status !== "Paid" ? '<a class="btn btn-primary" href="#" data-action="invoice-pay" data-id="' + esc(inv.id) + '">Mark paid</a>' : "");

  render(
    pageHead(inv.number, (c ? c.name : "") + " \u00b7 " + fmtDate(inv.date), actions) +
    backLink("#/invoices", "Back to invoices") +
    '<div class="detail-grid">' +
    '<div class="panel">' + itemsTable(inv.items, tt) + (inv.notes ? '<div class="section-pad" style="border-top:1px solid var(--border)"><span class="faint">Notes</span><div>' + esc(inv.notes) + "</div></div>" : "") + "</div>" +
    '<div><div class="panel section-pad"><h2 class="section-title">Details</h2>' +
    "<div class='kv'><span class='k'>Customer</span><span class='v'>" + esc(c ? c.name : "\u2014") + "</span></div>" +
    "<div class='kv'><span class='k'>Due date</span><span class='v'>" + fmtDate(inv.dueDate) + "</span></div>" +
    "<div class='kv'><span class='k'>Status</span><span class='v'>" + badge(inv.status) + "</span></div>" +
    (inv.paidAt ? "<div class='kv'><span class='k'>Paid on</span><span class='v'>" + fmtDate(inv.paidAt) + "</span></div>" : "") +
    (inv.quoteId ? "<div class='kv'><span class='k'>From quote</span><span class='v'>" + esc((DB.find("quotes", inv.quoteId) || {}).number || "") + "</span></div>" : "") +
    "</div></div></div>"
  );
}

/* ============================================================
   HR
   ============================================================ */
function viewHR() {
  var emps = DB.employees();
  var payroll = emps.filter(function (e) { return e.status !== "Terminated"; }).reduce(function (s, e) { return s + num(e.salary); }, 0);
  var active = emps.filter(function (e) { return e.status === "Active"; }).length;
  var rows = emps.map(function (e) {
    return "<tr>" +
      "<td><div class='cell-user'><span class='avatar'>" + esc(initials(e.name)) + "</span><div><a class='primary-cell' href='#/hr/" + esc(e.id) + "'>" + esc(e.name) + "</a><div class='subcell'>" + esc(e.role) + "</div></div></div></td>" +
      "<td class='muted'>" + esc(e.department) + "</td>" +
      "<td class='muted'>" + esc(e.employmentType) + "</td>" +
      "<td class='num'>" + money(e.salary) + "</td>" +
      "<td>" + badge(e.status) + "</td>" +
      "</tr>";
  }).join("");
  render(
    pageHead("HR & Staff", emps.length + " employees", plusBtn("#/hr/new", "New Employee")) +
    '<div class="grid stat-grid" style="grid-template-columns:repeat(3,1fr)">' +
    '<div class="card stat"><span class="stat-label">Total staff</span><div class="stat-value">' + emps.length + "</div></div>" +
    '<div class="card stat"><span class="stat-label">Active</span><div class="stat-value">' + active + "</div></div>" +
    '<div class="card stat"><span class="stat-label">Monthly payroll</span><div class="stat-value">' + money(payroll) + "</div></div>" +
    "</div>" +
    (emps.length ? "<div class='panel' style='margin-top:20px'><div class='table-wrap'><table><thead><tr><th>Employee</th><th>Department</th><th>Type</th><th class='num'>Salary</th><th>Status</th></tr></thead><tbody>" + rows + "</tbody></table></div></div>" : emptyState("No employees yet.", plusBtn("#/hr/new", "New Employee")))
  );
}
function viewHRNew() {
  render(
    pageHead("New Employee", "Add a staff member.") +
    backLink("#/hr", "Back to HR") +
    '<form class="panel section-pad form" data-form="employee">' +
    '<div class="alert" data-role="error" style="display:none"></div>' +
    '<div class="form-grid cols-2">' +
    fieldInput("Full name", "name", "e.g. Sipho Dlamini", true) +
    fieldInput("Role / title", "role", "e.g. Delivery Driver") +
    fieldSelect("Department", "department", DEPARTMENTS) +
    fieldSelect("Employment type", "employmentType", EMPLOYMENT_TYPES) +
    fieldInput("Email", "email", "name@phambukagas.co.za", false, "email") +
    fieldInput("Phone", "phone", "+27 ...") +
    fieldNumber("Monthly salary (R)", "salary", "0", "100") +
    fieldDate("Hire date", "hireDate", todayISO()) +
    fieldSelect("Status", "status", EMPLOYEE_STATUSES) +
    "</div>" +
    formButtons("Save employee", "#/hr")
  );
}
function viewHRDetail(id) {
  var e = DB.find("employees", id);
  if (!e) return notFound("Employee", "#/hr");
  render(
    pageHead(e.name, e.role, badge(e.status)) +
    backLink("#/hr", "Back to HR") +
    '<div class="detail-grid"><div class="panel section-pad"><h2 class="section-title">Employment</h2>' +
    "<div class='dl'>" +
    dl("Department", e.department) + dl("Type", e.employmentType) +
    dl("Monthly salary", money(e.salary)) + dl("Hire date", fmtDate(e.hireDate)) +
    dl("Email", e.email || "\u2014") + dl("Phone", e.phone || "\u2014") +
    "</div></div>" +
    "<div class='panel section-pad'><h2 class='section-title'>Status</h2>" +
    statusSelect("employees", e.id, e.status, EMPLOYEE_STATUSES) + "</div></div>"
  );
}
function dl(k, v) { return "<div><dt>" + esc(k) + "</dt><dd>" + esc(v) + "</dd></div>"; }

/* ============================================================
   Shared UI pieces
   ============================================================ */
function itemsTable(items, tt) {
  var rows = (items || []).map(function (it) {
    return "<tr><td>" + esc(it.name) + (it.size && it.size !== "\u2014" ? " <span class='faint'>(" + esc(it.size) + ")</span>" : "") + "</td>" +
      "<td class='num muted'>" + money(it.price) + "</td>" +
      "<td class='num'>" + num(it.qty) + "</td>" +
      "<td class='num'>" + money(num(it.qty) * num(it.price)) + "</td></tr>";
  }).join("");
  return "<div class='table-wrap'><table><thead><tr><th>Item</th><th class='num'>Unit</th><th class='num'>Qty</th><th class='num'>Amount</th></tr></thead><tbody>" + rows + "</tbody></table></div>" +
    "<div class='section-pad'>" +
    "<div class='kv'><span class='k'>Subtotal</span><span class='v'>" + money(tt.subtotal) + "</span></div>" +
    "<div class='kv'><span class='k'>VAT (15%)</span><span class='v'>" + money(tt.vat) + "</span></div>" +
    "<div class='kv total-row'><span class='k'>Total</span><span class='v'>" + money(tt.total) + "</span></div></div>";
}
function statusSelect(kind, id, current, options) {
  var opts = options.map(function (s) { return "<option value='" + esc(s) + "'" + (s === current ? " selected" : "") + ">" + esc(s) + "</option>"; }).join("");
  return "<select class='control' style='width:auto;min-width:150px' data-role='status-select' data-kind='" + esc(kind) + "' data-id='" + esc(id) + "'>" + opts + "</select>";
}
function notFound(what, back) {
  render(pageHead(what + " not found") + backLink(back, "Go back"));
}

/* ---------- form field builders ---------- */
function fieldInput(label, name, ph, required, type, value) {
  return "<div class='field'><label>" + esc(label) + (required ? " <span class='req'>*</span>" : "") + "</label>" +
    "<input class='control' name='" + name + "' type='" + (type || "text") + "'" + (required ? " required" : "") +
    " placeholder='" + esc(ph || "") + "' value='" + esc(value || "") + "' /></div>";
}
function fieldNumber(label, name, ph, step, required) {
  return "<div class='field'><label>" + esc(label) + (required ? " <span class='req'>*</span>" : "") + "</label>" +
    "<input class='control num' name='" + name + "' type='number' min='0' step='" + (step || "1") + "'" + (required ? " required" : "") + " placeholder='" + esc(ph || "") + "' /></div>";
}
function fieldDate(label, name, value) {
  return "<div class='field'><label>" + esc(label) + "</label><input class='control' name='" + name + "' type='date' value='" + esc(value || "") + "' /></div>";
}
function fieldSelect(label, name, options, current) {
  var opts = options.map(function (s) { return "<option value='" + esc(s) + "'" + (s === current ? " selected" : "") + ">" + esc(s) + "</option>"; }).join("");
  return "<div class='field'><label>" + esc(label) + "</label><select class='control' name='" + name + "'>" + opts + "</select></div>";
}
function fieldSelectKV(label, name, kv, current) {
  var opts = kv.map(function (o) { return "<option value='" + esc(o.value) + "'" + (o.value === current ? " selected" : "") + ">" + esc(o.label) + "</option>"; }).join("");
  return "<div class='field'><label>" + esc(label) + "</label><select class='control' name='" + name + "'>" + opts + "</select></div>";
}
function fieldCustomerSelect(customers, current) {
  return fieldSelectKV("Customer", "customerId", customers.map(function (c) { return { value: c.id, label: c.name }; }), current) ;
}
function formButtons(saveLabel, cancelHref) {
  return "<div class='form-actions'><button type='submit' class='btn btn-primary'>" + esc(saveLabel) + "</button>" +
    "<a class='btn btn-ghost' href='" + cancelHref + "'>Cancel</a></div>";
}

/* ============================================================
   Line-item editor (quotes / invoices / orders)
   ============================================================ */
var lineDraft = [];
function resetLineDraft() {
  var products = DB.products();
  lineDraft = products.length ? [{ productId: products[0].id, qty: 1 }] : [];
}
function lineItemsResolved() {
  return lineDraft.map(function (d) {
    var p = DB.product(d.productId) || {};
    return { productId: d.productId, name: p.name || "", size: p.size || "", qty: num(d.qty), price: num(p.price) };
  });
}
function lineEditorPanel() {
  return "<div class='panel'><div class='panel-head'><h2 class='panel-title'>Line items</h2>" +
    "<button type='button' class='btn btn-outline btn-sm' data-action='add-line'>+ Add line</button></div>" +
    "<div id='line-editor'>" + lineEditorInner() + "</div></div>";
}
function lineEditorInner() {
  var products = DB.products();
  if (!lineDraft.length) {
    return "<div class='empty' style='padding:26px'>No line items. Click \u201c+ Add line\u201d.</div>";
  }
  var rows = lineDraft.map(function (d, i) {
    var opts = products.map(function (p) {
      return "<option value='" + esc(p.id) + "'" + (p.id === d.productId ? " selected" : "") + ">" + esc(p.name) + " \u2014 " + money(p.price) + "</option>";
    }).join("");
    var p = DB.product(d.productId) || { price: 0 };
    return "<tr>" +
      "<td><select class='control' data-role='line-product' data-index='" + i + "'>" + opts + "</select></td>" +
      "<td class='num muted nowrap'>" + money(p.price) + "</td>" +
      "<td><input class='control num' type='number' min='1' step='1' value='" + num(d.qty) + "' data-role='line-qty' data-index='" + i + "'></td>" +
      "<td class='num nowrap' id='lt-" + i + "'>" + money(num(d.qty) * num(p.price)) + "</td>" +
      "<td><button type='button' class='line-remove' data-action='remove-line' data-index='" + i + "'>" + iconEl('<path d="M18 6 6 18M6 6l12 12"/>') + "</button></td>" +
      "</tr>";
  }).join("");
  var tt = docTotals(lineItemsResolved());
  return "<div class='table-wrap' style='padding:6px 12px'><table class='lines'><thead><tr><th>Product</th><th class='num'>Unit</th><th>Qty</th><th class='num'>Line total</th><th></th></tr></thead><tbody>" + rows + "</tbody></table></div>" +
    "<div class='section-pad' style='border-top:1px solid var(--border)'>" +
    "<div class='kv'><span class='k'>Subtotal</span><span class='v' id='le-subtotal'>" + money(tt.subtotal) + "</span></div>" +
    "<div class='kv'><span class='k'>VAT (15%)</span><span class='v' id='le-vat'>" + money(tt.vat) + "</span></div>" +
    "<div class='kv total-row'><span class='k'>Total</span><span class='v' id='le-total'>" + money(tt.total) + "</span></div></div>";
}
function rerenderLineEditor() {
  var el = document.getElementById("line-editor");
  if (el) el.innerHTML = lineEditorInner();
}
function recalcLineEditor() {
  var items = lineItemsResolved();
  items.forEach(function (it, i) {
    var el = document.getElementById("lt-" + i);
    if (el) el.textContent = money(it.qty * it.price);
  });
  var tt = docTotals(items);
  setText("le-subtotal", money(tt.subtotal));
  setText("le-vat", money(tt.vat));
  setText("le-total", money(tt.total));
}
function setText(id, txt) { var el = document.getElementById(id); if (el) el.textContent = txt; }

/* ============================================================
   Actions (create / update)
   ============================================================ */
function formError(form, msg) {
  var el = form.querySelector("[data-role='error']");
  if (el) { el.textContent = msg; el.style.display = "block"; }
}
function readForm(form) {
  var out = {};
  var els = form.elements;
  for (var i = 0; i < els.length; i++) if (els[i].name) out[els[i].name] = els[i].value;
  return out;
}
function collectLineItems() {
  return lineItemsResolved().filter(function (it) { return it.productId && it.qty > 0; });
}

var FORM_HANDLERS = {
  customer: function (form) {
    var d = readForm(form);
    if (!d.name || !d.name.trim()) return formError(form, "Customer name is required.");
    DB.upsert("customers", {
      id: uid("cus"), name: d.name.trim(), type: d.type || "Residential",
      contact: (d.contact || "").trim(), email: (d.email || "").trim(),
      phone: (d.phone || "").trim(), address: (d.address || "").trim(), createdAt: new Date().toISOString(),
    });
    go("/customers");
  },
  product: function (form) {
    var d = readForm(form);
    if (!d.name || !d.name.trim()) return formError(form, "Product name is required.");
    DB.upsert("products", {
      id: uid("prd"), name: d.name.trim(), sku: (d.sku || "").trim() || "SKU-" + Math.floor(Math.random() * 9000 + 1000),
      category: d.category || "Refill", size: (d.size || "").trim() || "\u2014", unit: (d.unit || "unit").trim(),
      price: num(d.price), cost: num(d.cost), stock: num(d.stock), reorder: num(d.reorder),
    });
    go("/stock");
  },
  "stock-adjust": function (form) {
    var d = readForm(form);
    var id = form.getAttribute("data-id");
    var qty = num(d.qty);
    if (qty <= 0) return formError(form, "Enter a quantity greater than zero.");
    var delta = d.direction === "Issue (out)" ? -qty : qty;
    DB.adjustStock(id, delta);
    go("/stock");
  },
  employee: function (form) {
    var d = readForm(form);
    if (!d.name || !d.name.trim()) return formError(form, "Employee name is required.");
    DB.upsert("employees", {
      id: uid("emp"), name: d.name.trim(), role: (d.role || "").trim() || "Staff",
      department: d.department || "Operations", employmentType: d.employmentType || "Full-time",
      email: (d.email || "").trim(), phone: (d.phone || "").trim(), salary: num(d.salary),
      hireDate: d.hireDate || todayISO(), status: d.status || "Active",
    });
    go("/hr");
  },
  quote: function (form) {
    var d = readForm(form);
    var items = collectLineItems();
    if (!d.customerId) return formError(form, "Select a customer.");
    if (!items.length) return formError(form, "Add at least one line item.");
    DB.upsert("quotes", {
      id: uid("quo"), number: DB.nextNumber("quote"), customerId: d.customerId,
      date: d.date || todayISO(), validUntil: d.validUntil || addDaysISO(todayISO(), 14),
      status: "Draft", items: items, notes: (d.notes || "").trim(), createdAt: new Date().toISOString(), invoiceId: null,
    });
    go("/quotes");
  },
  invoice: function (form) {
    var d = readForm(form);
    var items = collectLineItems();
    if (!d.customerId) return formError(form, "Select a customer.");
    if (!items.length) return formError(form, "Add at least one line item.");
    var rec = DB.upsert("invoices", {
      id: uid("inv"), number: DB.nextNumber("invoice"), customerId: d.customerId,
      date: d.date || todayISO(), dueDate: d.dueDate || addDaysISO(todayISO(), 14),
      status: "Unpaid", items: items, notes: (d.notes || "").trim(), createdAt: new Date().toISOString(), quoteId: null, paidAt: null,
    });
    go("/invoices/" + rec.id);
  },
  order: function (form) {
    var d = readForm(form);
    var items = collectLineItems();
    if (!d.customerId) return formError(form, "Select a customer.");
    if (!items.length) return formError(form, "Add at least one line item.");
    var rec = DB.upsert("orders", {
      id: uid("ord"), number: DB.nextNumber("order"), customerId: d.customerId,
      date: d.date || todayISO(), status: d.status || "Logged", items: items,
      notes: (d.notes || "").trim(), createdAt: new Date().toISOString(), deliveryId: null, stockApplied: true,
    });
    // Logging an order draws the items down from stock.
    items.forEach(function (it) { DB.adjustStock(it.productId, -num(it.qty)); });
    go("/orders/" + rec.id);
  },
  delivery: function (form) {
    var d = readForm(form);
    if (!d.customerId) return formError(form, "Select a customer.");
    if (!d.address || !d.address.trim()) return formError(form, "Delivery address is required.");
    var rec = DB.upsert("deliveries", {
      id: uid("del"), number: DB.nextNumber("delivery"),
      orderId: form.getAttribute("data-order") || null, customerId: d.customerId,
      driver: d.driver || null, vehicle: (d.vehicle || "").trim(), address: d.address.trim(),
      scheduledDate: d.scheduledDate || todayISO(), status: "Scheduled", notes: (d.notes || "").trim(), createdAt: new Date().toISOString(),
    });
    if (rec.orderId) {
      var o = DB.find("orders", rec.orderId);
      if (o) { o.deliveryId = rec.id; if (o.status === "Logged") o.status = "Processing"; DB.upsert("orders", o); }
    }
    go("/deliveries");
  },
};

var deliveryPrefill = null;

var CLICK_ACTIONS = {
  "add-line": function () { var products = DB.products(); if (products.length) lineDraft.push({ productId: products[0].id, qty: 1 }); rerenderLineEditor(); },
  "remove-line": function (el) { var i = num(el.getAttribute("data-index")); lineDraft.splice(i, 1); rerenderLineEditor(); },
  "invoice-pay": function (el) {
    var inv = DB.find("invoices", el.getAttribute("data-id"));
    if (inv) { inv.status = "Paid"; inv.paidAt = todayISO(); DB.upsert("invoices", inv); }
    route();
  },
  "quote-convert": function (el) {
    var q = DB.find("quotes", el.getAttribute("data-id"));
    if (!q) return;
    var inv = DB.upsert("invoices", {
      id: uid("inv"), number: DB.nextNumber("invoice"), customerId: q.customerId,
      date: todayISO(), dueDate: addDaysISO(todayISO(), 14), status: "Unpaid",
      items: q.items.slice(), notes: q.notes || "", createdAt: new Date().toISOString(), quoteId: q.id, paidAt: null,
    });
    q.status = "Accepted"; q.invoiceId = inv.id; DB.upsert("quotes", q);
    go("/invoices/" + inv.id);
  },
  "order-schedule": function (el) {
    var o = DB.find("orders", el.getAttribute("data-id"));
    if (!o) return;
    var c = DB.customer(o.customerId) || {};
    deliveryPrefill = { orderId: o.id, customerId: o.customerId, address: c.address || "" };
    go("/deliveries/new");
  },
};

function applyStatus(kind, id, value) {
  var rec = DB.find(kind, id);
  if (!rec) return;
  var prev = rec.status;
  rec.status = value;
  if (kind === "invoices") { rec.paidAt = value === "Paid" ? (rec.paidAt || todayISO()) : null; }
  if (kind === "orders") {
    // Cancelling a stock-applied order returns items to stock.
    if (value === "Cancelled" && prev !== "Cancelled" && rec.stockApplied) {
      rec.items.forEach(function (it) { DB.adjustStock(it.productId, num(it.qty)); });
      rec.stockApplied = false;
    }
  }
  DB.upsert(kind, rec);
  route();
}

/* ============================================================
   Router
   ============================================================ */
var ROUTE_TITLES = {
  "/": "Dashboard", "/customers": "Customers", "/quotes": "Quotes", "/invoices": "Invoices",
  "/orders": "Orders", "/deliveries": "Deliveries", "/stock": "Stock Control", "/hr": "HR & Staff",
};
function setChrome(path) {
  var base = "/";
  ["/customers", "/quotes", "/invoices", "/orders", "/deliveries", "/stock", "/hr"].forEach(function (b) {
    if (path === b || path.indexOf(b + "/") === 0) base = b;
  });
  var links = document.querySelectorAll("#nav a");
  for (var i = 0; i < links.length; i++) links[i].classList.toggle("active", links[i].getAttribute("data-match") === base);
  topbarTitle.textContent = ROUTE_TITLES[base] || "Phambuka GAS";
  document.querySelector(".app").classList.remove("nav-open");
}

function route() {
  var path = location.hash.replace(/^#/, "") || "/";
  setChrome(path);
  var m;
  if (path === "/") return viewDashboard();
  if (path === "/customers") return viewCustomers();
  if (path === "/customers/new") return viewCustomerNew();
  if ((m = path.match(/^\/customers\/(.+)$/))) return viewCustomerDetail(m[1]);
  if (path === "/quotes") return viewQuotes();
  if (path === "/quotes/new") return viewQuoteNew();
  if ((m = path.match(/^\/quotes\/(.+)$/))) return viewQuoteDetail(m[1]);
  if (path === "/invoices") return viewInvoices();
  if (path === "/invoices/new") return viewInvoiceNew();
  if ((m = path.match(/^\/invoices\/(.+)$/))) return viewInvoiceDetail(m[1]);
  if (path === "/orders") return viewOrders();
  if (path === "/orders/new") return viewOrderNew();
  if ((m = path.match(/^\/orders\/(.+)$/))) return viewOrderDetail(m[1]);
  if (path === "/deliveries") return viewDeliveries();
  if (path === "/deliveries/new") return viewDeliveryNew();
  if (path === "/stock") return viewStock();
  if (path === "/stock/new") return viewStockNew();
  if ((m = path.match(/^\/stock\/adjust\/(.+)$/))) return viewStockAdjust(m[1]);
  if (path === "/hr") return viewHR();
  if (path === "/hr/new") return viewHRNew();
  if ((m = path.match(/^\/hr\/(.+)$/))) return viewHRDetail(m[1]);
  return viewDashboard();
}
function go(path) { location.hash = "#" + path; }

/* ============================================================
   Global event wiring
   ============================================================ */
document.addEventListener("submit", function (e) {
  var form = e.target;
  var kind = form.getAttribute && form.getAttribute("data-form");
  if (kind && FORM_HANDLERS[kind]) { e.preventDefault(); FORM_HANDLERS[kind](form); }
});
document.addEventListener("click", function (e) {
  var actEl = e.target.closest("[data-action]");
  if (actEl) {
    var act = actEl.getAttribute("data-action");
    if (CLICK_ACTIONS[act]) { e.preventDefault(); CLICK_ACTIONS[act](actEl); }
  }
});
document.addEventListener("change", function (e) {
  var t = e.target;
  if (t.matches && t.matches("[data-role='line-product']")) {
    var i = num(t.getAttribute("data-index"));
    if (lineDraft[i]) { lineDraft[i].productId = t.value; rerenderLineEditor(); }
  } else if (t.matches && t.matches("[data-role='status-select']")) {
    applyStatus(t.getAttribute("data-kind"), t.getAttribute("data-id"), t.value);
  }
});
document.addEventListener("input", function (e) {
  var t = e.target;
  if (t.matches && t.matches("[data-role='line-qty']")) {
    var i = num(t.getAttribute("data-index"));
    if (lineDraft[i]) { lineDraft[i].qty = num(t.value); recalcLineEditor(); }
  }
});

/* Theme + mobile menu */
document.getElementById("theme-toggle").addEventListener("click", function () { Theme.toggle(); });
document.getElementById("menu-btn").addEventListener("click", function () { document.querySelector(".app").classList.toggle("nav-open"); });
document.getElementById("sidebar-scrim").addEventListener("click", function () { document.querySelector(".app").classList.remove("nav-open"); });

/* ============================================================
   Boot
   ============================================================ */
seedIfNeeded();
window.addEventListener("hashchange", route);
if (!location.hash) location.hash = "#/";
else route();
