/* CivilERP — static build.
 * A dependency-free single-page app. All data is stored in the browser via
 * localStorage, so the whole thing can be hosted as static files (e.g. Netlify)
 * with no server or database.
 */
(function () {
  "use strict";

  // --- Storage ----------------------------------------------------------
  var KEYS = { clients: "civilerp:clients", projects: "civilerp:projects", seeded: "civilerp:seeded:v1" };

  function load(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function save(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getClients() { return load(KEYS.clients, []); }
  function getProjects() { return load(KEYS.projects, []); }
  function setClients(v) { save(KEYS.clients, v); }
  function setProjects(v) { save(KEYS.projects, v); }

  // --- Helpers ----------------------------------------------------------
  function uid(prefix) {
    return prefix + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function esc(value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatCurrency(value) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(Number(value) || 0);
  }

  function formatDate(value) {
    if (!value) return "\u2014";
    var d = new Date(String(value).length === 10 ? value + "T00:00:00" : value);
    if (isNaN(d.getTime())) return "\u2014";
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(d);
  }

  var PROJECT_STATUSES = ["PLANNING", "IN_PROGRESS", "ON_HOLD", "COMPLETED"];
  var STATUS_LABELS = {
    PLANNING: "Planning",
    IN_PROGRESS: "In Progress",
    ON_HOLD: "On Hold",
    COMPLETED: "Completed",
  };
  function statusLabel(s) { return STATUS_LABELS[s] || s; }
  function badge(status) {
    return '<span class="badge badge-' + esc(status) + '">' + esc(statusLabel(status)) + "</span>";
  }

  function clientById(id) {
    var list = getClients();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function projectById(id) {
    var list = getProjects();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function generateCode() {
    var existing = {};
    getProjects().forEach(function (p) { existing[p.code] = true; });
    var code;
    do {
      code = "PRJ-" + Math.floor(1000 + Math.random() * 9000);
    } while (existing[code]);
    return code;
  }

  // --- Seed -------------------------------------------------------------
  function seedIfNeeded() {
    if (localStorage.getItem(KEYS.seeded)) return;
    var now = new Date().toISOString();

    var clients = [
      { id: "seed-client-metroport", name: "MetroPort Authority", contactName: "Sarah Whitfield", email: "s.whitfield@metroport.gov", phone: "+1 (415) 555-0142", address: "200 Harbor Way, San Francisco, CA", createdAt: now },
      { id: "seed-client-northbridge", name: "Northbridge Developments", contactName: "Daniel Okoro", email: "daniel@northbridge.dev", phone: "+1 (312) 555-0177", address: "48 Lakeshore Blvd, Chicago, IL", createdAt: now },
      { id: "seed-client-summit", name: "Summit Infrastructure Group", contactName: "Priya Nair", email: "priya.nair@summitinfra.com", phone: "+1 (206) 555-0193", address: "1100 Cascade Ave, Seattle, WA", createdAt: now },
    ];

    var projects = [
      { id: "seed-prj-1001", code: "PRJ-1001", name: "Harbor Bridge Retrofit", description: "Seismic retrofit and deck replacement for the North Harbor bridge span.", status: "IN_PROGRESS", budget: 4850000, location: "San Francisco, CA", startDate: "2026-02-01", endDate: "2026-11-30", clientId: "seed-client-metroport", createdAt: now, updatedAt: now,
        milestones: [
          { id: "seed-ms-1", title: "Site survey & assessment", completed: true },
          { id: "seed-ms-2", title: "Deck demolition", completed: true },
          { id: "seed-ms-3", title: "Seismic bracing installation", completed: false },
          { id: "seed-ms-4", title: "Final inspection & handover", completed: false },
        ] },
      { id: "seed-prj-1002", code: "PRJ-1002", name: "Lakeshore Residential Towers", description: "Two 18-storey residential towers with underground parking.", status: "PLANNING", budget: 12250000, location: "Chicago, IL", startDate: "2026-05-15", endDate: "2028-01-31", clientId: "seed-client-northbridge", createdAt: now, updatedAt: now, milestones: [] },
      { id: "seed-prj-1003", code: "PRJ-1003", name: "Cascade Interchange Expansion", description: "Highway interchange widening and stormwater upgrades.", status: "IN_PROGRESS", budget: 7600000, location: "Seattle, WA", startDate: "2026-01-10", endDate: "2027-03-20", clientId: "seed-client-summit", createdAt: now, updatedAt: now, milestones: [] },
      { id: "seed-prj-1004", code: "PRJ-1004", name: "Riverside Water Treatment Plant", description: "New 40 MGD water treatment facility with SCADA controls.", status: "COMPLETED", budget: 9800000, location: "Seattle, WA", startDate: "2024-06-01", endDate: "2025-12-15", clientId: "seed-client-summit", createdAt: now, updatedAt: now, milestones: [] },
    ];

    setClients(clients);
    setProjects(projects);
    localStorage.setItem(KEYS.seeded, "1");
  }

  // --- View helpers -----------------------------------------------------
  var view = document.getElementById("view");

  function pageHeader(title, subtitle, actionHtml) {
    return (
      '<div class="page-header"><div><h1 class="page-title">' + esc(title) + "</h1>" +
      (subtitle ? '<p class="page-subtitle">' + esc(subtitle) + "</p>" : "") +
      "</div>" + (actionHtml || "") + "</div>"
    );
  }

  function newProjectButton() {
    return '<a class="btn btn-primary" href="#/projects/new">+ New Project</a>';
  }

  function sortByDesc(list, field) {
    return list.slice().sort(function (a, b) {
      return String(b[field]).localeCompare(String(a[field]));
    });
  }

  // --- Views ------------------------------------------------------------
  function renderDashboard() {
    var projects = getProjects();
    var clients = getClients();
    var active = projects.filter(function (p) { return p.status === "IN_PROGRESS"; }).length;
    var totalBudget = projects.reduce(function (s, p) { return s + (Number(p.budget) || 0); }, 0);
    var recent = sortByDesc(projects, "updatedAt").slice(0, 5);

    var rows = recent
      .map(function (p) {
        var c = clientById(p.clientId);
        return (
          "<tr>" +
          '<td class="name"><a href="#/projects/' + esc(p.id) + '">' + esc(p.name) + "</a>" +
          '<div class="subtext">' + esc(p.code) + "</div></td>" +
          '<td class="muted">' + esc(c ? c.name : "\u2014") + "</td>" +
          "<td>" + badge(p.status) + "</td>" +
          '<td class="muted">' + formatCurrency(p.budget) + "</td>" +
          '<td class="muted">' + formatDate(p.updatedAt) + "</td>" +
          "</tr>"
        );
      })
      .join("");

    var table = recent.length
      ? '<table><thead><tr><th>Project</th><th>Client</th><th>Status</th><th>Budget</th><th>Updated</th></tr></thead><tbody>' + rows + "</tbody></table>"
      : '<div class="empty">No projects yet. Create your first project to get started.</div>';

    view.innerHTML =
      pageHeader("Dashboard", "Portfolio overview for your civil engineering projects.", newProjectButton()) +
      '<div class="page-body">' +
      '<div class="stat-grid">' +
      statCard("Total Projects", String(projects.length)) +
      statCard("Active Projects", String(active)) +
      statCard("Clients", String(clients.length)) +
      statCard("Portfolio Value", formatCurrency(totalBudget), "Sum of all project budgets") +
      "</div>" +
      '<div class="panel"><div class="panel-head"><h2 class="panel-title">Recent Projects</h2>' +
      '<a class="link" href="#/projects">View all</a></div>' + table + "</div>" +
      "</div>";
  }

  function statCard(label, value, hint) {
    return (
      '<div class="card stat-card"><p class="stat-label">' + esc(label) + "</p>" +
      '<p class="stat-value">' + esc(value) + "</p>" +
      (hint ? '<p class="stat-hint">' + esc(hint) + "</p>" : "") +
      "</div>"
    );
  }

  function renderProjects() {
    var projects = sortByDesc(getProjects(), "createdAt");
    var body;
    if (!projects.length) {
      body = '<div class="empty">No projects yet. <a class="link" href="#/projects/new">Create one</a>.</div>';
    } else {
      var rows = projects
        .map(function (p) {
          var c = clientById(p.clientId);
          return (
            "<tr>" +
            '<td class="mono">' + esc(p.code) + "</td>" +
            '<td class="name"><a href="#/projects/' + esc(p.id) + '">' + esc(p.name) + "</a></td>" +
            '<td class="muted">' + esc(c ? c.name : "\u2014") + "</td>" +
            '<td class="muted">' + esc(p.location || "\u2014") + "</td>" +
            "<td>" + badge(p.status) + "</td>" +
            '<td class="muted">' + formatCurrency(p.budget) + "</td>" +
            '<td class="muted">' + formatDate(p.startDate) + " \u2192 " + formatDate(p.endDate) + "</td>" +
            "</tr>"
          );
        })
        .join("");
      body =
        '<table><thead class="striped"><tr><th>Code</th><th>Project</th><th>Client</th><th>Location</th><th>Status</th><th>Budget</th><th>Timeline</th></tr></thead><tbody>' +
        rows + "</tbody></table>";
    }

    view.innerHTML =
      pageHeader("Projects", projects.length + " project" + (projects.length === 1 ? "" : "s") + " in your portfolio", newProjectButton()) +
      '<div class="page-body"><div class="panel" style="margin-top:0">' + body + "</div></div>";
  }

  function renderProjectDetail(id) {
    var p = projectById(id);
    if (!p) {
      view.innerHTML = pageHeader("Project not found") +
        '<div class="page-body"><a class="link" href="#/projects">\u2190 Back to projects</a></div>';
      return;
    }
    var c = clientById(p.clientId);
    var milestones = p.milestones || [];
    var completed = milestones.filter(function (m) { return m.completed; }).length;
    var progress = milestones.length ? Math.round((completed / milestones.length) * 100) : 0;

    var msList = milestones.length
      ? milestones
          .map(function (m) {
            return (
              '<li class="milestone' + (m.completed ? " done" : "") + '">' +
              '<span class="check ' + (m.completed ? "done" : "todo") + '">' + (m.completed ? "\u2713" : "") + "</span>" +
              "<span>" + esc(m.title) + "</span></li>"
            );
          })
          .join("")
      : '<li class="muted">No milestones recorded.</li>';

    var clientCard =
      '<div class="card section"><h2>Client</h2>' +
      '<p style="margin:8px 0 0;font-weight:600">' + esc(c ? c.name : "\u2014") + "</p>" +
      (c && c.contactName ? '<p class="muted" style="margin:2px 0 0;font-size:14px">' + esc(c.contactName) + "</p>" : "") +
      (c && c.email ? '<p class="subtext" style="margin:2px 0 0">' + esc(c.email) + "</p>" : "") +
      (c && c.phone ? '<p class="subtext" style="margin:2px 0 0">' + esc(c.phone) + "</p>" : "") +
      "</div>";

    view.innerHTML =
      pageHeader(p.name, p.code + " \u00b7 " + (c ? c.name : ""), badge(p.status)) +
      '<div class="page-body">' +
      '<a class="link" href="#/projects">\u2190 Back to projects</a>' +
      '<div class="detail-grid"><div>' +
      '<div class="card section"><h2>Overview</h2>' +
      '<p class="muted" style="margin:8px 0 0;font-size:14px">' + esc(p.description || "No description provided.") + "</p>" +
      '<dl class="dl">' +
      "<div><dt>Budget</dt><dd>" + formatCurrency(p.budget) + "</dd></div>" +
      "<div><dt>Location</dt><dd>" + esc(p.location || "\u2014") + "</dd></div>" +
      "<div><dt>Start date</dt><dd>" + formatDate(p.startDate) + "</dd></div>" +
      "<div><dt>Target completion</dt><dd>" + formatDate(p.endDate) + "</dd></div>" +
      "</dl></div>" +
      '<div class="card section"><div style="display:flex;align-items:center;justify-content:space-between">' +
      "<h2>Milestones</h2>" +
      '<span class="subtext">' + completed + "/" + milestones.length + " complete</span></div>" +
      '<div class="progress"><div class="progress-bar" style="width:' + progress + '%"></div></div>' +
      '<ul class="milestones">' + msList + "</ul></div>" +
      "</div><div>" + clientCard + "</div></div></div>";
  }

  function renderClients() {
    var clients = sortByDesc(getClients(), "createdAt");
    var projects = getProjects();
    function countFor(id) {
      return projects.filter(function (p) { return p.clientId === id; }).length;
    }
    var body;
    if (!clients.length) {
      body = '<div class="empty">No clients yet.</div>';
    } else {
      var rows = clients
        .map(function (c) {
          return (
            "<tr>" +
            '<td style="font-weight:500">' + esc(c.name) + "</td>" +
            '<td class="muted">' + esc(c.contactName || "\u2014") + "</td>" +
            '<td class="muted">' + esc(c.email || "\u2014") + "</td>" +
            '<td class="muted">' + esc(c.phone || "\u2014") + "</td>" +
            '<td class="muted">' + countFor(c.id) + "</td>" +
            '<td class="muted">' + formatDate(c.createdAt) + "</td>" +
            "</tr>"
          );
        })
        .join("");
      body =
        '<table><thead class="striped"><tr><th>Client</th><th>Contact</th><th>Email</th><th>Phone</th><th>Projects</th><th>Added</th></tr></thead><tbody>' +
        rows + "</tbody></table>";
    }

    view.innerHTML =
      pageHeader("Clients", clients.length + " client" + (clients.length === 1 ? "" : "s"),
        '<a class="btn btn-primary" href="#/clients/new">+ New Client</a>') +
      '<div class="page-body"><div class="panel" style="margin-top:0">' + body + "</div></div>";
  }

  function renderNewClient() {
    view.innerHTML =
      pageHeader("New Client", "Add an organization to your CRM.") +
      '<div class="page-body">' +
      '<a class="link backlink" href="#/clients">\u2190 Back to clients</a>' +
      '<form class="card form" id="client-form">' +
      '<div class="alert" id="form-error" style="display:none"></div>' +
      '<label class="field"><span>Client name<span class="req"> *</span></span>' +
      '<input class="input" name="name" required placeholder="e.g. Riverside County Public Works" /></label>' +
      '<div class="form-grid">' +
      field("Contact name", "contactName", "Jane Doe") +
      field("Email", "email", "jane@example.com", "email") +
      field("Phone", "phone", "+1 (555) 000-0000") +
      field("Address", "address", "City, State") +
      "</div>" +
      '<div class="form-actions"><button class="btn btn-primary" type="submit">Save client</button>' +
      '<a class="btn btn-ghost" href="#/clients">Cancel</a></div>' +
      "</form></div>";

    document.getElementById("client-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var data = formData(e.target);
      if (!data.name || !data.name.trim()) return showError("Client name is required.");
      var clients = getClients();
      clients.push({
        id: uid("client"),
        name: data.name.trim(),
        contactName: (data.contactName || "").trim() || null,
        email: (data.email || "").trim() || null,
        phone: (data.phone || "").trim() || null,
        address: (data.address || "").trim() || null,
        createdAt: new Date().toISOString(),
      });
      setClients(clients);
      navigate("/clients");
    });
  }

  function renderNewProject() {
    var clients = getClients();
    var formInner;
    if (!clients.length) {
      formInner =
        '<div class="notice">You need at least one client before creating a project. ' +
        '<a href="#/clients/new">Add a client</a>.</div>';
    } else {
      var options = clients
        .map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.name) + "</option>"; })
        .join("");
      var statusOptions = PROJECT_STATUSES.map(function (s) {
        return '<option value="' + s + '"' + (s === "PLANNING" ? " selected" : "") + ">" + esc(statusLabel(s)) + "</option>";
      }).join("");

      formInner =
        '<form class="card form" id="project-form">' +
        '<div class="alert" id="form-error" style="display:none"></div>' +
        '<label class="field"><span>Project name<span class="req"> *</span></span>' +
        '<input class="input" name="name" required placeholder="e.g. Downtown Transit Hub" /></label>' +
        '<div class="form-grid">' +
        '<label class="field"><span>Client<span class="req"> *</span></span>' +
        '<select class="input" name="clientId" required><option value="" disabled selected>Select a client\u2026</option>' + options + "</select></label>" +
        '<label class="field"><span>Status</span><select class="input" name="status">' + statusOptions + "</select></label>" +
        '<label class="field"><span>Budget (USD)</span><input class="input" name="budget" type="number" min="0" step="1000" placeholder="0" /></label>' +
        field("Location", "location", "City, State") +
        '<label class="field"><span>Start date</span><input class="input" name="startDate" type="date" /></label>' +
        '<label class="field"><span>Target completion</span><input class="input" name="endDate" type="date" /></label>' +
        "</div>" +
        '<label class="field"><span>Description</span><textarea class="input" name="description" rows="3" placeholder="Scope of work\u2026"></textarea></label>' +
        '<div class="form-actions"><button class="btn btn-primary" type="submit">Create project</button>' +
        '<a class="btn btn-ghost" href="#/projects">Cancel</a></div>' +
        "</form>";
    }

    view.innerHTML =
      pageHeader("New Project", "Create a new construction project and assign it to a client.") +
      '<div class="page-body"><a class="link backlink" href="#/projects">\u2190 Back to projects</a>' + formInner + "</div>";

    var form = document.getElementById("project-form");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = formData(e.target);
      if (!data.name || !data.name.trim()) return showError("Project name is required.");
      if (!data.clientId) return showError("A client must be selected.");
      var now = new Date().toISOString();
      var projects = getProjects();
      var project = {
        id: uid("project"),
        code: generateCode(),
        name: data.name.trim(),
        description: (data.description || "").trim() || null,
        status: PROJECT_STATUSES.indexOf(data.status) >= 0 ? data.status : "PLANNING",
        budget: Number(data.budget) || 0,
        location: (data.location || "").trim() || null,
        startDate: data.startDate || null,
        endDate: data.endDate || null,
        clientId: data.clientId,
        createdAt: now,
        updatedAt: now,
        milestones: [],
      };
      projects.push(project);
      setProjects(projects);
      navigate("/projects/" + project.id);
    });
  }

  function field(label, name, placeholder, type) {
    return (
      '<label class="field"><span>' + esc(label) + "</span>" +
      '<input class="input" name="' + esc(name) + '" type="' + (type || "text") + '" placeholder="' + esc(placeholder || "") + '" /></label>'
    );
  }

  function formData(form) {
    var out = {};
    var els = form.elements;
    for (var i = 0; i < els.length; i++) {
      if (els[i].name) out[els[i].name] = els[i].value;
    }
    return out;
  }

  function showError(msg) {
    var el = document.getElementById("form-error");
    if (el) {
      el.textContent = msg;
      el.style.display = "block";
    }
  }

  function navigate(path) {
    location.hash = "#" + path;
  }

  // --- Router -----------------------------------------------------------
  function setActiveNav(path) {
    var base = "/";
    if (path.indexOf("/projects") === 0) base = "/projects";
    else if (path.indexOf("/clients") === 0) base = "/clients";
    var links = document.querySelectorAll("#nav a");
    for (var i = 0; i < links.length; i++) {
      links[i].classList.toggle("active", links[i].getAttribute("data-match") === base);
    }
  }

  function route() {
    var path = location.hash.replace(/^#/, "") || "/";
    setActiveNav(path);

    if (path === "/") return renderDashboard();
    if (path === "/projects") return renderProjects();
    if (path === "/projects/new") return renderNewProject();
    var mProject = path.match(/^\/projects\/(.+)$/);
    if (mProject) return renderProjectDetail(mProject[1]);
    if (path === "/clients") return renderClients();
    if (path === "/clients/new") return renderNewClient();

    return renderDashboard();
  }

  // --- Boot -------------------------------------------------------------
  seedIfNeeded();
  window.addEventListener("hashchange", function () {
    route();
    window.scrollTo(0, 0);
  });
  if (!location.hash) location.hash = "#/";
  else route();
})();
