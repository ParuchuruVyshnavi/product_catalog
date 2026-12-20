
const productsContainer = document.getElementById("products-container");
const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");
const sortFilter = document.getElementById("sort-filter");

const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");

const productCount = document.getElementById("product-count");
const noProducts = document.getElementById("no-products");
const clearCartBtn = document.getElementById("clear-cart");

let products = [];
let cart = [];

// Escape text before inserting into HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Load products from JSON
async function loadProducts() {
    productsContainer.textContent = "Loading products...";

    try {
        const response = await fetch("products.json");

        if (!response.ok) {
            throw new Error("Unable to load products.");
        }

        products = await response.json();

        displayCategories();
        displayProducts();
        loadCart();

    } catch (error) {
        productsContainer.textContent =
            "Unable to load products. Please try again.";

        console.error(error);
    }
}

// Display unique categories
function displayCategories() {
    const categories = [
        ...new Set(products.map(product => product.category))
    ];

    categories.forEach(category => {
        const option = document.createElement("option");

        option.value = category;
        option.textContent = category;

        categoryFilter.appendChild(option);
    });
}

// Display products
function displayProducts() {
    const searchText = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;
    const sortValue = sortFilter.value;

    let filteredProducts = products.filter(product => {

        const matchesSearch =
            product.name.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            product.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    // Sorting
    if (sortValue === "low-high") {
        filteredProducts.sort((a, b) => a.price - b.price);
    }

    else if (sortValue === "high-low") {
        filteredProducts.sort((a, b) => b.price - a.price);
    }

    else if (sortValue === "rating") {
        filteredProducts.sort((a, b) => b.rating - a.rating);
    }

    productsContainer.innerHTML = "";

    productCount.textContent =
        `${filteredProducts.length} products found`;

    noProducts.hidden = filteredProducts.length !== 0;

    filteredProducts.forEach(product => {

        const card = document.createElement("article");
        card.className = "product-card";

        card.innerHTML = `
            <img
                src="${escapeHTML(product.image)}"
                alt="${escapeHTML(product.name)}"
                loading="lazy"
            >

            <div class="product-info">

                <h3>${escapeHTML(product.name)}</h3>

                <p class="category">
                    ${escapeHTML(product.category)}
                </p>

                <p class="rating">
                    ⭐ ${Number(product.rating).toFixed(1)} / 5
                </p>

                <p class="price">
                    ₹${Number(product.price).toLocaleString("en-IN")}
                </p>

                <button
                    type="button"
                    class="add-btn"
                    data-add="${product.id}"
                >
                    Add to Cart
                </button>

            </div>
        `;

        productsContainer.appendChild(card);
    });
}

// Add product to cart
function addToCart(id) {
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: id,
            quantity: 1
        });
    }

    saveCart();
    displayCart();
}

// Display cart
function displayCart() {
    cartItems.innerHTML = "";

    let total = 0;
    let totalCount = 0;

    if (cart.length === 0) {
        cartItems.textContent = "Your cart is empty.";
    }

    cart.forEach(item => {
        const product = products.find(
            product => product.id === item.id
        );

        if (!product) return;

        const itemTotal = product.price * item.quantity;

        total += itemTotal;
        totalCount += item.quantity;

        const cartItem = document.createElement("div");
        cartItem.className = "cart-item";

        cartItem.innerHTML = `
            <div>
                <h3>${escapeHTML(product.name)}</h3>
                <p>
                    ₹${product.price.toLocaleString("en-IN")}
                    × ${item.quantity}
                </p>
            </div>

            <div class="quantity-controls">

                <button
                    type="button"
                    data-action="decrease"
                    data-id="${item.id}"
                    aria-label="Decrease ${escapeHTML(product.name)} quantity"
                >−</button>

                <span>${item.quantity}</span>

                <button
                    type="button"
                    data-action="increase"
                    data-id="${item.id}"
                    aria-label="Increase ${escapeHTML(product.name)} quantity"
                >+</button>

                <button
                    type="button"
                    class="remove-btn"
                    data-action="remove"
                    data-id="${item.id}"
                >Remove</button>

            </div>
        `;

        cartItems.appendChild(cartItem);
    });

    cartCount.textContent = totalCount;

    cartTotal.textContent =
        total.toLocaleString("en-IN");
}

// Change cart quantity or remove item
function updateCart(action, id) {
    const item = cart.find(item => item.id === id);

    if (!item) return;

    if (action === "increase") {
        item.quantity++;
    }

    else if (action === "decrease") {
        item.quantity--;

        if (item.quantity <= 0) {
            cart = cart.filter(item => item.id !== id);
        }
    }

    else if (action === "remove") {
        cart = cart.filter(item => item.id !== id);
    }

    saveCart();
    displayCart();
}

// Save cart in LocalStorage
function saveCart() {
    try {
        localStorage.setItem("shopEaseCart", JSON.stringify(cart));
    } catch (error) {
        console.error("Unable to save cart:", error);
    }
}

// Load saved cart
function loadCart() {
    try {
        const savedCart = JSON.parse(
            localStorage.getItem("shopEaseCart") || "[]"
        );

        if (!Array.isArray(savedCart)) {
            cart = [];
        } else {
            cart = savedCart.filter(item =>
                Number.isInteger(item.id) &&
                products.some(product => product.id === item.id) &&
                Number.isInteger(item.quantity) &&
                item.quantity > 0
            );
        }

    } catch (error) {
        cart = [];
    }

    displayCart();
}

// Search products
searchInput.addEventListener("input", displayProducts);

// Category filter
categoryFilter.addEventListener("change", displayProducts);

// Sorting
sortFilter.addEventListener("change", displayProducts);

// Add to cart buttons
productsContainer.addEventListener("click", event => {
    const button = event.target.closest("[data-add]");

    if (button) {
        addToCart(Number(button.dataset.add));
    }
});

// Cart quantity and remove buttons
cartItems.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");

    if (!button) return;

    updateCart(
        button.dataset.action,
        Number(button.dataset.id)
    );
});

// Clear entire cart
clearCartBtn.addEventListener("click", () => {
    cart = [];

    saveCart();
    displayCart();
});

// Start application
loadProducts();