const express = require("express");
const path = require("path");
const session = require("express-session");

const connect = require("./connect");
const staticTours = require("./data/tours");
const Booking = require("./models/booking");
const Tour = require("./models/tour");
const News = require("./models/news");
const Banner = require("./models/banner");
const Visa = require("./models/visa");
const TeamBuilding = require("./models/teamBuilding");
const Consultation = require("./models/consultation");
const adminRoutes = require("./routes/admin");
const authRoutes = require("./routes/auth");
const { loadCustomer } = require("./middleware/customerAuth");

const app = express();
const PORT = process.env.PORT || 3000;

// View Engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "view"));

// Static Folder
app.use(express.static(path.join(__dirname, "public")));

// Nhận dữ liệu form
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Session
app.use(session({
    secret: "vietbluetour-session-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24 * 7
    }
}));

app.use(loadCustomer);

// Route Customer
app.use(authRoutes);

// Route Admin
app.use("/admin", adminRoutes);

// Kết nối MongoDB
connect();

// Hàm lấy tour từ MongoDB, nếu MongoDB chưa có thì dùng data/tours.js
async function getTours() {
    const mongoTours = await Tour.find({ isActive: true }).sort({ createdAt: -1 });

    if (mongoTours.length > 0) {
        return mongoTours;
    }

    return staticTours;
}

const fallbackVisas = [
    {
        name: "Visa du lịch Hàn Quốc",
        slug: "visa-du-lich-han-quoc",
        image: "/images/news/news3.jpg",
        country: "Hàn Quốc",
        price: "Từ 2.500.000đ",
        processingTime: "7 - 10 ngày",
        validity: "Theo hồ sơ lãnh sự",
        documents: ["Hộ chiếu còn hạn", "Ảnh thẻ", "Chứng minh công việc", "Chứng minh tài chính"],
        description: "Tư vấn hồ sơ Visa du lịch Hàn Quốc nhanh gọn, rõ quy trình và được theo dõi sát từng bước."
    },
    {
        name: "Visa du lịch Nhật Bản",
        slug: "visa-du-lich-nhat-ban",
        image: "/images/tour-nuoc-ngoai/japan.jpg",
        country: "Nhật Bản",
        price: "Từ 2.800.000đ",
        processingTime: "7 - 12 ngày",
        validity: "Theo hồ sơ lãnh sự",
        documents: ["Hộ chiếu", "Ảnh thẻ", "Lịch trình chuyến đi", "Giấy tờ công việc"],
        description: "Hỗ trợ chuẩn bị hồ sơ Visa Nhật Bản cho khách du lịch, gia đình và đoàn doanh nghiệp."
    },
    {
        name: "Visa du lịch Châu Âu",
        slug: "visa-du-lich-chau-au",
        image: "/images/tour-nuoc-ngoai/france.jpg",
        country: "Schengen",
        price: "Từ 4.500.000đ",
        processingTime: "15 - 25 ngày",
        validity: "Theo hồ sơ lãnh sự",
        documents: ["Hộ chiếu", "Bảo hiểm du lịch", "Lịch trình", "Chứng minh tài chính"],
        description: "Tư vấn hồ sơ Visa Schengen với checklist rõ ràng, phù hợp lịch trình du lịch nhiều nước."
    }
];

const fallbackTeamBuildings = [
    {
        name: "Team Building Biển Đà Nẵng",
        slug: "team-building-bien-da-nang",
        image: "/images/tour-trong-nuoc/danang.jpg",
        location: "Đà Nẵng",
        price: "Liên hệ",
        people: "30 - 300 khách",
        duration: "1 ngày",
        album: ["/images/tour-trong-nuoc/danang.jpg", "/images/tour-detail/danang1.jpg"],
        description: "Kịch bản gắn kết đội nhóm trên bãi biển, phù hợp doanh nghiệp kết hợp du lịch nghỉ dưỡng."
    },
    {
        name: "Gala Dinner & Team Building Hạ Long",
        slug: "gala-dinner-team-building-ha-long",
        image: "/images/tour-trong-nuoc/halong.jpg",
        location: "Hạ Long",
        price: "Liên hệ",
        people: "50 - 500 khách",
        duration: "2 ngày 1 đêm",
        album: ["/images/tour-trong-nuoc/halong.jpg", "/images/destination/halong.jpg"],
        description: "Tổ chức chương trình vận động ban ngày và gala dinner buổi tối theo chủ đề riêng của doanh nghiệp."
    }
];

function redirectBackWithConsultation(req, res, status) {
    const backUrl = req.get("referer") || "/";
    const separator = backUrl.includes("?") ? "&" : "?";
    res.redirect(backUrl + separator + "consultation=" + status);
}

// Trang chủ
app.get("/", async (req, res) => {
    try {
        const homeBanners = await Banner.find({ isActive: true })
            .sort({ order: 1, createdAt: -1 })
            .limit(5);

        const homeNews = await News.find({ isActive: true })
            .sort({ createdAt: -1 })
            .limit(3);

        res.render("client/index", {
            homeBanners,
            homeNews
        });
    } catch (err) {
        console.log(err);
        res.render("client/index", {
            homeBanners: [],
            homeNews: []
        });
    }
});

// Tất cả tour
app.get("/tour", async (req, res) => {
    try {
        const tours = await getTours();
        res.render("client/tour", { tours });
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi tải danh sách tour");
    }
});

