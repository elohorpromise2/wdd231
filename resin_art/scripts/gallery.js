
/* Import shared homepage functionality.
   This also demonstrates ES Module imports. */
import "./main.js";

// Gallery elements
const artworkGrid = document.querySelector("#artwork-grid");
const galleryStatus = document.querySelector("#gallery-status");
const searchInput = document.querySelector("#artwork-search");
const categoryFilter = document.querySelector("#category-filter");
const favoritesButton = document.querySelector("#show-favorites");

const artworkDialog = document.querySelector("#artwork-dialog");
const dialogDetails = document.querySelector("#dialog-details");
const dialogClose = document.querySelector("#dialog-close");

// Gallery settings
const DATA_URL = "data/artworks.json";
const FAVORITES_KEY = "resinArtFavorites";

let artworks = [];
let showFavoritesOnly = false;

// Read saved favourites from Local Storage
function loadFavorites() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(FAVORITES_KEY) || "[]"
        );

        return Array.isArray(saved)
            ? saved.map(Number).filter(Number.isFinite)
            : [];

    } catch (error) {
        console.error("Could not load favourites:", error);
        return [];
    }
}

let favoriteIds = loadFavorites();

// Save favourites
function saveFavorites() {
    try {
        localStorage.setItem(
            FAVORITES_KEY,
            JSON.stringify(favoriteIds)
        );
    } catch (error) {
        console.error("Could not save favourites:", error);
    }
}

// Protect displayed text from unwanted HTML
function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, (character) => {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];
    });
}

// Allow only normal HTTP and HTTPS links
function safeURL(value) {
    try {
        const url = new URL(value);

        if (url.protocol === "https:" || url.protocol === "http:") {
            return url.href;
        }

        return "";
    } catch {
        return "";
    }
}

// Load category options from the artwork data
function loadCategories() {
    const categories = [
        ...new Set(artworks.map((artwork) => artwork.category))
    ].sort();

    categoryFilter.innerHTML = `
        <option value="all">All categories</option>
        ${categories.map((category) => `
            <option value="${escapeHTML(category)}">
                ${escapeHTML(category)}
            </option>
        `).join("")}
    `;
}

// Create the artwork cards
function displayArtworks(items) {
    if (items.length === 0) {
        artworkGrid.innerHTML = `
            <p class="gallery-empty">
                No matching artworks were found.
                Try another search or category.
            </p>
        `;

        return;
    }

    artworkGrid.innerHTML = items.map((artwork) => {
        const isFavorite = favoriteIds.includes(Number(artwork.id));
        const imageURL = safeURL(artwork.imageUrl);
        const sourceURL = safeURL(artwork.sourceUrl);

        return `
            <article class="artwork-card">

                <div class="artwork-image-container">
                    ${imageURL ? `
                        <img
                            class="artwork-image"
                            src="${escapeHTML(imageURL)}"
                            alt="${escapeHTML(artwork.imageAlt)}"
                            loading="lazy"
                            width="500"
                            height="400">
                    ` : `
                        <div class="artwork-image-fallback">
                            Image unavailable
                        </div>
                    `}

                    <span class="artwork-category">
                        ${escapeHTML(artwork.category)}
                    </span>
                </div>

                <div class="artwork-content">

                    <h3>${escapeHTML(artwork.title)}</h3>

                    <p class="artwork-maker">
                        Maker: ${escapeHTML(artwork.maker)}
                    </p>

                    <dl class="artwork-facts">

                        <div>
                            <dt>Origin</dt>
                            <dd>${escapeHTML(artwork.origin)}</dd>
                        </div>

                        <div>
                            <dt>Materials</dt>
                            <dd>${escapeHTML(artwork.materials)}</dd>
                        </div>

                    </dl>

                    <p class="artwork-description">
                        ${escapeHTML(artwork.details)}
                    </p>

                    <div class="artwork-actions">

                        <button
                            class="button button-primary"
                            type="button"
                            data-action="details"
                            data-id="${Number(artwork.id)}">
                            View Details
                        </button>

                        <button
                            class="favorite-button"
                            type="button"
                            data-action="favorite"
                            data-id="${Number(artwork.id)}"
                            aria-pressed="${isFavorite}">
                            ${isFavorite ? "♥ Saved" : "♡ Save"}
                        </button>

                    </div>

                    ${sourceURL ? `
                        <a class="source-link"
                            href="${escapeHTML(sourceURL)}"
                            target="_blank"
                            rel="noopener noreferrer">
                            View Original Listing
                        </a>
                    ` : ""}

                </div>

            </article>
        `;
    }).join("");

    // Provide a fallback for unavailable external photographs
    artworkGrid.querySelectorAll(".artwork-image").forEach((image) => {
        image.addEventListener("error", () => {
            const fallback = document.createElement("div");

            fallback.className = "artwork-image-fallback";
            fallback.textContent = "Product image unavailable";

            image.replaceWith(fallback);
        });
    });
}

