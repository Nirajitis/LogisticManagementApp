// app.js

// Helpers
function formatDate(dt) {
  if (!dt) return "-";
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

// Load orders from backend and display in table
async function fetchLoads() {
  try {
    const res = await fetch('http://localhost:5000/api/loads'); // ✅ correct backend route
    const loads = await res.json();

    const tbody = document.getElementById('loadsBody');
    tbody.innerHTML = ''; // clear old rows

    loads.forEach(load => {
      const row = document.createElement('tr');

      row.innerHTML = `
        <td>${load.load || "-"}</td>
        <td>${load.wo || "-"}</td>
        <td>${load.shipper || "-"}</td>
        <td>${formatDate(load.shipDate)}</td>
        <td>${load.customer || "-"}</td>
        <td>${load.customerNumber || "-"}</td>
        <td>${load.pickups && load.pickups.length > 0 ? load.pickups[0].location : "-"}</td>
        <td>${load.deliveries && load.deliveries.length > 0 ? load.deliveries[0].address : "-"}</td>
        <td>${load.deliveries && load.deliveries.length > 0 ? formatDate(load.deliveries[0].date) : "-"}</td>
      `;

      tbody.appendChild(row);
    });

    // Update footer note
    document.getElementById('countNote').textContent = `${loads.length} load${loads.length !== 1 ? "s" : ""}`;
  } catch (err) {
    console.error("Error loading loads:", err);
  }
}

// Run when page loads
window.addEventListener('DOMContentLoaded', fetchLoads);

<td>${load.status || "Pending"}</td>