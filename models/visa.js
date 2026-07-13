const mongoose = require("mongoose");

const visaSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    slug: {
        type: String,
        required: true,
        trim: true
    },
    image: String,
    country: String,
    price: String,
    processingTime: String,
    validity: String,
    documents: [String],
    description: String,
    isActive: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: Date
});

module.exports = mongoose.model("Visa", visaSchema);
