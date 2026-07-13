const mongoose = require("mongoose");

const consultationSchema = new mongoose.Schema({
    serviceType: {
        type: String,
        enum: ["visa", "teambuilding", "general"],
        default: "general"
    },
    serviceName: String,
    serviceSlug: String,
    fullName: {
        type: String,
        required: true,
        trim: true
    },
    phone: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        trim: true
    },
    company: {
        type: String,
        trim: true
    },
    message: String,
    status: {
        type: String,
        default: "Mới gửi"
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: Date
});

module.exports = mongoose.model("Consultation", consultationSchema);
