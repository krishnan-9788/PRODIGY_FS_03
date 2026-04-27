let allProducts = [];

const fetchProducts = async () => {
    try {
        const response = await fetch('/api/products');
        allProducts = await response.json();
        renderProducts(allProducts);
        renderFilters(allProducts);
    } catch (error) {
        console.error('Error fetching products:', error);
    }
};

const renderProducts = (products) => {
    const grid = document.getElementById('products-grid');
    if (!grid) return;

    grid.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-image">
                <a href="product.html?id=${product.id}">
                    <img src="${product.image}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/300x250?text=${product.name}'">
                </a>
            </div>
            <div class="product-info">
                <span class="product-category">${product.category}</span>
                <h3 class="product-title">${product.name}</h3>
                <p class="product-price">$${product.price.toFixed(2)}</p>
                <button class="add-to-cart-btn" onclick="handleAddToCart(${product.id})">
                    Add to Cart
                </button>
            </div>
        </div>
    `).join('');
};

const renderFilters = (products) => {
    const filterContainer = document.getElementById('filters');
    if (!filterContainer) return;

    const categories = ['All', ...new Set(products.map(p => p.category))];
    filterContainer.innerHTML = categories.map(cat => `
        <button class="filter-btn ${cat === 'All' ? 'active' : ''}" onclick="filterByCategory('${cat}')">
            ${cat}
        </button>
    `).join('');
};

const filterByCategory = (category) => {
    const btns = document.querySelectorAll('.filter-btn');
    btns.forEach(btn => btn.classList.toggle('active', btn.textContent.trim() === category));

    if (category === 'All') {
        renderProducts(allProducts);
    } else {
        const filtered = allProducts.filter(p => p.category === category);
        renderProducts(filtered);
    }
};

const handleSearch = (query) => {
    const lowerQuery = query.toLowerCase();
    const filtered = allProducts.filter(p => 
        p.name.toLowerCase().includes(lowerQuery) || 
        p.description.toLowerCase().includes(lowerQuery) ||
        p.category.toLowerCase().includes(lowerQuery)
    );
    renderProducts(filtered);
};

const handleAddToCart = (productId) => {
    const product = allProducts.find(p => p.id === productId);
    if (product) {
        addToCart(product);
    }
};

// Product Detail Page Logic
const renderProductDetail = async () => {
    const params = new URLSearchParams(window.location.search);
    const productId = params.get('id');
    if (!productId) return;

    try {
        const response = await fetch(`/api/products/${productId}`);
        const product = await response.json();

        const container = document.getElementById('product-detail');
        if (!container) return;

        container.innerHTML = `
            <div class="product-detail-container">
                <div class="detail-image">
                    <img src="${product.image}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/600x600?text=${product.name}'">
                </div>
                <div class="detail-info">
                    <span class="product-category">${product.category}</span>
                    <h2>${product.name}</h2>
                    <p class="product-price">$${product.price.toFixed(2)}</p>
                    <p class="detail-description">${product.description}</p>
                    <button class="add-to-cart-btn" onclick="handleAddToCart(${product.id})">
                        Add to Cart
                    </button>
                </div>
            </div>
        `;
        // Make sure handleAddToCart can find the product
        allProducts = [product];
    } catch (error) {
        console.error('Error fetching product details:', error);
    }
};

// Cart Page Logic
const renderCart = () => {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalElement = document.getElementById('cart-total');
    if (!cartItemsContainer) return;

    const cart = getCart();

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<div style="text-align:center; padding: 4rem;"><h3>Your cart is empty</h3><a href="index.html" class="checkout-btn" style="margin-top: 2rem;">Go Shopping</a></div>';
        if (cartTotalElement) cartTotalElement.textContent = '$0.00';
        return;
    }

    cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/100x100?text=${item.name}'">
            <div>
                <h3 class="product-title">${item.name}</h3>
                <span class="product-category">${item.category}</span>
            </div>
            <div class="cart-quantity">
                <button class="qty-btn" onclick="updateAndRender(${item.id}, -1)">-</button>
                <span>${item.quantity}</span>
                <button class="qty-btn" onclick="updateAndRender(${item.id}, 1)">+</button>
            </div>
            <div class="cart-item-price">
                <p class="product-price">$${(item.price * item.quantity).toFixed(2)}</p>
            </div>
        </div>
    `).join('');

    if (cartTotalElement) cartTotalElement.textContent = `$${getCartTotal().toFixed(2)}`;
};

const updateAndRender = (id, delta) => {
    updateQuantity(id, delta);
    renderCart();
};

// Checkout Page Logic
const renderOrderSummary = () => {
    const summaryContainer = document.getElementById('order-summary');
    if (!summaryContainer) return;

    const cart = getCart();
    summaryContainer.innerHTML = cart.map(item => `
        <div style="display:flex; justify-content:space-between; margin-bottom: 0.5rem;">
            <span>${item.name} x ${item.quantity}</span>
            <span>$${(item.price * item.quantity).toFixed(2)}</span>
        </div>
    `).join('') + `
        <hr style="margin: 1rem 0; border: 0; border-top: 1px solid var(--glass-border);">
        <div style="display:flex; justify-content:space-between; font-weight: 800; font-size: 1.25rem;">
            <span>Total</span>
            <span>$${getCartTotal().toFixed(2)}</span>
        </div>
    `;
};

const handleCheckout = async (event) => {
    event.preventDefault();
    const cart = getCart();
    if (cart.length === 0) {
        alert('Your cart is empty');
        return;
    }

    const formData = new FormData(event.target);
    const order = {
        customer: Object.fromEntries(formData),
        items: cart,
        total: getCartTotal(),
        date: new Date().toISOString()
    };

    try {
        const response = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(order)
        });

        if (response.ok) {
            localStorage.removeItem('ecommerce_cart');
            alert('Order placed successfully! Check console for order details.');
            window.location.href = 'index.html';
        }
    } catch (error) {
        console.error('Error placing order:', error);
    }
};

// Routing
document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname;
    if (path.includes('index.html') || path === '/' || path === '') {
        fetchProducts();
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => handleSearch(e.target.value));
        }
    } else if (path.includes('product.html')) {
        renderProductDetail();
    } else if (path.includes('cart.html')) {
        renderCart();
    } else if (path.includes('checkout.html')) {
        renderOrderSummary();
        const checkoutForm = document.getElementById('checkout-form');
        if (checkoutForm) {
            checkoutForm.addEventListener('submit', handleCheckout);
        }
    }
});
