const tours = [
    {
        slug: "da-nang-hoi-an",
        name: "Đà Nẵng - Hội An",
        code: "VBT-DNHA-03",
        category: "domestic",
        duration: "3 ngày 2 đêm",
        start: "Đà Nẵng",
        vehicle: "Máy bay / Ô tô",
        price: "5.990.000 VNĐ",
        oldPrice: "6.990.000 VNĐ",
        rating: "152 đánh giá",
        slot: "Còn 15 chỗ",
        images: [
            "/images/tour-detail/danang1.jpg",
            "/images/tour-detail/danang2.jpg",
            "/images/tour-detail/danang3.jpg",
            "/images/tour-detail/danang4.jpg"
        ],
        description: "Tour Đà Nẵng - Hội An là hành trình phù hợp cho khách hàng muốn khám phá vẻ đẹp miền Trung, kết hợp giữa biển xanh, phố cổ, ẩm thực địa phương và các điểm tham quan nổi tiếng.",
        highlights: [
            "Tham quan Bà Nà Hills, Cầu Vàng và khu làng Pháp.",
            "Khám phá phố cổ Hội An về đêm.",
            "Tắm biển Mỹ Khê, tham quan bán đảo Sơn Trà.",
            "Dịch vụ tư vấn và hỗ trợ nhanh từ VietBlueTour."
        ],
        departures: [
            { date: "11/07/2026", code: "VBT-DNHA-027-110726", price: "5.990.000 VNĐ" },
            { date: "18/07/2026", code: "VBT-DNHA-028-180726", price: "6.290.000 VNĐ" },
            { date: "25/07/2026", code: "VBT-DNHA-029-250726", price: "6.490.000 VNĐ" }
        ],
        itinerary: [
            {
                day: "Ngày 1",
                title: "Đà Nẵng - Sơn Trà - Biển Mỹ Khê",
                content: "Xe và hướng dẫn viên đón đoàn tại sân bay hoặc điểm hẹn. Đoàn tham quan bán đảo Sơn Trà, chùa Linh Ứng, tắm biển Mỹ Khê."
            },
            {
                day: "Ngày 2",
                title: "Bà Nà Hills - Cầu Vàng - Hội An",
                content: "Đoàn tham quan Bà Nà Hills, Cầu Vàng, khu làng Pháp. Buổi chiều di chuyển về Hội An, tham quan phố cổ."
            },
            {
                day: "Ngày 3",
                title: "Mua sắm đặc sản - Tiễn khách",
                content: "Đoàn ăn sáng tại khách sạn, tự do mua sắm đặc sản miền Trung. Xe đưa đoàn ra sân bay hoặc điểm hẹn."
            }
        ]
    },

    {
        slug: "ha-long-ninh-binh",
        name: "Hạ Long - Ninh Bình",
        code: "VBT-HLNB-03",
        category: "domestic",
        duration: "3 ngày 2 đêm",
        start: "Hà Nội",
        vehicle: "Ô tô",
        price: "5.590.000 VNĐ",
        oldPrice: "6.990.000 VNĐ",
        rating: "126 đánh giá",
        slot: "Còn 12 chỗ",
        images: [
            "/images/tour-trong-nuoc/halong.jpg",
            "/images/tour-trong-nuoc/ninhbinh.jpg",
            "/images/tour-trong-nuoc/halong.jpg",
            "/images/tour-trong-nuoc/ninhbinh.jpg"
        ],
        description: "Hành trình Hạ Long - Ninh Bình đưa du khách khám phá vịnh biển nổi tiếng, danh thắng Tràng An, chùa Bái Đính và vẻ đẹp thiên nhiên miền Bắc.",
        highlights: [
            "Khám phá Vịnh Hạ Long.",
            "Tham quan Tràng An, Bái Đính.",
            "Ẩm thực đặc sản miền Bắc.",
            "Lịch trình phù hợp cho gia đình và nhóm bạn."
        ],
        departures: [
            { date: "12/07/2026", code: "VBT-HLNB-012-120726", price: "5.590.000 VNĐ" },
            { date: "19/07/2026", code: "VBT-HLNB-013-190726", price: "5.890.000 VNĐ" }
        ],
        itinerary: [
            { day: "Ngày 1", title: "Hà Nội - Hạ Long", content: "Đón đoàn, di chuyển đi Hạ Long, tham quan và nghỉ đêm tại khách sạn." },
            { day: "Ngày 2", title: "Hạ Long - Ninh Bình", content: "Tham quan vịnh, sau đó di chuyển về Ninh Bình." },
            { day: "Ngày 3", title: "Ninh Bình - Hà Nội", content: "Tham quan Tràng An, Bái Đính và trở về Hà Nội." }
        ]
    },

    {
        slug: "sapa-fansipan",
        name: "Sapa - Fansipan",
        code: "VBT-SPFS-03",
        category: "domestic",
        duration: "3 ngày 2 đêm",
        start: "Hà Nội",
        vehicle: "Ô tô",
        price: "4.990.000 VNĐ",
        oldPrice: "5.990.000 VNĐ",
        rating: "98 đánh giá",
        slot: "Còn 8 chỗ",
        images: [
            "/images/tour-trong-nuoc/sapa.jpg",
            "/images/tour-trong-nuoc/sapa.jpg",
            "/images/tour-trong-nuoc/sapa.jpg",
            "/images/tour-trong-nuoc/sapa.jpg"
        ],
        description: "Tour Sapa - Fansipan là hành trình khám phá núi rừng Tây Bắc, bản làng dân tộc và nóc nhà Đông Dương.",
        highlights: [
            "Chinh phục Fansipan.",
            "Khám phá bản Cát Cát.",
            "Thưởng thức đặc sản Tây Bắc.",
            "Không khí mát mẻ quanh năm."
        ],
        departures: [
            { date: "13/07/2026", code: "VBT-SPFS-013-130726", price: "4.990.000 VNĐ" },
            { date: "20/07/2026", code: "VBT-SPFS-014-200726", price: "5.190.000 VNĐ" }
        ],
        itinerary: [
            { day: "Ngày 1", title: "Hà Nội - Sapa", content: "Khởi hành đi Sapa, nhận phòng và tham quan thị trấn." },
            { day: "Ngày 2", title: "Fansipan - Bản Cát Cát", content: "Chinh phục Fansipan và tham quan bản Cát Cát." },
            { day: "Ngày 3", title: "Sapa - Hà Nội", content: "Tự do mua sắm đặc sản và trở về Hà Nội." }
        ]
    },

    {
        slug: "thai-lan",
        name: "Thái Lan Bangkok - Pattaya",
        code: "VBT-THAI-05",
        category: "foreign",
        duration: "5 ngày 4 đêm",
        start: "Đà Nẵng",
        vehicle: "Máy bay / Ô tô",
        price: "8.990.000 VNĐ",
        oldPrice: "10.990.000 VNĐ",
        rating: "168 đánh giá",
        slot: "Còn 14 chỗ",
        images: [
            "/images/tour-nuoc-ngoai/thailand.jpg",
            "/images/tour-nuoc-ngoai/thailand.jpg",
            "/images/tour-nuoc-ngoai/thailand.jpg",
            "/images/tour-nuoc-ngoai/thailand.jpg"
        ],
        description: "Tour Thái Lan Bangkok - Pattaya đưa du khách khám phá xứ sở chùa Vàng với nhiều điểm tham quan nổi tiếng, mua sắm và giải trí hấp dẫn.",
        highlights: [
            "Tham quan Bangkok và Pattaya.",
            "Khám phá chùa Vàng, chợ nổi.",
            "Trải nghiệm ẩm thực Thái Lan.",
            "Lịch trình phù hợp cho khách đi lần đầu."
        ],
        departures: [
            { date: "15/07/2026", code: "VBT-THAI-015-150726", price: "8.990.000 VNĐ" },
            { date: "22/07/2026", code: "VBT-THAI-016-220726", price: "9.290.000 VNĐ" }
        ],
        itinerary: [
            { day: "Ngày 1", title: "Đà Nẵng - Bangkok", content: "Đón khách tại sân bay, làm thủ tục bay đi Bangkok." },
            { day: "Ngày 2", title: "Bangkok - Pattaya", content: "Tham quan các điểm nổi bật và di chuyển đến Pattaya." },
            { day: "Ngày 3", title: "Pattaya", content: "Vui chơi, tham quan đảo Coral và các điểm giải trí." },
            { day: "Ngày 4", title: "Pattaya - Bangkok", content: "Mua sắm và tham quan Bangkok." },
            { day: "Ngày 5", title: "Bangkok - Đà Nẵng", content: "Làm thủ tục bay về Việt Nam, kết thúc chương trình." }
        ]
    },

    {
        slug: "han-quoc",
        name: "Hàn Quốc Seoul - Nami",
        code: "VBT-KOREA-05",
        category: "foreign",
        duration: "5 ngày 4 đêm",
        start: "Hà Nội",
        vehicle: "Máy bay / Ô tô",
        price: "16.990.000 VNĐ",
        oldPrice: "18.990.000 VNĐ",
        rating: "142 đánh giá",
        slot: "Còn 10 chỗ",
        images: [
            "/images/tour-nuoc-ngoai/korea.jpg",
            "/images/tour-nuoc-ngoai/korea.jpg",
            "/images/tour-nuoc-ngoai/korea.jpg",
            "/images/tour-nuoc-ngoai/korea.jpg"
        ],
        description: "Tour Hàn Quốc Seoul - Nami là hành trình khám phá văn hóa, cảnh sắc và ẩm thực đặc trưng của xứ sở kim chi.",
        highlights: [
            "Tham quan đảo Nami.",
            "Khám phá thủ đô Seoul.",
            "Trải nghiệm văn hóa Hàn Quốc.",
            "Mua sắm mỹ phẩm và đặc sản."
        ],
        departures: [
            { date: "16/07/2026", code: "VBT-KOREA-016-160726", price: "16.990.000 VNĐ" },
            { date: "23/07/2026", code: "VBT-KOREA-017-230726", price: "17.290.000 VNĐ" }
        ],
        itinerary: [
            { day: "Ngày 1", title: "Hà Nội - Seoul", content: "Tập trung tại sân bay, làm thủ tục bay đi Seoul." },
            { day: "Ngày 2", title: "Seoul - Nami", content: "Tham quan đảo Nami và các điểm nổi bật." },
            { day: "Ngày 3", title: "Seoul City Tour", content: "Tham quan cung điện, tháp truyền hình và khu mua sắm." },
            { day: "Ngày 4", title: "Tự do mua sắm", content: "Khám phá các trung tâm thương mại tại Seoul." },
            { day: "Ngày 5", title: "Seoul - Hà Nội", content: "Bay về Hà Nội, kết thúc chương trình." }
        ]
    }
];

module.exports = tours;