const mongoose = require('mongoose');

const pickupSchema = new mongoose.Schema({
  location: String,
  notes: String
}, { _id: false });

const deliverySchema = new mongoose.Schema({
  name: String,
  date: Date,
  address: String,
  notes: String
}, { _id: false });

const loadSchema = new mongoose.Schema({
  load: String,
  wo: String,
  customer: String,
  customerNumber: String,
  shipper: String,
  shipDate: Date,
  pickups: [pickupSchema],
  deliveries: [deliverySchema],
status: {
  type: String,
  default: "Pending"
}

});

module.exports = mongoose.model('Load', loadSchema);
