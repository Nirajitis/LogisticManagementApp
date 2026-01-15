// Sample data
const loads = [
  {
    load: "19362",
    wo: "537841259",
    driver: "INDERPAL SINGH",
    shipDate: "2025-12-26T11:00",
    delDate: "2025-12-31T09:00",
    customer: "C.H. ROBINSON",
    origin: "U.S. COTTON LLC DPT 63/37 / Avon Lake, OH",
    destination: "Target #0555 / Woodland, CA",
    status: "Unloading"
  },
  {
    load: "19523",
    wo: "540165534",
    driver: "RICHARD OLIVAR",
    shipDate: "2026-01-07T04:00",
    delDate: "2026-01-14T06:00",
    customer: "C.H. ROBINSON",
    origin: "ProAmpac (Ampad Rd) / Westfield, MA",
    destination: "Tribex / Rocklin, CA",
    status: "In Yard"
  },
  {
    load: "19521",
    wo: "IXT26029",
    driver: "JAGROOP SINGH (JAG)-LOCAL",
    shipDate: "2026-01-07T07:00",
    delDate: "2026-01-08T08:00",
    customer: "IXT, LLC",
    origin: "California Blowpipe / Pahrump, NV",
    destination: "International Paper / Tracy, CA",
    status: "Unloading"
  },
  {
    load: "19540",
    wo: "TR-000082246-01",
    driver: "Baljinder Singh Ambala",
    shipDate: "2026-01-08T00:00",
    delDate: "2026-01-12T00:00",
    customer: "WEST WIND EXPRESS INC",
    origin: "West Wind - Stockton / Stockton, CA",
    destination: "West Wind - Salt Lake City / Lake Point, UT",
    status: "On Route"
  },
  {
    load: "19482",
    wo: "319656096",
    driver: "RAGHU PARTAP SINGH",
    shipDate: "2026-01-08T07:00",
    delDate: "2026-01-15T08:00",
    customer: "GLOBALTRANZ ENTERPRISES, INC.",
    origin: "GESTAMP WEST VIRGINIA, LLC / South Charleston, WV",
    destination: "Ravago Manufacturing / Manchester, TN",
    status: "Dispatched"
  }
];

// DOM references
const loadsBody = document.getElementById("loadsBody");
const countNote = document.getElementById("countNote");
const searchInput = document.getElementById("searchInput");
const clearSearch = document.getElementById("clearSearch");
const statusTabs = document.getElementById("statusTabs");
const fromDate = document.getElementById("fromDate");
const toDate = document.getElementById("toDate");
const customerFilter = document.getElementById("customerFilter");
const applyFilters = document.getElementById("applyFilters");
const resetFilters = document.getElementById("resetFilters");

// NEW: navigation buttons
const btnCreateOrder = document.getElementById("btnCreateOrder");
const btnAdmin = document.getElementById("btnAdmin");
const btnMaintenance = document.getElementById("btnMaintenance");

let activeStatus = "";
let filtered = [...loads];

// All possible statuses
const statuses = [
  "On Route",
  "Pending",
  "Open",
  "Loading",
  "Unloading",
  "Delivered",
  "Invoiced",
  "Completed",
  "Dispatched",
  "In Yard"
];

// Helpers
function formatDate(dt) {
  const d = new Date(dt);
  const options = {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  };
  return d.toLocaleString(undefined, options);
}

function getStatusClass(status) {
  switch (status.toLowerCase()) {
    case "on route": return "status-onroute";
    case "dispatched": return "status-dispatched";
    case "delivered": return "status-delivery";
    case "loading": return "status-loading";
    case "unloading": return "status-unloading";
    case "pending": return "status-pending";
    default: return "";
  }
}

