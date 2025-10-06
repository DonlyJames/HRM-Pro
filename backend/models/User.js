// models/User.js
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  username: String,
  email: String,
  phone: String,
  birthDate: String,
  address: String,
  nationality: String,
  emergencyContact: String,
  role: { type: String, enum: ["employee", "manager", "admin"], default: "employee" },
  department: String,
  salary: Number,
  employeeId: String,
  joinDate: { type: Date, default: Date.now },
  manager: String,
  skills: [{ name: String, percentage: Number }],
  achievements: [{ title: String, date: String }],
  stats: [{ label: String, value: String }],
  password: { type: String, required: true },
  mustChangePassword: { type: Boolean, default: true }, // 🔹 important
});


module.exports = mongoose.model("User", userSchema);
