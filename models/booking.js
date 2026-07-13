const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Customer"
    },
    tourSlug: String,
    tourName: String,
    tourCode: String,
    departureDate: String,

    fullName: String,
    phone: String,
    email: String,
    address: String,

    adultQty: Number,
    childQty: Number,
    babyQty: Number,
    totalPrice: Number,

    note: String,

    status: {
        type: String,
        default: "Mới đặt"
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Booking", bookingSchema);