// Search and filter the artworks
function applyFilters() {
    const searchTerm = searchInput.value.trim().toLowerCase();
    const selectedCategory = categoryFilter.value;

    const filteredArtworks = artworks.filter((artwork) => {
        const searchableText = [
            artwork.title,
            artwork.category,
            artwork.maker,
            artwork.origin,
            artwork.materials,
            artwork.details
        ].join(" ").toLowerCase();

        const matchesSearch = searchableText.includes(searchTerm);

        const matchesCategory =
            selectedCategory === "all" ||
            artwork.category === selectedCategory;

        const matchesFavorites =
            !showFavoritesOnly ||
            favoriteIds.includes(Number(artwork.id));

        return matchesSearch && matchesCategory && matchesFavorites;
    });

    displayArtworks(filteredArtworks);

    galleryStatus.textContent =
        `Showing ${filteredArtworks.length} of ${artworks.length} resin art examples.`;
}

// Open a product details dialog
function openArtworkDetails(id) {
    const artwork = artworks.find(
        (item) => Number(item.id) === id
    );

    if (!artwork) {
        return;
    }

    const imageURL = safeURL(artwork.imageUrl);
    const sourceURL = safeURL(artwork.sourceUrl);

    dialogDetails.innerHTML = `
        <div class="dialog-artwork">

            ${imageURL ? `
                <img
                    src="${escapeHTML(imageURL)}"
                    alt="${escapeHTML(artwork.imageAlt)}"
                    loading="lazy">
            ` : ""}

            <p class="eyebrow">RESIN ART COLLECTION</p>

            <h2 id="dialog-title">
                ${escapeHTML(artwork.title)}
            </h2>

            <dl class="dialog-facts">

                <div>
                    <dt>Category</dt>
                    <dd>${escapeHTML(artwork.category)}</dd>
                </div>

                <div>
                    <dt>Maker</dt>
                    <dd>${escapeHTML(artwork.maker)}</dd>
                </div>

                <div>
                    <dt>Origin</dt>
                    <dd>${escapeHTML(artwork.origin)}</dd>
                </div>

                <div>
                    <dt>Materials</dt>
                    <dd>${escapeHTML(artwork.materials)}</dd>
                </div>

            </dl>

            <h3>About this creation</h3>

            <p>${escapeHTML(artwork.details)}</p>

            ${sourceURL ? `
                <a
                    class="button button-primary"
                    href="${escapeHTML(sourceURL)}"
                    target="_blank"
                    rel="noopener noreferrer">
                    Visit Original Product Listing
                </a>
            ` : ""}

        </div>
    `;

    artworkDialog.showModal();
}

// Handle card buttons using event delegation
artworkGrid.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");

    if (!button) {
        return;
    }

    const artworkId = Number(button.dataset.id);

    if (button.dataset.action === "details") {
        openArtworkDetails(artworkId);
    }

    if (button.dataset.action === "favorite") {
        if (favoriteIds.includes(artworkId)) {
            favoriteIds = favoriteIds.filter(
                (id) => id !== artworkId
            );
        } else {
            favoriteIds.push(artworkId);
        }

        saveFavorites();
        applyFilters();
    }
});

// Search and category events
searchInput.addEventListener("input", applyFilters);
categoryFilter.addEventListener("change", applyFilters);

// Show or hide favourites
favoritesButton.addEventListener("click", () => {
    showFavoritesOnly = !showFavoritesOnly;

    favoritesButton.setAttribute(
        "aria-pressed",
        String(showFavoritesOnly)
    );

    favoritesButton.textContent = showFavoritesOnly
        ? "Show all artworks"
        : "Show favourites";

    applyFilters();
});

// Close the details dialog
dialogClose.addEventListener("click", () => {
    artworkDialog.close();
});

// Allow clicking the dialog backdrop to close it
artworkDialog.addEventListener("click", (event) => {
    if (event.target === artworkDialog) {
        artworkDialog.close();
    }
});

// Fetch the artwork data
async function loadArtworks() {
    try {
        galleryStatus.textContent = "Loading resin art examples...";

        const response = await fetch(DATA_URL);

        if (!response.ok) {
            throw new Error(
                `Unable to load artwork data. Status: ${response.status}`
            );
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("The artwork data format is incorrect.");
        }

        artworks = data;

        loadCategories();
        applyFilters();

    } catch (error) {
        console.error("Gallery loading error:", error);

        galleryStatus.textContent =
            "We could not load the gallery. Please refresh the page and try again.";

        artworkGrid.innerHTML = `
            <p class="gallery-error">
                The resin art collection is currently unavailable.
                Please try again later.
            </p>
        `;
    }
}

// Start the gallery
loadArtworks();
