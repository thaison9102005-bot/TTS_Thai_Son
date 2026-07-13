const express = require("express");
const router = express.Router();

const Booking = require("../models/booking");
const Customer = require("../models/customer");
const Tour = require("../models/tour");
const News = require("../models/news");
const Banner = require("../models/banner");
const Visa = require("../models/visa");
const TeamBuilding = require("../models/teamBuilding");
const Consultation = require("../models/consultation");

const multer = require("multer");
const fs = require("fs");

function makeSlug(text) {
    return String(text || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

function textToArray(text) {
    return String(text || "")
        .split("\n")
        .map(item => item.trim())
        .filter(item => item !== "");
}
const uploadDir = "public/images/tours";

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueName = Date.now() + "-" + file.originalname;
        cb(null, uniqueName);
    }
});

const upload = multer({ storage });

function createImageUpload(dir) {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }

    return multer({
        storage: multer.diskStorage({
            destination: function (req, file, cb) {
                cb(null, dir);
            },
            filename: function (req, file, cb) {
                cb(null, Date.now() + "-" + file.originalname);
            }
        })
    });
}

const newsUpload = createImageUpload("public/images/news");
const bannerUpload = createImageUpload("public/images/banner");
const visaUpload = createImageUpload("public/images/visa");
const teamBuildingUpload = createImageUpload("public/images/teambuilding");

const BOOKING_STATUSES = [
    "Mới đặt",
    "Đã liên hệ",
    "Đã xác nhận",
    "Đã thanh toán",
    "Hoàn thành",
    "Đã hủy"
];
const CONSULTATION_STATUSES = ["Mới gửi", "Đã liên hệ", "Đang tư vấn", "Hoàn thành", "Đã hủy"];

function bookingStatusFilter(status) {
    if (!status) return null;
    if (status === "Mới đặt") return { $in: ["Mới đặt", "Chờ xác nhận"] };
    if (BOOKING_STATUSES.includes(status)) return status;
    return null;
}

function bookingStatusClass(status) {
    if (status === "Đã xác nhận" || status === "Đã thanh toán" || status === "Hoàn thành") {
        return "success";
    }

    if (status === "Đã hủy") return "danger";
    if (status === "Đã liên hệ") return "info";
    return "warning";
}

function getPageNumber(value) {
    const page = Number.parseInt(value, 10);
    return Number.isFinite(page) && page > 0 ? page : 1;
}


// =======================
// ADMIN LOGIN CONFIG
// =======================
// Tài khoản admin tạm thời.
// Sau này có thể chuyển sang MongoDB.
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "123456";

function requireAdmin(req, res, next) {
    if (req.session && req.session.isAdmin) {
        return next();
    }

    return res.redirect("/admin/login");
}

// Trang đăng nhập
router.get("/login", (req, res) => {
    if (req.session && req.session.isAdmin) {
        return res.redirect("/admin");
    }

    res.render("admin/login", {
        error: null
    });
});

// Xử lý đăng nhập
router.post("/login", (req, res) => {
    const { username, password } = req.body;

    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        req.session.isAdmin = true;
        req.session.adminName = "Admin";
        return res.redirect("/admin");
    }

    return res.render("admin/login", {
        error: "Sai tài khoản hoặc mật khẩu"
    });
});

// Đăng xuất
router.get("/logout", (req, res) => {
    req.session.destroy(() => {
        res.redirect("/admin/login");
    });
});

// Tất cả route bên dưới bắt buộc phải đăng nhập
router.use(requireAdmin);

