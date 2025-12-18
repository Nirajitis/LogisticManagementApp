const API_BASE = "http://localhost:8080/api";

// Tab switching
document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const target = btn.dataset.tab;
    document.querySelectorAll(".tab").forEach(s => s.classList.remove("active"));
    document.getElementById(target).classList.add("active");
  });
});

// Helpers
async function api(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  if (!res.ok) throw new Error(await res.text());
  return res.status === 204 ? null : res.json();
}

function fillTable(tableId, rows, columns) {
  const tbody = document.querySelector(`#${tableId} tbody`);
  tbody.innerHTML = "";
  rows.forEach(row => {
    const tr = document.createElement("tr");
    columns.forEach(c => {
      const td = document.createElement("td");
      td.textContent = typeof c === "function" ? c(row) : row[c];
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
}

async function refreshAll() {
  const [shipments, vehicles, drivers] = await Promise.all([
    api("/shipments"),
    api("/vehicles"),
    api("/drivers")
  ]);
  fillTable("shipmentsTable", shipments, ["id", "origin", "destination", r => `${r.weightKg} kg`, "priority", "status"]);
  fillTable("vehiclesTable", vehicles, ["id", "plate", r => `${r.capacityKg} kg`, "type"]);
  fillTable("driversTable", drivers, ["id", "name", "phone", "license"]);

  // Fill selects for assignment
  const sSel = document.getElementById("assignShipmentId");
  const vSel = document.getElementById("assignVehicleId");
  const dSel = document.getElementById("assignDriverId");
  [sSel, vSel, dSel].forEach(sel => (sel.innerHTML = ""));
  shipments.forEach(s => {
    const o = document.createElement("option");
    o.value = s.id; o.textContent = `#${s.id} ${s.origin} → ${s.destination}`;
    sSel.appendChild(o);
  });
  vehicles.forEach(v => {
    const o = document.createElement("option");
    o.value = v.id; o.textContent = `${v.plate} (${v.capacityKg} kg)`;
    vSel.appendChild(o);
  });
  drivers.forEach(d => {
    const o = document.createElement("option");
    o.value = d.id; o.textContent = `${d.name} (${d.license})`;
    dSel.appendChild(o);
  });
}

// Form handlers
document.getElementById("shipmentForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const payload = {
    origin: fd.get("origin"),
    destination: fd.get("destination"),
    weightKg: Number(fd.get("weightKg")),
    priority: fd.get("priority")
  };
  await api("/shipments", { method: "POST", body: JSON.stringify(payload) });
  e.target.reset();
  refreshAll();
});

document.getElementById("vehicleForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const payload = {
    plate: fd.get("plate"),
    capacityKg: Number(fd.get("capacityKg")),
    type: fd.get("type")
  };
  await api("/vehicles", { method: "POST", body: JSON.stringify(payload) });
  e.target.reset();
  refreshAll();
});

document.getElementById("driverForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const payload = {
    name: fd.get("name"),
    phone: fd.get("phone"),
    license: fd.get("license")
  };
  await api("/drivers", { method: "POST", body: JSON.stringify(payload) });
  e.target.reset();
  refreshAll();
});

document.getElementById("assignForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const shipmentId = Number(document.getElementById("assignShipmentId").value);
  const vehicleId = Number(document.getElementById("assignVehicleId").value);
  const driverId = Number(document.getElementById("assignDriverId").value);
  await api(`/shipments/${shipmentId}/assign`, {
    method: "POST",
    body: JSON.stringify({ vehicleId, driverId })
  });
  refreshAll();
});

// Init
refreshAll().catch(err => console.error(err));