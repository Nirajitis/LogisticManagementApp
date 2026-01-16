// DOM references
const orderForm = document.getElementById("orderForm");
const pickupList = document.getElementById("pickupList");
const deliveryList = document.getElementById("deliveryList");
const addPickup = document.getElementById("addPickup");
const addDelivery = document.getElementById("addDelivery");

// Add extra pickup section
addPickup.addEventListener("click", () => {
  const div = document.createElement("div");
  div.className = "pickup-item";
  div.innerHTML = `
    <label>Pickup Location<input type="text" name="pickupLocation[]" required /></label>
    <label>Pickup Notes<textarea name="pickupNotes[]" rows="2"></textarea></label>
    <button type="button" class="icon-btn">🗑</button>
  `;
  div.querySelector(".icon-btn").addEventListener("click", () => div.remove());
  pickupList.appendChild(div);
});

// Add extra delivery section
addDelivery.addEventListener("click", () => {
  const div = document.createElement("div");
  div.className = "delivery-item";
  div.innerHTML = `
    <label>Consignee Name<input type="text" name="consigneeName[]" required /></label>
    <label>Consignee Date><input type="datetime-local" name="consigneeDate[]" required /></label>
    <label>Consignee Address><input type="text" name="consigneeAddress[]" required /></label>
    <label>Delivery Notes><textarea name="deliveryNotes[]" rows="2"></textarea></label>
    <button type="button" class="icon-btn">🗑</button>
  `;
  div.querySelector(".icon-btn").addEventListener("click", () => div.remove());
  deliveryList.appendChild(div);
});

// Handle form submission
orderForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(orderForm);

  const pickups = fd.getAll("pickupLocation[]").map((loc, i) => ({
    location: loc,
    notes: fd.getAll("pickupNotes[]")[i] || ""
  }));

  const deliveries = fd.getAll("consigneeName[]").map((name, i) => ({
    name,
    date: fd.getAll("consigneeDate[]")[i],
    address: fd.getAll("consigneeAddress[]")[i],
    notes: fd.getAll("deliveryNotes[]")[i] || ""
  }));

  const newOrder = {
    load: fd.get("loadNumber"),
    wo: fd.get("woNumber"),
    customer: fd.get("customerName"),
    customerNumber: fd.get("customerNumber"),
    shipper: fd.get("shipperName"),
    shipDate: fd.get("shipDate"),
    pickups,
    deliveries
  };

  try {
    const res = await fetch('http://localhost:5000/api/loads', { // ✅ full backend URL
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newOrder)
    });

    const result = await res.json(); // ✅ backend always returns JSON now

    if (res.ok) {
      alert('Load created successfully!');
      window.location.href = 'index.html'; // Redirect back to dispatch board
    } else {
      alert('Error: ' + (result.error || 'Unknown error'));
    }
  } catch (error) {
    alert('Network error: ' + error.message);
  }

  // Reset pickup/delivery lists to one default section
  pickupList.innerHTML = `
    <div class="pickup-item">
      <label>Pickup Location<input type="text" name="pickupLocation[]" required /></label>
      <label>Pickup Notes<textarea name="pickupNotes[]" rows="2"></textarea></label>
    </div>`;
  deliveryList.innerHTML = `
    <div class="delivery-item">
      <label>Consignee Name<input type="text" name="consigneeName[]" required /></label>
      <label>Consignee Date><input type="datetime-local" name="consigneeDate[]" required /></label>
      <label>Consignee Address><input type="text" name="consigneeAddress[]" required /></label>
      <label>Delivery Notes><textarea name="deliveryNotes[]" rows="2"></textarea></label>
    </div>`;
});