// Dashboard
router.get("/", async (req, res) => {
    try {
        const totalBookings = await Booking.countDocuments();
        const pendingBookings = await Booking.countDocuments({
            status: { $in: ["Mới đặt", "Chờ xác nhận", "Đã liên hệ"] }
        });
        const confirmedBookings = await Booking.countDocuments({ status: "Đã xác nhận" });
        const cancelledBookings = await Booking.countDocuments({ status: "Đã hủy" });

        const totalTours = await Tour.countDocuments();
        const activeTours = await Tour.countDocuments({ isActive: true });
        const hiddenTours = await Tour.countDocuments({ isActive: false });
        const totalCustomers = await Customer.countDocuments();

        const recentBookings = await Booking.find().sort({ createdAt: -1 }).limit(5);
        const topBookedTours = await Booking.aggregate([
            {
                $group: {
                    _id: {
                        slug: "$tourSlug",
                        name: "$tourName"
                    },
                    count: { $sum: 1 },
                    revenue: { $sum: { $ifNull: ["$totalPrice", 0] } }
                }
            },
            { $sort: { count: -1 } },
            { $limit: 5 }
        ]);

        res.render("admin/dashboard", {
            totalBookings,
            pendingBookings,
            confirmedBookings,
            cancelledBookings,
            totalTours,
            activeTours,
            hiddenTours,
            totalCustomers,
            recentBookings,
            topBookedTours,
            bookingStatusClass
        });
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi tải Dashboard Admin");
    }
});

// Booking
router.get("/bookings", async (req, res) => {
    try {
        const keyword = String(req.query.keyword || "").trim();
        const status = String(req.query.status || "").trim();
        const page = getPageNumber(req.query.page);
        const limit = 10;

        const filter = {};

        if (keyword) {
            filter.$or = [
                { fullName: { $regex: keyword, $options: "i" } },
                { phone: { $regex: keyword, $options: "i" } },
                { email: { $regex: keyword, $options: "i" } },
                { tourName: { $regex: keyword, $options: "i" } }
            ];
        }

        const statusFilter = bookingStatusFilter(status);
        if (statusFilter) {
            filter.status = statusFilter;
        }

        const totalItems = await Booking.countDocuments(filter);
        const totalPages = Math.max(1, Math.ceil(totalItems / limit));
        const safePage = Math.min(page, totalPages);
        const bookings = await Booking.find(filter)
            .sort({ createdAt: -1 })
            .skip((safePage - 1) * limit)
            .limit(limit);

        const pageQuery = new URLSearchParams();
        if (keyword) pageQuery.set("keyword", keyword);
        if (status) pageQuery.set("status", status);

        res.render("admin/bookings", {
            bookings,
            keyword,
            status,
            bookingStatuses: BOOKING_STATUSES,
            bookingStatusClass,
            pagination: {
                page: safePage,
                limit,
                totalItems,
                totalPages,
                pageQuery: pageQuery.toString()
            }
        });
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi lấy danh sách booking");
    }
});

router.post("/bookings/:id/status", async (req, res) => {
    try {
        const nextStatus = String(req.body.status || "").trim();

        if (!BOOKING_STATUSES.includes(nextStatus)) {
            return res.status(400).send("Trạng thái booking không hợp lệ");
        }

        await Booking.findByIdAndUpdate(req.params.id, { status: nextStatus });
        res.redirect(req.get("referer") || "/admin/bookings");
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi cập nhật trạng thái booking");
    }
});

router.post("/bookings/:id/delete", async (req, res) => {
    try {
        await Booking.findByIdAndDelete(req.params.id);
        res.redirect(req.get("referer") || "/admin/bookings");
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi xóa booking");
    }
});

// Customer management
router.get("/customers", async (req, res) => {
    try {
        const keyword = String(req.query.keyword || "").trim();
        const filter = {};

        if (keyword) {
            filter.$or = [
                { fullName: { $regex: keyword, $options: "i" } },
                { email: { $regex: keyword, $options: "i" } },
                { phone: { $regex: keyword, $options: "i" } }
            ];
        }

        const customers = await Customer.find(filter)
            .select("-password")
            .sort({ createdAt: -1 });

        const customerIds = customers.map(customer => customer._id);
        const bookingCounts = await Booking.aggregate([
            { $match: { customerId: { $in: customerIds } } },
            { $group: { _id: "$customerId", count: { $sum: 1 } } }
        ]);

        const bookingCountMap = {};
        bookingCounts.forEach(item => {
            bookingCountMap[String(item._id)] = item.count;
        });

        res.render("admin/customers", {
            customers,
            bookingCountMap,
            keyword
        });
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi lấy danh sách khách hàng");
    }
});

