const slides = document.querySelectorAll(".hero-slide");
const dots = document.querySelectorAll(".dot");

let currentSlide = 0;

function showSlide(index) {
    if (!slides.length || !dots.length) return;

    slides[currentSlide].classList.remove("active");
    dots[currentSlide].classList.remove("active");

    currentSlide = index;

    slides[currentSlide].classList.add("active");
    dots[currentSlide].classList.add("active");
}

setInterval(() => {
    if (!slides.length || !dots.length) return;

    let nextSlide = currentSlide + 1;

    if (nextSlide >= slides.length) {
        nextSlide = 0;
    }

    showSlide(nextSlide);
}, 4000);

dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
        showSlide(index);
    });
});


/* LOADING */
window.addEventListener("load", () => {
    const loading = document.getElementById("loading");

    if (loading) {
        setTimeout(() => {
            loading.classList.add("hide");
        }, 1000);
    }
});


/* BACK TO TOP */
const topBtn = document.querySelector(".top");

if (topBtn) {
    window.addEventListener("scroll", () => {
        if (window.scrollY > 300) {
            topBtn.classList.add("show");
        } else {
            topBtn.classList.remove("show");
        }
    });

    topBtn.addEventListener("click", function(e) {
        e.preventDefault();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });
}


/* TÌM KIẾM TRANG CHỦ */
const homeSearchBtn = document.getElementById("homeSearchBtn");

if (homeSearchBtn) {
    homeSearchBtn.addEventListener("click", function () {
        const start = document.getElementById("homeStart").value;
        const keyword = document.getElementById("homeKeyword").value.trim();

        const params = new URLSearchParams();

        if (start !== "all") {
            params.set("start", start);
        }

        if (keyword !== "") {
            params.set("keyword", keyword);
        }

        const queryString = params.toString();

        if (queryString) {
            window.location.href = "/tour?" + queryString;
        } else {
            window.location.href = "/tour";
        }
    });
}


/* POPUP ĐẶT TOUR */
const bookingBtns = document.querySelectorAll(".book");
const bookingModal = document.getElementById("bookingModal");
const closeBooking = document.querySelector(".close-booking");
const bookingForm = document.querySelector(".booking-box form");

if (bookingBtns.length && bookingModal && closeBooking) {
    bookingBtns.forEach(btn => {
        btn.addEventListener("click", function(e) {
            e.preventDefault();
            bookingModal.classList.add("show");
        });
    });

    closeBooking.addEventListener("click", () => {
        bookingModal.classList.remove("show");
    });

    bookingModal.addEventListener("click", function(e) {
        if (e.target === bookingModal) {
            bookingModal.classList.remove("show");
        }
    });
}

if (bookingForm && bookingModal) {
    bookingForm.addEventListener("submit", function(e) {
        e.preventDefault();

        alert("🎉 Cảm ơn bạn đã gửi yêu cầu! VietBlueTour sẽ liên hệ với bạn sớm nhất.");

        bookingModal.classList.remove("show");
        bookingForm.reset();
    });
}


/* FORM LIÊN HỆ */
const contactForm = document.getElementById("contactForm");

if (contactForm) {
    contactForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const message = document.getElementById("message").value.trim();

        if (name === "" || email === "" || phone === "" || message === "") {
            alert("Vui lòng nhập đầy đủ thông tin.");
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            alert("Email không đúng định dạng.");
            return;
        }

        const phoneRegex = /^[0-9]{10}$/;

        if (!phoneRegex.test(phone)) {
            alert("Số điện thoại phải gồm đúng 10 số.");
            return;
        }

        alert("🎉 Gửi liên hệ thành công! Chúng tôi sẽ phản hồi trong thời gian sớm nhất.");

        contactForm.reset();
    });
}
/* ACCOUNT DROPDOWN */
const accountToggle = document.querySelector(".account-toggle");
const accountDropdown = document.querySelector(".account-dropdown");

if (accountToggle && accountDropdown) {
    accountToggle.addEventListener("click", function (e) {
        e.stopPropagation();
        accountDropdown.classList.toggle("show");
    });

    document.addEventListener("click", function (e) {
        if (!accountDropdown.contains(e.target) && !accountToggle.contains(e.target)) {
            accountDropdown.classList.remove("show");
        }
    });

    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
            accountDropdown.classList.remove("show");
        }
    });
}