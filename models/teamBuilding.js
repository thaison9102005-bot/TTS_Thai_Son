const mongoose = require("mongoose");

const teamBuildingSchema = new mongoose.Schema({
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
    location: String,
    price: String,
    people: String,
    duration: String,
    album: [String],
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

module.exports = mongoose.model("TeamBuilding", teamBuildingSchema);