router.get("/customers/:id", async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.id).select("-password");

        if (!customer) {
            return res.status(404).send("Không tìm thấy khách hàng");
        }

        const bookings = await Booking.find({
            $or: [
                { customerId: customer._id },
                { email: customer.email }
            ]
        }).sort({ createdAt: -1 });
        const totalBookingAmount = bookings.reduce((sum, booking) => {
            return sum + Number(booking.totalPrice || 0);
        }, 0);

        res.render("admin/customer-detail", {
            customer,
            bookings,
            totalBookings: bookings.length,
            totalBookingAmount,
            bookingStatusClass
        });
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi xem chi tiết khách hàng");
    }
});

router.post("/customers/:id/toggle-lock", async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.id);

        if (!customer) {
            return res.status(404).send("Không tìm thấy khách hàng");
        }

        customer.isLocked = !customer.isLocked;
        customer.updatedAt = new Date();
        await customer.save();

        res.redirect(req.get("referer") || "/admin/customers");
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi cập nhật trạng thái khách hàng");
    }
});

router.post("/customers/:id/delete", async (req, res) => {
    try {
        await Booking.updateMany(
            { customerId: req.params.id },
            { $unset: { customerId: "" } }
        );
        await Customer.findByIdAndDelete(req.params.id);

        res.redirect("/admin/customers");
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi xóa khách hàng");
    }
});

// Tour list
router.get("/tours", async (req, res) => {
    try {
        const keyword = req.query.keyword || "";
        const category = req.query.category || "";
        const status = req.query.status || "";

        const filter = {};

        if (keyword) {
            filter.$or = [
                { name: { $regex: keyword, $options: "i" } },
                { slug: { $regex: keyword, $options: "i" } },
                { start: { $regex: keyword, $options: "i" } },
                { duration: { $regex: keyword, $options: "i" } }
            ];
        }

        if (category) filter.category = category;
        if (status === "active") filter.isActive = true;
        if (status === "hidden") filter.isActive = false;

        const tours = await Tour.find(filter).sort({ createdAt: -1 });

        const totalTours = await Tour.countDocuments();
        const activeTours = await Tour.countDocuments({ isActive: true });
        const domesticTours = await Tour.countDocuments({ category: "domestic" });
        const foreignTours = await Tour.countDocuments({ category: "foreign" });

        res.render("admin/tours", {
            tours,
            keyword,
            category,
            status,
            totalTours,
            activeTours,
            domesticTours,
            foreignTours
        });
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi lấy danh sách tour");
    }
});

// Add tour
router.get("/tours/add", (req, res) => {
    res.render("admin/tour-form", {
        mode: "add",
        pageTitle: "Thêm Tour",
        pageSubtitle: "Tạo tour mới và lưu vào MongoDB",
        action: "/admin/tours/add",
        tour: {}
    });
});

router.post("/tours/add", upload.array("images", 10), async (req, res) => {
    try {
        const body = req.body;
        const slug = body.slug
            ? makeSlug(body.slug)
            : makeSlug(body.name);

        const images = req.files && req.files.length
            ? req.files.map(file => "/images/tours/" + file.filename)
            : [];

        const departures = [];

        if (body.departureDate1 || body.departureCode1 || body.departurePrice1) {
            departures.push({
                date: body.departureDate1,
                code: body.departureCode1,
                price: body.departurePrice1
            });
        }

        if (body.departureDate2 || body.departureCode2 || body.departurePrice2) {
            departures.push({
                date: body.departureDate2,
                code: body.departureCode2,
                price: body.departurePrice2
            });
        }

        const itinerary = [];

        if (body.day1Title || body.day1Content) {
            itinerary.push({
                day: "Ngày 1",
                title: body.day1Title,
                content: body.day1Content
            });
        }

        if (body.day2Title || body.day2Content) {
            itinerary.push({
                day: "Ngày 2",
                title: body.day2Title,
                content: body.day2Content
            });
        }

        if (body.day3Title || body.day3Content) {
            itinerary.push({
                day: "Ngày 3",
                title: body.day3Title,
                content: body.day3Content
            });
        }

        await Tour.create({
            id: slug,
            code: body.code,
            slug,
            name: body.name,
            category: body.category,
            start: body.start,
            duration: body.duration,
            vehicle: body.vehicle,
            price: body.price,
            oldPrice: body.oldPrice,
            discount: body.discount,
            rating: body.rating,
            slot: body.slot,
            badge: body.badge,
            description: body.description,
            highlights: textToArray(body.highlights),
            departures,
            itinerary,
            images,
            isActive: body.isActive === "on"
        });

        res.redirect("/admin/tours");
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi thêm tour");
    }
});

