/**
 * Dynamic Online Shopping Website - Core Logic
 */

// --- Constants & Config ---
const ADMIN_EMAIL = "admin@gmail.com";
const ADMIN_PASS = "admin123";

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    initData();
    updateNavbar();
    
    // Page specific initializations
    const path = window.location.pathname;
    if (path.includes('shop.html')) {
        renderShop();
    } else if (path.includes('cart.html')) {
        renderCart();
    } else if (path.includes('index.html') || path.endsWith('/')) {
        renderFeatured();
    }
});

function initData() {
    // Initialize Products if empty
    if (!localStorage.getItem('products')) {
        const sampleProducts = [
            {
                id: 1,
                name: "Wireless Headphones",
                description: "Premium noise-cancelling headphones with 20h battery life.",
                price: 199.99,
                imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60"
            },
            {
                id: 2,
                name: "Smart Watch",
                description: "Fitness tracker with heart rate monitor and GPS.",
                price: 149.50,
                imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60"
            },
            {
                id: 3,
                name: "Mechanical Keyboard",
                description: "RGB backlit mechanical keyboard with blue switches.",
                price: 89.99,
                imageUrl: "https://images.unsplash.com/photo-1587829741301-dc798b91add1?w=500&auto=format&fit=crop&q=60"
            }
        ];
        localStorage.setItem('products', JSON.stringify(sampleProducts));
    }

    // Initialize Users if empty
    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify([]));
    }

    // Initialize Cart if empty
    if (!localStorage.getItem('cart')) {
        localStorage.setItem('cart', JSON.stringify([]));
    }
}

// --- Authentication ---

function register(email, password, confirmPassword) {
    if (password.length <= 6) {
        alert("Password must be longer than 6 characters.");
        return false;
    }
    if (password !== confirmPassword) {
        alert("Passwords do not match.");
        return false;
    }

    const users = JSON.parse(localStorage.getItem('users'));
    if (users.find(u => u.email === email)) {
        alert("User already exists.");
        return false;
    }

    users.push({ email, password });
    localStorage.setItem('users', JSON.stringify(users));
    alert("Registration successful! Please login.");
    return true;
}

function login(email, password) {
    // Admin Check
    if (email === ADMIN_EMAIL && password === ADMIN_PASS) {
        const adminUser = { email: ADMIN_EMAIL, role: 'admin' };
        localStorage.setItem('loggedInUser', JSON.stringify(adminUser));
        window.location.href = 'shop.html';
        return;
    }

    const users = JSON.parse(localStorage.getItem('users'));
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        localStorage.setItem('loggedInUser', JSON.stringify({ ...user, role: 'user' }));
        window.location.href = 'index.html';
    } else {
        alert("Invalid credentials.");
    }
}

function logout() {
    localStorage.removeItem('loggedInUser');
    window.location.href = 'login.html';
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem('loggedInUser'));
}

function requireAuth() {
    if (!getCurrentUser()) {
        window.location.href = 'login.html';
    }
}

// --- UI Updates ---

function updateNavbar() {
    const user = getCurrentUser();
    const authLink = document.getElementById('auth-link');
    const cartCount = document.getElementById('cart-count');
    
    if (authLink) {
        if (user) {
            authLink.innerHTML = `<a class="nav-link" href="#" onclick="logout()">Logout (${user.email})</a>`;
        } else {
            authLink.innerHTML = `<a class="nav-link" href="login.html">Login</a>`;
        }
    }

    if (cartCount) {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.innerText = totalItems;
        cartCount.style.display = totalItems > 0 ? 'inline-block' : 'none';
    }
}

// --- Product Management (CRUD) ---

function getProducts() {
    return JSON.parse(localStorage.getItem('products')) || [];
}

function saveProducts(products) {
    localStorage.setItem('products', JSON.stringify(products));
    renderShop(); // Re-render
}

function addProduct(product) {
    const products = getProducts();
    product.id = Date.now(); // Simple ID generation
    products.push(product);
    saveProducts(products);
}

function updateProduct(id, updatedProduct) {
    const products = getProducts();
    const index = products.findIndex(p => p.id == id);
    if (index !== -1) {
        products[index] = { ...products[index], ...updatedProduct, id: Number(id) };
        saveProducts(products);
    }
}

function deleteProduct(id) {
    if(!confirm("Are you sure you want to delete this product?")) return;
    const products = getProducts();
    const newProducts = products.filter(p => p.id != id);
    saveProducts(newProducts);
}

