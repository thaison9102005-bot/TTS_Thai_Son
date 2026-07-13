document.addEventListener("DOMContentLoaded", function () {
    const imageData = document.getElementById("tourImageData");

    const tourImages = imageData
        ? JSON.parse(imageData.dataset.images).map(src => ({
            src: src,
            alt: imageData.dataset.name || "Ảnh tour"
        }))
        : [];

    const mainTourImage = document.getElementById("mainTourImage");
    const tourThumbList = document.getElementById("tourThumbList");

    let currentImageIndex = 0;
    let autoSlideTimer = null;

    function showTourImage(index) {
        if (!mainTourImage || !tourThumbList || tourImages.length === 0) return;

        currentImageIndex = index;
        mainTourImage.classList.add("is-changing");

        setTimeout(function () {
            mainTourImage.src = tourImages[index].src;
            mainTourImage.alt = tourImages[index].alt;

            document.querySelectorAll("#tourThumbList img").forEach(function (img, imgIndex) {
                img.classList.toggle("active", imgIndex === index);
            });

            mainTourImage.classList.remove("is-changing");
        }, 180);
    }

    function renderTourThumbs() {
        if (!tourThumbList || tourImages.length === 0) return;

        tourThumbList.innerHTML = "";

        tourImages.forEach(function (image, index) {
            const img = document.createElement("img");
            img.src = image.src;
            img.alt = image.alt;

            if (index === 0) {
                img.classList.add("active");
            }

            img.addEventListener("click", function () {
                showTourImage(index);
                restartAutoSlide();
            });

            tourThumbList.appendChild(img);
        });
    }

    function startAutoSlide() {
        if (tourImages.length <= 1) return;

        autoSlideTimer = setInterval(function () {
            const nextIndex = (currentImageIndex + 1) % tourImages.length;
            showTourImage(nextIndex);
        }, 3000);
    }

    function restartAutoSlide() {
        clearInterval(autoSlideTimer);
        startAutoSlide();
    }

    renderTourThumbs();
    showTourImage(0);
    startAutoSlide();

    const departureRows = document.querySelectorAll(".departure-row");
    const selectedCode = document.getElementById("selectedCode");
    const selectedPrice = document.getElementById("selectedPrice");
    const selectedDate = document.getElementById("selectedDate");
    const bookNowBtn = document.getElementById("bookNowBtn");

    function selectDeparture(row) {
        departureRows.forEach(function (item) {
            item.classList.remove("active");

            const btn = item.querySelector(".choose-date-btn");
            if (btn) btn.innerText = "Chọn";
        });

        row.classList.add("active");

        const chooseBtn = row.querySelector(".choose-date-btn");
        if (chooseBtn) chooseBtn.innerText = "Đã chọn";

        if (selectedDate) selectedDate.innerText = row.dataset.date;
        if (selectedCode) selectedCode.innerText = row.dataset.code;

        if (selectedPrice) {
            selectedPrice.innerText = row.dataset.price.replace(" VNĐ", "đ");
        }
    }

    departureRows.forEach(function (row, index) {
        const btn = row.querySelector(".choose-date-btn");

        if (btn) {
            btn.addEventListener("click", function () {
                selectDeparture(row);
            });
        }

        if (index === 0) {
            selectDeparture(row);
        }
    });

    if (bookNowBtn) {
        bookNowBtn.addEventListener("click", function () {
            alert(
                "Bạn đã chọn tour ngày " +
                (selectedDate ? selectedDate.innerText : "") +
                ". VietBlueTour sẽ liên hệ tư vấn đặt tour cho bạn."
            );
        });
    }
});