// Tour trong nước
app.get("/tour-trong-nuoc", async (req, res) => {
    try {
        const tours = await getTours();
        const domesticTours = tours.filter(tour => tour.category === "domestic");

        res.render("client/tour-trong-nuoc", {
            tours: domesticTours
        });
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi tải tour trong nước");
    }
});

// Tour nước ngoài
app.get("/tour-nuoc-ngoai", async (req, res) => {
    try {
        const tours = await getTours();
        const foreignTours = tours.filter(tour => tour.category === "foreign");

        res.render("client/tour-nuoc-ngoai", {
            tours: foreignTours
        });
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi tải tour nước ngoài");
    }
});

// Chi tiết tour
app.get("/tour-detail/:slug", async (req, res) => {
    try {
        const slug = req.params.slug;
        const tours = await getTours();

        const tour = tours.find(item => item.slug === slug);

        if (!tour) {
            return res.status(404).send("Không tìm thấy tour");
        }

        const relatedTours = tours
            .filter(item => item.category === tour.category && item.slug !== tour.slug)
            .slice(0, 3);

        res.render("client/tour-detail", {
            tour,
            relatedTours
        });
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi tải chi tiết tour");
    }
});

// Link cũ
app.get("/tour-detail", (req, res) => {
    res.redirect("/tour-detail/da-nang-hoi-an");
});

// Trang đặt tour
app.get("/booking", async (req, res) => {
    try {
        const slug = req.query.tour;
        const tours = await getTours();

        let selectedTour = tours.find(item => item.slug === slug);

        if (!selectedTour) {
            selectedTour = tours[0];
        }

        res.render("client/booking", {
            tour: selectedTour,
            queryDate: req.query.date || "",
            customer: req.customer || null
        });
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi tải trang booking");
    }
});

// Lưu booking
app.post("/booking", async (req, res) => {
    try {
        const bookingData = {
            ...req.body
        };

        if (req.customer) {
            bookingData.customerId = req.customer._id;
            bookingData.fullName = bookingData.fullName || req.customer.fullName;
            bookingData.phone = bookingData.phone || req.customer.phone;
            bookingData.email = bookingData.email || req.customer.email;
            bookingData.address = bookingData.address || req.customer.address;
        }

        await Booking.create(bookingData);

        res.json({
            success: true,
            message: "Đặt tour thành công"
        });
    } catch (err) {
        console.log(err);

        res.status(500).json({
            success: false,
            message: "Có lỗi xảy ra khi lưu booking"
        });
    }
});

// Tin tức
app.get("/news", async (req, res) => {
    try {
        const newsList = await News.find({ isActive: true }).sort({ createdAt: -1 });

        res.render("client/news", {
            newsList
        });
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi tải tin tức");
    }
});

app.get("/news/:slug", async (req, res) => {
    try {
        const news = await News.findOne({
            slug: req.params.slug,
            isActive: true
        });

        if (!news) {
            return res.status(404).send("Không tìm thấy tin tức");
        }

        const relatedNews = await News.find({
            _id: { $ne: news._id },
            isActive: true
        })
            .sort({ createdAt: -1 })
            .limit(3);

        res.render("client/news-detail", {
            news,
            relatedNews
        });
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi tải chi tiết tin tức");
    }
});

// Visa
app.get("/visa", async (req, res) => {
    try {
        const mongoVisas = await Visa.find({ isActive: true }).sort({ createdAt: -1 });
        res.render("client/visa", {
            visas: mongoVisas.length ? mongoVisas : fallbackVisas,
            consultationStatus: req.query.consultation || ""
        });
    } catch (err) {
        console.log(err);
        res.render("client/visa", {
            visas: fallbackVisas,
            consultationStatus: req.query.consultation || ""
        });
    }
});

app.get("/combo", (req, res) => {
    res.render("client/combo");
});

app.get("/teambuilding", async (req, res) => {
    try {
        const mongoPrograms = await TeamBuilding.find({ isActive: true }).sort({ createdAt: -1 });
        res.render("client/teambuilding", {
            programs: mongoPrograms.length ? mongoPrograms : fallbackTeamBuildings,
            consultationStatus: req.query.consultation || ""
        });
    } catch (err) {
        console.log(err);
        res.render("client/teambuilding", {
            programs: fallbackTeamBuildings,
            consultationStatus: req.query.consultation || ""
        });
    }
});

app.post("/consultation", async (req, res) => {
    try {
        const body = req.body;
        const fullName = String(body.fullName || "").trim();
        const phone = String(body.phone || "").trim();

        if (!fullName || !phone) {
            return redirectBackWithConsultation(req, res, "missing");
        }

        await Consultation.create({
            serviceType: body.serviceType || "general",
            serviceName: body.serviceName || "",
            serviceSlug: body.serviceSlug || "",
            fullName,
            phone,
            email: String(body.email || "").trim(),
            company: String(body.company || "").trim(),
            message: String(body.message || "").trim()
        });

        redirectBackWithConsultation(req, res, "success");
    } catch (err) {
        console.log(err);
        redirectBackWithConsultation(req, res, "error");
    }
});

app.get("/about", (req, res) => {
    res.render("client/about");
});

app.get("/contact", (req, res) => {
    res.render("client/contact");
});

// 404
app.use((req, res) => {
    res.status(404).send("Không tìm thấy trang");
});

// Server
app.listen(PORT, () => {
    console.log(`Server đang chạy tại: http://localhost:${PORT}`);
});