function renderRows(data) {
  loadsBody.innerHTML = "";
  data.forEach((item, index) => {
    const tr = document.createElement("tr");
    tr.className = getStatusClass(item.status); // <-- apply class here
    tr.innerHTML = `
      <td>${item.load}</td>
      <td>${item.wo}</td>
      <td>${item.driver}</td>
      <td>${formatDate(item.shipDate)}</td>
      <td>${formatDate(item.delDate)}</td>
      <td>${item.customer}</td>
      <td>${item.origin}</td>
      <td>${item.destination}</td>
      <td>
        <select class="status-select" data-index="${index}">
          ${statuses.map(s => `<option value="${s}" ${s === item.status ? "selected" : ""}>${s}</option>`).join("")}
        </select>
      </td>
    `;
    loadsBody.appendChild(tr);

  });
  countNote.textContent = `${data.length} load${data.length !== 1 ? "s" : ""}`;

  // Attach change listeners for status dropdowns
  document.querySelectorAll(".status-select").forEach(select => {
    select.addEventListener("change", (e) => {
      const idx = e.target.dataset.index;
      filtered[idx].status = e.target.value;
      const originalIndex = loads.findIndex(l => l.load === filtered[idx].load);
      if (originalIndex !== -1) loads[originalIndex].status = e.target.value;
      update(); // re-render rows with new colors
    });
  });
}



// Filtering functions
function applySearch(data, q) {
  if (!q) return data;
  const s = q.toLowerCase();
  return data.filter(
    item =>
      item.load.toLowerCase().includes(s) ||
      item.wo.toLowerCase().includes(s) ||
      item.driver.toLowerCase().includes(s) ||
      item.customer.toLowerCase().includes(s) ||
      item.origin.toLowerCase().includes(s) ||
      item.destination.toLowerCase().includes(s) ||
      item.status.toLowerCase().includes(s)
  );
}

function applyStatus(data, status) {
  if (!status) return data;
  return data.filter(item => item.status === status);
}

function applyDateRange(data, from, to) {
  if (!from && !to) return data;
  const fromTime = from ? new Date(from).getTime() : -Infinity;
  const toTime = to ? new Date(to).getTime() : Infinity;
  return data.filter(item => {
    const ship = new Date(item.shipDate).getTime();
    return ship >= fromTime && ship <= toTime;
  });
}

function applyCustomer(data, customer) {
  if (!customer) return data;
  return data.filter(item => item.customer === customer);
}

function update() {
  const q = searchInput.value.trim();
  const from = fromDate.value;
  const to = toDate.value;
  const cust = customerFilter.value;

  let data = [...loads];
  data = applyDateRange(data, from, to);
  data = applyCustomer(data, cust);
  data = applyStatus(data, activeStatus);
  data = applySearch(data, q);

  filtered = data;
  renderRows(filtered);
}

// Event listeners
if (searchInput) {
  searchInput.addEventListener("input", update);
}
if (clearSearch) {
  clearSearch.addEventListener("click", () => {
    searchInput.value = "";
    update();
  });
}
if (statusTabs) {
  statusTabs.addEventListener("click", e => {
    const tab = e.target.closest(".tab");
    if (!tab) return;
    [...statusTabs.children].forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    activeStatus = tab.dataset.status || "";
    update();
  });
}
if (applyFilters) {
  applyFilters.addEventListener("click", update);
}
if (resetFilters) {
  resetFilters.addEventListener("click", () => {
    fromDate.value = "";
    toDate.value = "";
    customerFilter.value = "";
    activeStatus = "";
    [...statusTabs.children].forEach((t, i) =>
      t.classList.toggle("active", i === 0)
    );
    searchInput.value = "";
    update();
  });
}

// NEW: navigation buttons
if (btnCreateOrder) {
  btnCreateOrder.addEventListener("click", () => {
    window.location.href = "create-order.html"; // adjust path if needed
  });
}
if (btnAdmin) {
  btnAdmin.addEventListener("click", () => {
    window.location.href = "admin.html"; // placeholder, create this page
  });
}
if (btnMaintenance) {
  btnMaintenance.addEventListener("click", () => {
    window.location.href = "maintenance.html"; // placeholder, create this page
  });
}

// Initial render
renderRows(loads);