// =========================
// SỬA TOUR
// =========================

router.get("/tours/edit/:id", async (req, res) => {
    try {
        const tour = await Tour.findById(req.params.id);

        if (!tour) {
            return res.status(404).send("Không tìm thấy tour");
        }

        res.render("admin/tour-form", {
            mode: "edit",
            pageTitle: "Sửa Tour",
            pageSubtitle: "Cập nhật thông tin tour",
            action: "/admin/tours/edit/" + tour._id,
            tour
        });

    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi mở form sửa");
    }
});


router.post("/tours/edit/:id", upload.array("images",10), async (req,res)=>{

    try{

        const body=req.body;

        const tour=await Tour.findById(req.params.id);

        if(!tour){
            return res.status(404).send("Không tìm thấy tour");
        }

        const slug=body.slug
            ? makeSlug(body.slug)
            : makeSlug(body.name);

        let images=[];

        if(req.files && req.files.length){

            images=req.files.map(file=>"/images/tours/"+file.filename);

        }else{

            if(Array.isArray(body.remainingImages)){
                images=body.remainingImages;
            }else if(body.remainingImages){
                images=[body.remainingImages];
            }else{
                images=tour.images;
            }

        }

        const departures=[];

        if(body.departureDate1 || body.departureCode1 || body.departurePrice1){

            departures.push({
                date:body.departureDate1,
                code:body.departureCode1,
                price:body.departurePrice1
            });

        }

        if(body.departureDate2 || body.departureCode2 || body.departurePrice2){

            departures.push({
                date:body.departureDate2,
                code:body.departureCode2,
                price:body.departurePrice2
            });

        }

        const itinerary=[];

        if(body.day1Title || body.day1Content){

            itinerary.push({
                day:"Ngày 1",
                title:body.day1Title,
                content:body.day1Content
            });

        }

        if(body.day2Title || body.day2Content){

            itinerary.push({
                day:"Ngày 2",
                title:body.day2Title,
                content:body.day2Content
            });

        }

        if(body.day3Title || body.day3Content){

            itinerary.push({
                day:"Ngày 3",
                title:body.day3Title,
                content:body.day3Content
            });

        }

        await Tour.findByIdAndUpdate(req.params.id,{

            id:slug,
            code:body.code,
            slug,
            name:body.name,
            category:body.category,
            start:body.start,
            duration:body.duration,
            vehicle:body.vehicle,
            price:body.price,
            oldPrice:body.oldPrice,
            discount:body.discount,
            rating:body.rating,
            slot:body.slot,
            badge:body.badge,
            description:body.description,
            highlights:textToArray(body.highlights),
            departures,
            itinerary,
            images,
            isActive:body.isActive==="on"

        });

        res.redirect("/admin/tours");

    }catch(err){

        console.log(err);

        res.status(500).send("Lỗi khi sửa tour");

    }

});
// Toggle tour
router.post("/tours/:id/toggle", async (req, res) => {
    try {
        const tour = await Tour.findById(req.params.id);

        if (!tour) {
            return res.status(404).send("Không tìm thấy tour");
        }

        tour.isActive = !tour.isActive;
        await tour.save();

        res.redirect("/admin/tours");
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi đổi trạng thái tour");
    }
});

// Delete tour
router.post("/tours/:id/delete", async (req, res) => {
    try {
        await Tour.findByIdAndDelete(req.params.id);
        res.redirect("/admin/tours");
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi xóa tour");
    }
});

