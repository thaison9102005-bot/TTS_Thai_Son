const mongoose = require("mongoose");

async function connect() {
    try {
        await mongoose.connect("mongodb://localhost:27017/vietbluetour");

        console.log("✅ Kết nối MongoDB thành công");
    } catch (err) {
        console.log("❌ Lỗi kết nối MongoDB");
        console.log(err);
    }
}

module.exports = connect;