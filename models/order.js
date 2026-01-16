const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  orderId: { type: String, required: true },
  customerName: { type: String, required: true },
  deliveryDate: { type: Date, required: true },
  status: { type: String, default: "Pending" }
});

module.exports = mongoose.model("Order", orderSchema);