function renderShop() {
    const container = document.getElementById('product-list');
    if (!container) return;

    const products = getProducts();
    const user = getCurrentUser();
    const isAdmin = user && user.role === 'admin';

    container.innerHTML = products.map(p => `
        <div class="col-md-4 mb-4">
            <div class="card h-100">
                <img src="${p.imageUrl}" class="card-img-top" alt="${p.name}">
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title">${p.name}</h5>
                    <p class="card-text">${p.description}</p>
                    <h6 class="mt-auto text-primary-custom">$${p.price}</h6>
                    <div class="mt-3 d-flex justify-content-between">
                        <button class="btn btn-primary btn-sm" onclick="addToCart(${p.id})">Add to Cart</button>
                        ${isAdmin ? `
                            <div>
                                <button class="btn btn-warning btn-sm" onclick="openEditModal(${p.id})">Edit</button>
                                <button class="btn btn-danger btn-sm" onclick="deleteProduct(${p.id})">Delete</button>
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        </div>
    `).join('');

    // Show Admin FAB
    const fab = document.getElementById('admin-fab');
    if (fab) fab.style.display = isAdmin ? 'flex' : 'none';
}

function renderFeatured() {
    const container = document.getElementById('featured-products');
    if (!container) return;
    
    const products = getProducts().slice(0, 3); // Show first 3
    container.innerHTML = products.map(p => `
        <div class="col-md-4 mb-4">
            <div class="card h-100">
                <img src="${p.imageUrl}" class="card-img-top" alt="${p.name}">
                <div class="card-body">
                    <h5 class="card-title">${p.name}</h5>
                    <p class="card-text text-truncate">${p.description}</p>
                    <div class="d-flex justify-content-between align-items-center">
                        <span class="h5 mb-0">$${p.price}</span>
                        <button class="btn btn-outline-primary btn-sm" onclick="addToCart(${p.id})">Add</button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// --- Shopping Cart ---

function getCart() {
    return JSON.parse(localStorage.getItem('cart')) || [];
}

function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateNavbar();
    if (window.location.pathname.includes('cart.html')) {
        renderCart();
    }
}

function addToCart(productId) {
    const user = getCurrentUser();
    if (!user) {
        alert("Please login to add items to cart.");
        window.location.href = 'login.html';
        return;
    }

    const products = getProducts();
    const product = products.find(p => p.id == productId);
    if (!product) return;

    const cart = getCart();
    const existingItem = cart.find(item => item.id == productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveCart(cart);
    alert(`${product.name} added to cart!`);
}

function updateCartQuantity(productId, change) {
    const cart = getCart();
    const item = cart.find(i => i.id == productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
            return;
        }
        saveCart(cart);
    }
}

function removeFromCart(productId) {
    const cart = getCart();
    const newCart = cart.filter(i => i.id != productId);
    saveCart(newCart);
}

function renderCart() {
    const container = document.getElementById('cart-items');
    const totalEl = document.getElementById('cart-total');
    if (!container) return;

    const cart = getCart();
    
    if (cart.length === 0) {
        container.innerHTML = '<tr><td colspan="5" class="text-center py-4">Your cart is empty.</td></tr>';
        totalEl.innerText = '0.00';
        return;
    }

    let total = 0;
    container.innerHTML = cart.map(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        return `
            <tr>
                <td>
                    <div class="d-flex align-items-center">
                        <img src="${item.imageUrl}" alt="${item.name}" style="width: 50px; height: 50px; object-fit: cover; margin-right: 10px; border-radius: 4px;">
                        ${item.name}
                    </div>
                </td>
                <td>$${item.price}</td>
                <td>
                    <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-secondary" onclick="updateCartQuantity(${item.id}, -1)">-</button>
                        <span class="btn btn-outline-secondary disabled" style="color: black; width: 40px;">${item.quantity}</span>
                        <button class="btn btn-outline-secondary" onclick="updateCartQuantity(${item.id}, 1)">+</button>
                    </div>
                </td>
                <td>$${itemTotal.toFixed(2)}</td>
                <td>
                    <button class="btn btn-danger btn-sm rounded-circle" onclick="removeFromCart(${item.id})">&times;</button>
                </td>
            </tr>
        `;
    }).join('');

    totalEl.innerText = total.toFixed(2);
}

// --- Admin Modal Logic ---
let isEditing = false;
let editingId = null;

function openAddModal() {
    isEditing = false;
    document.getElementById('modalTitle').innerText = 'Add Product';
    document.getElementById('productForm').reset();
    new bootstrap.Modal(document.getElementById('productModal')).show();
}

function openEditModal(id) {
    isEditing = true;
    editingId = id;
    const product = getProducts().find(p => p.id == id);
    
    document.getElementById('modalTitle').innerText = 'Edit Product';
    document.getElementById('pName').value = product.name;
    document.getElementById('pDesc').value = product.description;
    document.getElementById('pPrice').value = product.price;
    document.getElementById('pImg').value = product.imageUrl;
    
    new bootstrap.Modal(document.getElementById('productModal')).show();
}

function handleProductSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('pName').value;
    const description = document.getElementById('pDesc').value;
    const price = parseFloat(document.getElementById('pPrice').value);
    const imageUrl = document.getElementById('pImg').value;

    const productData = { name, description, price, imageUrl };

    if (isEditing) {
        updateProduct(editingId, productData);
    } else {
        addProduct(productData);
    }

    bootstrap.Modal.getInstance(document.getElementById('productModal')).hide();
}
