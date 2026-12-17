const products =[
  {
    id: 1,
    name: "Ijebu Garri (1 kg)",
    category: "Grains",
    price: 1800,
    description: "Fine-textured Ijebu garri, suitable for soaking or making eba.",
    image: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 2,
    name: "Dried Stockfish",
    category: "Dried Foods",
    price: 1100,
    description: "Quality dried stockfish for preparing traditional Nigerian soups.",
    image: "https://images.unsplash.com/photo-1510130387422-82bed34b37e9?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 3,
    name: "Kuli-Kuli (100 g)",
    category: "Snacks & Packaged Foods",
    price: 1200,
    description: "Crunchy roasted groundnut snack made into traditional kuli-kuli.",
    image: "https://images.unsplash.com/photo-1621939514649-280e2aa9f3d8?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 4,
    name: "Roasted Groundnuts (250 g)",
    category: "Snacks & Packaged Foods",
    price: 2500,
    description: "Roasted groundnuts in a sealed 250 g pack.",
    image: "https://images.unsplash.com/photo-1567892737950-30c4db37cd89?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 5,
    name: "Palm Oil (5 litre)",
    category: "Oils & Cooking Ingredients",
    price: 5400,
    description: "Red palm oil for cooking traditional African dishes.",
    image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80"
  }
  
  {
    id:6,
    name:"Spaghetti (500g)",
    category:"paste & noodle",
    price:1500,
    description:Quality-dried-spaghetti.
    image:""
  }
];

// CURRENCY SETTINGS
const currencies = {
  NGN: { symbol: "₦", rate: 1, locale: "en-NG" },
  GBP: { symbol: "£", rate: 0.00048, locale: "en-GB" },
  EUR: { symbol: "€", rate: 0.00056, locale: "en-IE" }
  USD:{symbol: "$" rate:1, locale: "en-US"}
};

let currentCurrency = "NGN";
let cart = {};

const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const maxPriceInput = document.getElementById("maxPrice");
const sortBy = document.getElementById("sortBy");
const productCount = document.getElementById("productCount");
const emptyMessage = document.getElementById("emptyMessage");
const cartOverlay = document.getElementById("cartOverlay");
const toast = document.getElementById("toast");

// FORMAT PRICES
function formatPrice(nairaPrice) {
  const currency = currencies[currentCurrency];
  const converted = nairaPrice * currency.rate;

  return new Intl.NumberFormat(currency.locale, {
    style: "currency",
    currency: currentCurrency,
    maximumFractionDigits: currentCurrency === "NGN" ? 0 : 2
  }).format(converted);
}

// DISPLAY PRODUCTS
function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const maxPrice = maxPriceInput.value === ""
    ? Infinity
    : Number(maxPriceInput.value);

  let filtered = products.filter(product => {
    const matchesSearch =
      product.name.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query);

    const matchesCategory =
      category === "all" || product.category === category;

    const matchesPrice = product.price <= maxPrice;

    return matchesSearch && matchesCategory && matchesPrice;
  });

  if (sortBy.value === "low") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortBy.value === "high") {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sortBy.value === "name") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  productCount.textContent =
    `${filtered.length} product${filtered.length === 1 ? "" : "s"}`;

  emptyMessage.hidden = filtered.length !== 0;
  productGrid.hidden = filtered.length === 0;

  productGrid.innerHTML = filtered.map(product => `
    <article class="product-card">
      <div class="product-image">
        <img
          src="${product.image}"
          alt="${product.name}"
          loading="lazy"
          onerror="this.onerror=null;this.src='https://placehold.co/600x400/f0f3ed/315d43?text=African+Food'">

        <span class="category-badge">${product.category}</span>

        <button class="quick-add"
          data-add="${product.id}"
          aria-label="Add ${product.name} to cart">+</button>
      </div>

      <div class="product-info">
        <h3>${product.name}</h3>
        <p class="rating" aria-label="Not yet rated">
          ☆☆☆☆☆ <small>New</small>
        </p>
        <p class="description">${product.description}</p>

        <div class="product-bottom">
          <span class="price">${formatPrice(product.price)}</span>
          <span class="stock">● In stock</span>
        </div>

        <button class="add-cart" data-add="${product.id}">
          ♧ Add to cart
        </button>
      </div>
    </article>
  `).join("");
}

// NOTIFICATION
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2200);
}

