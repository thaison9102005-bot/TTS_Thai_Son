const connect = require("./connect");
const Tour = require("./models/tour");
const tours = require("./data/tours");

async function seedTours() {
    try {
        await connect();

        await Tour.deleteMany();

        await Tour.insertMany(tours);

        console.log("✅ Đã import tour vào MongoDB thành công");
        process.exit();
    } catch (err) {
        console.log("❌ Lỗi import tour");
        console.log(err);
        process.exit(1);
    }
}

seedTours();
