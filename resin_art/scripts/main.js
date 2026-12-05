
// Mobile navigation
const menuButton = document.querySelector("#menu-button");
const primaryNav = document.querySelector("#primary-nav");

if (menuButton && primaryNav) {
    menuButton.addEventListener("click", () => {
        const isOpen = primaryNav.classList.toggle("open");

        menuButton.setAttribute("aria-expanded", String(isOpen));
        menuButton.setAttribute(
            "aria-label",
            isOpen ? "Close navigation" : "Open navigation"
        );
    });

    // Close the mobile menu after selecting a link
    primaryNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            primaryNav.classList.remove("open");
            menuButton.setAttribute("aria-expanded", "false");
            menuButton.setAttribute("aria-label", "Open navigation");
        });
    });
}

// Display the current year automatically
const copyrightYear = document.querySelector("#copyright-year");

if (copyrightYear) {
    copyrightYear.textContent = `${new Date().getFullYear()}`;
}

// Save the visitor's preferred resin art topic
const interestSelect = document.querySelector("#interest");

if (interestSelect) {
    const savedInterest = localStorage.getItem("resinArtInterest");

    const interestExists = Array.from(interestSelect.options).some(
        (option) => option.value === savedInterest
    );

    if (interestExists) {
        interestSelect.value = savedInterest;
    }

    interestSelect.addEventListener("change", () => {
        localStorage.setItem("resinArtInterest", interestSelect.value);
    });
}