// News management
router.get("/news", async (req, res) => {
    try {
        const keyword = String(req.query.keyword || "").trim();
        const status = String(req.query.status || "");
        const filter = {};

        if (keyword) {
            filter.$or = [
                { title: { $regex: keyword, $options: "i" } },
                { summary: { $regex: keyword, $options: "i" } }
            ];
        }

        if (status === "active") filter.isActive = true;
        if (status === "hidden") filter.isActive = false;

        const newsList = await News.find(filter).sort({ createdAt: -1 });
        const totalNews = await News.countDocuments();
        const activeNews = await News.countDocuments({ isActive: true });
        const hiddenNews = await News.countDocuments({ isActive: false });

        res.render("admin/news", {
            newsList,
            keyword,
            status,
            totalNews,
            activeNews,
            hiddenNews
        });
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi lấy danh sách tin tức");
    }
});

router.get("/news/add", (req, res) => {
    res.render("admin/news-form", {
        mode: "add",
        pageTitle: "Thêm tin tức",
        pageSubtitle: "Tạo bài viết mới cho trang khách hàng",
        action: "/admin/news/add",
        news: {}
    });
});

router.post("/news/add", newsUpload.single("image"), async (req, res) => {
    try {
        const body = req.body;
        let slug = body.slug ? makeSlug(body.slug) : makeSlug(body.title);

        if (await News.findOne({ slug })) {
            slug = slug + "-" + Date.now();
        }

        await News.create({
            title: body.title,
            slug,
            summary: body.summary,
            content: body.content,
            author: body.author || "VietBlueTour",
            image: req.file ? "/images/news/" + req.file.filename : "/images/news/news1.jpg",
            isActive: body.isActive === "on"
        });

        res.redirect("/admin/news");
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi thêm tin tức");
    }
});

router.get("/news/edit/:id", async (req, res) => {
    try {
        const news = await News.findById(req.params.id);

        if (!news) {
            return res.status(404).send("Không tìm thấy tin tức");
        }

        res.render("admin/news-form", {
            mode: "edit",
            pageTitle: "Sửa tin tức",
            pageSubtitle: "Cập nhật nội dung bài viết",
            action: "/admin/news/edit/" + news._id,
            news
        });
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi mở form sửa tin tức");
    }
});

router.post("/news/edit/:id", newsUpload.single("image"), async (req, res) => {
    try {
        const news = await News.findById(req.params.id);

        if (!news) {
            return res.status(404).send("Không tìm thấy tin tức");
        }

        const body = req.body;
        const slug = body.slug ? makeSlug(body.slug) : makeSlug(body.title);

        await News.findByIdAndUpdate(req.params.id, {
            title: body.title,
            slug,
            summary: body.summary,
            content: body.content,
            author: body.author || "VietBlueTour",
            image: req.file ? "/images/news/" + req.file.filename : (body.currentImage || news.image),
            isActive: body.isActive === "on",
            updatedAt: new Date()
        });

        res.redirect("/admin/news");
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi sửa tin tức");
    }
});

router.post("/news/:id/toggle", async (req, res) => {
    try {
        const news = await News.findById(req.params.id);

        if (!news) {
            return res.status(404).send("Không tìm thấy tin tức");
        }

        news.isActive = !news.isActive;
        news.updatedAt = new Date();
        await news.save();

        res.redirect("/admin/news");
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi đổi trạng thái tin tức");
    }
});

router.post("/news/:id/delete", async (req, res) => {
    try {
        await News.findByIdAndDelete(req.params.id);
        res.redirect("/admin/news");
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi xóa tin tức");
    }
});

// Banner management
router.get("/banners", async (req, res) => {
    try {
        const banners = await Banner.find().sort({ order: 1, createdAt: -1 });
        const totalBanners = await Banner.countDocuments();
        const activeBanners = await Banner.countDocuments({ isActive: true });
        const hiddenBanners = await Banner.countDocuments({ isActive: false });

        res.render("admin/banners", {
            banners,
            totalBanners,
            activeBanners,
            hiddenBanners
        });
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi lấy danh sách banner");
    }
});

router.get("/banners/add", (req, res) => {
    res.render("admin/banner-form", {
        mode: "add",
        pageTitle: "Thêm banner",
        pageSubtitle: "Tạo banner hiển thị trên trang chủ",
        action: "/admin/banners/add",
        banner: {}
    });
});

