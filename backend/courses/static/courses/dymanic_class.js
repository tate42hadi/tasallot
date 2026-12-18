document.addEventListener("DOMContentLoaded", function () {
    const categorySelect = document.getElementById("id_category");
    const classSelect = document.getElementById("id_course_name");
    const priceInput = document.getElementById("id_fees");

    if (!categorySelect || !classSelect || !window.CATEGORY_CLASSES) return;

    const allOptions = Array.from(classSelect.options);

    function updatePrice() {
        const selectedClass = classSelect.value;
        if (priceInput && window.COURSE_PRICES && window.COURSE_PRICES[selectedClass] !== undefined) {
            priceInput.value = window.COURSE_PRICES[selectedClass];
        }
    }

    function filterClasses(autofillPrice) {
        const selectedCategory = categorySelect.value;
        const allowedClasses = window.CATEGORY_CLASSES[selectedCategory] || [];
        const currentValue = classSelect.value;

        classSelect.innerHTML = "";

        allOptions.forEach((option) => {
            if (option.value === "" || allowedClasses.includes(option.value)) {
                classSelect.appendChild(option);
            }
        });

        if (allowedClasses.includes(currentValue)) {
            classSelect.value = currentValue;
        } else if (classSelect.options.length > 0) {
            classSelect.selectedIndex = 0;
        }

        if (autofillPrice) updatePrice();
    }

    categorySelect.addEventListener("change", () => filterClasses(true));
    classSelect.addEventListener("change", updatePrice);

    filterClasses(false);
});
