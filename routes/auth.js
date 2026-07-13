const express = require("express");
const bcrypt = require("bcrypt");
const fs = require("fs");
const multer = require("multer");
const path = require("path");

const Booking = require("../models/booking");
const Customer = require("../models/customer");
const Tour = require("../models/tour");
const { requireCustomer } = require("../middleware/customerAuth");

const router = express.Router();

const avatarDir = path.join(__dirname, "../public/images/avatars");

if (!fs.existsSync(avatarDir)) {
    fs.mkdirSync(avatarDir, { recursive: true });
}

const avatarStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, avatarDir);
    },
    filename: function (req, file, cb) {
        const ext = path.extname(file.originalname || "").toLowerCase();
        cb(null, Date.now() + "-" + Math.round(Math.random() * 1e9) + ext);
    }
});

const avatarUpload = multer({
    storage: avatarStorage,
    limits: {
        fileSize: 2 * 1024 * 1024
    },
    fileFilter: function (req, file, cb) {
        if (!file.mimetype || !file.mimetype.startsWith("image/")) {
            return cb(new Error("Vui lòng chọn file ảnh hợp lệ"));
        }

        return cb(null, true);
    }
});

function uploadAvatar(req, res, next) {
    avatarUpload.single("avatar")(req, res, function (err) {
        if (!err) {
            return next();
        }

        return res.render("client/profile", {
            customer: req.customer,
            error: err.message || "Không thể tải ảnh đại diện",
            success: null
        });
    });
}

function isValidPhone(phone) {
    if (!phone) return true;
    return /^[0-9+\-\s]{9,15}$/.test(phone);
}

router.get("/login", (req, res) => {
    if (req.session && req.session.customerId) {
        return res.redirect("/");
    }

    res.render("client/login", {
        error: null,
        email: ""
    });
});

router.post("/login", async (req, res) => {
    try {
        const email = String(req.body.email || "").trim().toLowerCase();
        const password = String(req.body.password || "");

        const customer = await Customer.findOne({ email });

        if (!customer) {
            return res.render("client/login", {
                error: "Email hoặc mật khẩu không đúng",
                email
            });
        }

        if (customer.isLocked) {
            return res.render("client/login", {
                error: "Tài khoản của bạn đang bị khóa",
                email
            });
        }

        const isMatch = await bcrypt.compare(password, customer.password);

        if (!isMatch) {
            return res.render("client/login", {
                error: "Email hoặc mật khẩu không đúng",
                email
            });
        }

        req.session.customerId = customer._id.toString();
        req.session.customerName = customer.fullName;

        return res.redirect("/");
    } catch (err) {
        console.log(err);
        return res.render("client/login", {
            error: "Có lỗi xảy ra, vui lòng thử lại",
            email: req.body.email || ""
        });
    }
});

router.get("/register", (req, res) => {
    if (req.session && req.session.customerId) {
        return res.redirect("/");
    }

    res.render("client/register", {
        error: null,
        values: {}
    });
});

router.post("/register", async (req, res) => {
    try {
        const values = {
            fullName: String(req.body.fullName || "").trim(),
            phone: String(req.body.phone || "").trim(),
            email: String(req.body.email || "").trim().toLowerCase(),
            address: String(req.body.address || "").trim()
        };
        const password = String(req.body.password || "");
        const confirmPassword = String(req.body.confirmPassword || "");

        if (!values.fullName || !values.email || !password) {
            return res.render("client/register", {
                error: "Vui lòng nhập đầy đủ họ tên, email và mật khẩu",
                values
            });
        }

        if (password.length < 6) {
            return res.render("client/register", {
                error: "Mật khẩu phải có ít nhất 6 ký tự",
                values
            });
        }

        if (password !== confirmPassword) {
            return res.render("client/register", {
                error: "Mật khẩu nhập lại không khớp",
                values
            });
        }

        const existedCustomer = await Customer.findOne({ email: values.email });

        if (existedCustomer) {
            return res.render("client/register", {
                error: "Email này đã được đăng ký",
                values
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const customer = await Customer.create({
            ...values,
            password: hashedPassword
        });

        req.session.customerId = customer._id.toString();
        req.session.customerName = customer.fullName;

        return res.redirect("/");
    } catch (err) {
        console.log(err);
        return res.render("client/register", {
            error: "Có lỗi xảy ra, vui lòng thử lại",
            values: req.body
        });
    }
});

router.get("/logout", (req, res) => {
    if (!req.session) {
        return res.redirect("/");
    }

    delete req.session.customerId;
    delete req.session.customerName;
    return res.redirect("/");
});

router.get("/profile", requireCustomer, (req, res) => {
    res.render("client/profile", {
        customer: req.customer,
        error: null,
        success: null
    });
});

router.post("/profile", requireCustomer, uploadAvatar, async (req, res) => {
    try {
        const fullName = String(req.body.fullName || "").trim();
        const phone = String(req.body.phone || "").trim();

        if (fullName.length < 2) {
            return res.render("client/profile", {
                customer: req.customer,
                error: "Họ tên phải có ít nhất 2 ký tự",
                success: null
            });
        }

        if (!isValidPhone(phone)) {
            return res.render("client/profile", {
                customer: req.customer,
                error: "Số điện thoại chưa hợp lệ",
                success: null
            });
        }

        const updateData = {
            fullName,
            phone,
            updatedAt: new Date()
        };

        if (req.file) {
            updateData.avatar = "/images/avatars/" + req.file.filename;
        }

        const customer = await Customer.findByIdAndUpdate(
            req.customer._id,
            updateData,
            { returnDocument: "after" }
        ).select("-password");

        req.customer = customer;
        req.session.customerName = customer.fullName;
        res.locals.currentCustomer = customer;

        return res.render("client/profile", {
            customer,
            error: null,
            success: "Cập nhật hồ sơ thành công"
        });
    } catch (err) {
        console.log(err);
        return res.render("client/profile", {
            customer: req.customer,
            error: "Có lỗi xảy ra khi cập nhật hồ sơ",
            success: null
        });
    }
});

router.get("/my-bookings", requireCustomer, async (req, res) => {
    try {
        const keyword = String(req.query.keyword || "").trim();
        const sort = req.query.sort === "oldest" ? "oldest" : "newest";
        const filter = {
            customerId: req.customer._id
        };

        if (keyword) {
            filter.tourName = { $regex: keyword, $options: "i" };
        }

        const bookings = await Booking.find(filter).sort({
            createdAt: sort === "oldest" ? 1 : -1
        });

        const slugs = [...new Set(bookings.map(item => item.tourSlug).filter(Boolean))];
        const tours = await Tour.find({ slug: { $in: slugs } });
        const tourMap = new Map(tours.map(tour => [tour.slug, tour]));

        const bookingItems = bookings.map(booking => ({
            booking,
            tour: tourMap.get(booking.tourSlug)
        }));

        res.render("client/my-bookings", {
            bookingItems,
            keyword,
            sort
        });
    } catch (err) {
        console.log(err);
        res.status(500).send("Không thể tải danh sách booking");
    }
});

module.exports = router;