router.post("/banners/add", bannerUpload.single("image"), async (req, res) => {
    try {
        const body = req.body;

        await Banner.create({
            title: body.title,
            subtitle: body.subtitle,
            link: body.link || "/tour",
            buttonText: body.buttonText || "Khám phá ngay",
            order: Number(body.order || 0),
            image: req.file ? "/images/banner/" + req.file.filename : "/images/banner/contact-banner.jpg",
            isActive: body.isActive === "on"
        });

        res.redirect("/admin/banners");
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi thêm banner");
    }
});

router.get("/banners/edit/:id", async (req, res) => {
    try {
        const banner = await Banner.findById(req.params.id);

        if (!banner) {
            return res.status(404).send("Không tìm thấy banner");
        }

        res.render("admin/banner-form", {
            mode: "edit",
            pageTitle: "Sửa banner",
            pageSubtitle: "Cập nhật banner trang chủ",
            action: "/admin/banners/edit/" + banner._id,
            banner
        });
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi mở form sửa banner");
    }
});

router.post("/banners/edit/:id", bannerUpload.single("image"), async (req, res) => {
    try {
        const banner = await Banner.findById(req.params.id);

        if (!banner) {
            return res.status(404).send("Không tìm thấy banner");
        }

        const body = req.body;

        await Banner.findByIdAndUpdate(req.params.id, {
            title: body.title,
            subtitle: body.subtitle,
            link: body.link || "/tour",
            buttonText: body.buttonText || "Khám phá ngay",
            order: Number(body.order || 0),
            image: req.file ? "/images/banner/" + req.file.filename : (body.currentImage || banner.image),
            isActive: body.isActive === "on",
            updatedAt: new Date()
        });

        res.redirect("/admin/banners");
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi sửa banner");
    }
});

router.post("/banners/:id/toggle", async (req, res) => {
    try {
        const banner = await Banner.findById(req.params.id);

        if (!banner) {
            return res.status(404).send("Không tìm thấy banner");
        }

        banner.isActive = !banner.isActive;
        banner.updatedAt = new Date();
        await banner.save();

        res.redirect("/admin/banners");
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi đổi trạng thái banner");
    }
});

router.post("/banners/:id/delete", async (req, res) => {
    try {
        await Banner.findByIdAndDelete(req.params.id);
        res.redirect("/admin/banners");
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi xóa banner");
    }
});

// Visa management
router.get("/visas", async (req, res) => {
    try {
        const keyword = String(req.query.keyword || "").trim();
        const status = String(req.query.status || "");
        const filter = {};

        if (keyword) {
            filter.$or = [
                { name: { $regex: keyword, $options: "i" } },
                { country: { $regex: keyword, $options: "i" } },
                { description: { $regex: keyword, $options: "i" } }
            ];
        }

        if (status === "active") filter.isActive = true;
        if (status === "hidden") filter.isActive = false;

        const visas = await Visa.find(filter).sort({ createdAt: -1 });
        const totalVisas = await Visa.countDocuments();
        const activeVisas = await Visa.countDocuments({ isActive: true });
        const hiddenVisas = await Visa.countDocuments({ isActive: false });

        res.render("admin/visas", {
            visas,
            keyword,
            status,
            totalVisas,
            activeVisas,
            hiddenVisas
        });
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi lấy danh sách Visa");
    }
});

router.get("/visas/add", (req, res) => {
    res.render("admin/visa-form", {
        mode: "add",
        pageTitle: "Thêm Visa",
        pageSubtitle: "Tạo dịch vụ Visa hiển thị trên website",
        action: "/admin/visas/add",
        visa: {}
    });
});

router.post("/visas/add", visaUpload.single("image"), async (req, res) => {
    try {
        const body = req.body;
        let slug = body.slug ? makeSlug(body.slug) : makeSlug(body.name);

        if (await Visa.findOne({ slug })) {
            slug = slug + "-" + Date.now();
        }

        await Visa.create({
            name: body.name,
            slug,
            country: body.country,
            price: body.price,
            processingTime: body.processingTime,
            validity: body.validity,
            documents: textToArray(body.documents),
            description: body.description,
            image: req.file ? "/images/visa/" + req.file.filename : "/images/news/news3.jpg",
            isActive: body.isActive === "on"
        });

        res.redirect("/admin/visas");
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi thêm Visa");
    }
});

