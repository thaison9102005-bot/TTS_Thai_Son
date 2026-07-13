// VietBlueTour Admin JS

document.addEventListener("DOMContentLoaded", function () {
    const deleteForms = document.querySelectorAll("form.delete-form");

    deleteForms.forEach(function (form) {
        form.addEventListener("submit", function (event) {
            const ok = confirm("Bạn chắc chắn muốn xóa mục này?");

            if (!ok) {
                event.preventDefault();
                return;
            }

            const buttons = form.querySelectorAll("button");

            buttons.forEach(function (btn) {
                btn.disabled = true;
            });
        });
    });
});
