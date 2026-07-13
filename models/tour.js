const mongoose = require("mongoose");

const tourSchema = new mongoose.Schema({
    id: String,
    code: String,
    slug: String,
    name: String,
    category: String,

    start: String,
    duration: String,
    vehicle: String,
    price: String,
    oldPrice: String,
    discount: Number,

    rating: String,
    slot: String,
    badge: String,

    description: String,
    images: [String],

    highlights: [String],
    departures: [
        {
            date: String,
            code: String,
            price: String
        }
    ],
    itinerary: [
        {
            day: String,
            title: String,
            content: String
        }
    ],

    isActive: {
        type: Boolean,
        default: true
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Tour", tourSchema);