// ADD TO CART
function addToCart(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;

  cart[id] = (cart[id] || 0) + 1;
  updateCart();
  showToast(`${product.name} added to your cart!`);
}

// UPDATE CART
function updateCart() {
  const count = Object.values(cart).reduce(
    (total, quantity) => total + quantity, 0
  );

  document.getElementById("cartCount").textContent = count;

  const cartItems = document.getElementById("cartItems");
  const entries = Object.entries(cart);

  if (entries.length === 0) {
    cartItems.innerHTML = "<p>Your cart is empty.</p>";
  } else {
    cartItems.innerHTML = entries.map(([id, quantity]) => {
      const product = products.find(item => item.id === Number(id));

      return `
        <div class="cart-row">
          <div>
            <p><strong>${product.name}</strong></p>
            <p>${formatPrice(product.price * quantity)}</p>
          </div>
          <div class="quantity-controls">
            <button data-change="${id}" data-delta="-1"
              aria-label="Remove one ${product.name}">−</button>
            <span>${quantity}</span>
            <button data-change="${id}" data-delta="1"
              aria-label="Add one ${product.name}">+</button>
          </div>
        </div>
      `;
    }).join("");
  }

  const total = entries.reduce((sum, [id, quantity]) => {
    const product = products.find(item => item.id === Number(id));
    return sum + product.price * quantity;
  }, 0);

  document.getElementById("cartTotal").textContent =
    `Total: ${formatPrice(total)}`;
}

// PRODUCT BUTTONS
productGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(Number(button.dataset.add));
});

// CART QUANTITY BUTTONS
document.getElementById("cartItems").addEventListener("click", event => {
  const button = event.target.closest("[data-change]");
  if (!button) return;

  const id = button.dataset.change;
  cart[id] = (cart[id] || 0) + Number(button.dataset.delta);

  if (cart[id] <= 0) delete cart[id];

  updateCart();
});

// SEARCH
document.getElementById("searchForm").addEventListener("submit", event => {
  event.preventDefault();
  renderProducts();
  document.getElementById("shop").scrollIntoView({ behavior: "smooth" });
});

searchInput.addEventListener("input", renderProducts);
categoryFilter.addEventListener("change", renderProducts);
maxPriceInput.addEventListener("input", renderProducts);
sortBy.addEventListener("change", renderProducts);

// CLEAR FILTERS
function clearFilters() {
  searchInput.value = "";
  categoryFilter.value = "all";
  maxPriceInput.value = "";
  sortBy.value = "default";
  renderProducts();
}

document.getElementById("clearFilters").addEventListener("click", clearFilters);
document.getElementById("emptyClear").addEventListener("click", clearFilters);

// CURRENCY
document.getElementById("currency").addEventListener("change", event => {
  currentCurrency = event.target.value;
  renderProducts();
  updateCart();
  updateShipping();
});

// CART PANEL
document.getElementById("cartButton").addEventListener("click", () => {
  cartOverlay.hidden = false;
});

document.getElementById("closeCart").addEventListener("click", () => {
  cartOverlay.hidden = true;
});

cartOverlay.addEventListener("click", event => {
  if (event.target === cartOverlay) {
    cartOverlay.hidden = true;
  }
});

// ACCOUNT DEMO
document.getElementById("accountButton").addEventListener("click", () => {
  showToast("Account login will be added in a future version.");
});

// SHIPPING ESTIMATE DEMO
const shippingRates = {
  Nigeria: { price: 2500, days: "2–5 business days" },
  Ghana: { price: 6500, days: "3–7 business days" },
  "United Kingdom": { price: 18000, days: "5–10 business days" }
};

function updateShipping() {
  const country = document.getElementById("country").value;
  const delivery = shippingRates[country];

  document.getElementById("shippingPrice").textContent =
    `${formatPrice(delivery.price)} shipping`;

  document.getElementById("shippingTime").textContent =
    `Delivery to ${country}: ${delivery.days}`;
}

document.getElementById("country").addEventListener("change", updateShipping);

// NEWSLETTER DEMO
document.getElementById("newsletterForm").addEventListener("submit", event => {
  event.preventDefault();
  document.getElementById("newsletterMessage").textContent =
    "Thank you! Connect a mailing service to receive real subscriptions.";
  event.target.reset();
});

// INITIAL DISPLAY
renderProducts();
updateCart();
updateShipping();