router.get("/visas/edit/:id", async (req, res) => {
    try {
        const visa = await Visa.findById(req.params.id);

        if (!visa) {
            return res.status(404).send("Không tìm thấy Visa");
        }

        res.render("admin/visa-form", {
            mode: "edit",
            pageTitle: "Sửa Visa",
            pageSubtitle: "Cập nhật dịch vụ Visa",
            action: "/admin/visas/edit/" + visa._id,
            visa
        });
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi mở form sửa Visa");
    }
});

router.post("/visas/edit/:id", visaUpload.single("image"), async (req, res) => {
    try {
        const visa = await Visa.findById(req.params.id);

        if (!visa) {
            return res.status(404).send("Không tìm thấy Visa");
        }

        const body = req.body;
        const slug = body.slug ? makeSlug(body.slug) : makeSlug(body.name);

        await Visa.findByIdAndUpdate(req.params.id, {
            name: body.name,
            slug,
            country: body.country,
            price: body.price,
            processingTime: body.processingTime,
            validity: body.validity,
            documents: textToArray(body.documents),
            description: body.description,
            image: req.file ? "/images/visa/" + req.file.filename : (body.currentImage || visa.image),
            isActive: body.isActive === "on",
            updatedAt: new Date()
        });

        res.redirect("/admin/visas");
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi sửa Visa");
    }
});

router.post("/visas/:id/toggle", async (req, res) => {
    try {
        const visa = await Visa.findById(req.params.id);

        if (!visa) {
            return res.status(404).send("Không tìm thấy Visa");
        }

        visa.isActive = !visa.isActive;
        visa.updatedAt = new Date();
        await visa.save();

        res.redirect("/admin/visas");
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi đổi trạng thái Visa");
    }
});

router.post("/visas/:id/delete", async (req, res) => {
    try {
        await Visa.findByIdAndDelete(req.params.id);
        res.redirect("/admin/visas");
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi xóa Visa");
    }
});

// Team Building management
router.get("/teambuildings", async (req, res) => {
    try {
        const keyword = String(req.query.keyword || "").trim();
        const status = String(req.query.status || "");
        const filter = {};

        if (keyword) {
            filter.$or = [
                { name: { $regex: keyword, $options: "i" } },
                { location: { $regex: keyword, $options: "i" } },
                { description: { $regex: keyword, $options: "i" } }
            ];
        }

        if (status === "active") filter.isActive = true;
        if (status === "hidden") filter.isActive = false;

        const programs = await TeamBuilding.find(filter).sort({ createdAt: -1 });
        const totalPrograms = await TeamBuilding.countDocuments();
        const activePrograms = await TeamBuilding.countDocuments({ isActive: true });
        const hiddenPrograms = await TeamBuilding.countDocuments({ isActive: false });

        res.render("admin/teambuildings", {
            programs,
            keyword,
            status,
            totalPrograms,
            activePrograms,
            hiddenPrograms
        });
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi lấy danh sách Team Building");
    }
});

router.get("/teambuildings/add", (req, res) => {
    res.render("admin/teambuilding-form", {
        mode: "add",
        pageTitle: "Thêm Team Building",
        pageSubtitle: "Tạo chương trình Team Building mới",
        action: "/admin/teambuildings/add",
        program: {}
    });
});

router.post("/teambuildings/add", teamBuildingUpload.single("image"), async (req, res) => {
    try {
        const body = req.body;
        let slug = body.slug ? makeSlug(body.slug) : makeSlug(body.name);

        if (await TeamBuilding.findOne({ slug })) {
            slug = slug + "-" + Date.now();
        }

        await TeamBuilding.create({
            name: body.name,
            slug,
            location: body.location,
            price: body.price,
            people: body.people,
            duration: body.duration,
            album: textToArray(body.album),
            description: body.description,
            image: req.file ? "/images/teambuilding/" + req.file.filename : "/images/banner/contact-banner.jpg",
            isActive: body.isActive === "on"
        });

        res.redirect("/admin/teambuildings");
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi thêm Team Building");
    }
});

router.get("/teambuildings/edit/:id", async (req, res) => {
    try {
        const program = await TeamBuilding.findById(req.params.id);

        if (!program) {
            return res.status(404).send("Không tìm thấy chương trình Team Building");
        }

        res.render("admin/teambuilding-form", {
            mode: "edit",
            pageTitle: "Sửa Team Building",
            pageSubtitle: "Cập nhật chương trình Team Building",
            action: "/admin/teambuildings/edit/" + program._id,
            program
        });
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi mở form sửa Team Building");
    }
});

router.post("/teambuildings/edit/:id", teamBuildingUpload.single("image"), async (req, res) => {
    try {
        const program = await TeamBuilding.findById(req.params.id);

        if (!program) {
            return res.status(404).send("Không tìm thấy chương trình Team Building");
        }

        const body = req.body;
        const slug = body.slug ? makeSlug(body.slug) : makeSlug(body.name);

        await TeamBuilding.findByIdAndUpdate(req.params.id, {
            name: body.name,
            slug,
            location: body.location,
            price: body.price,
            people: body.people,
            duration: body.duration,
            album: textToArray(body.album),
            description: body.description,
            image: req.file ? "/images/teambuilding/" + req.file.filename : (body.currentImage || program.image),
            isActive: body.isActive === "on",
            updatedAt: new Date()
        });

        res.redirect("/admin/teambuildings");
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi sửa Team Building");
    }
});

router.post("/teambuildings/:id/toggle", async (req, res) => {
    try {
        const program = await TeamBuilding.findById(req.params.id);

        if (!program) {
            return res.status(404).send("Không tìm thấy chương trình Team Building");
        }

        program.isActive = !program.isActive;
        program.updatedAt = new Date();
        await program.save();

        res.redirect("/admin/teambuildings");
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi đổi trạng thái Team Building");
    }
});

router.post("/teambuildings/:id/delete", async (req, res) => {
    try {
        await TeamBuilding.findByIdAndDelete(req.params.id);
        res.redirect("/admin/teambuildings");
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi xóa Team Building");
    }
});

// Consultation management
router.get("/consultations", async (req, res) => {
    try {
        const keyword = String(req.query.keyword || "").trim();
        const status = String(req.query.status || "");
        const serviceType = String(req.query.serviceType || "");
        const filter = {};

        if (keyword) {
            filter.$or = [
                { fullName: { $regex: keyword, $options: "i" } },
                { phone: { $regex: keyword, $options: "i" } },
                { email: { $regex: keyword, $options: "i" } },
                { company: { $regex: keyword, $options: "i" } },
                { serviceName: { $regex: keyword, $options: "i" } },
                { message: { $regex: keyword, $options: "i" } }
            ];
        }

        if (status) filter.status = status;
        if (serviceType) filter.serviceType = serviceType;

        const consultations = await Consultation.find(filter).sort({ createdAt: -1 });
        const totalConsultations = await Consultation.countDocuments();
        const newConsultations = await Consultation.countDocuments({ status: "Mới gửi" });
        const doneConsultations = await Consultation.countDocuments({ status: "Hoàn thành" });

        res.render("admin/consultations", {
            consultations,
            keyword,
            status,
            serviceType,
            statuses: CONSULTATION_STATUSES,
            totalConsultations,
            newConsultations,
            doneConsultations
        });
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi lấy danh sách yêu cầu tư vấn");
    }
});

router.post("/consultations/:id/status", async (req, res) => {
    try {
        const nextStatus = String(req.body.status || "").trim();

        if (!CONSULTATION_STATUSES.includes(nextStatus)) {
            return res.status(400).send("Trạng thái tư vấn không hợp lệ");
        }

        await Consultation.findByIdAndUpdate(req.params.id, {
            status: nextStatus,
            updatedAt: new Date()
        });

        res.redirect(req.get("referer") || "/admin/consultations");
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi khi cập nhật trạng thái tư vấn");
    }
});

module.exports = router;
