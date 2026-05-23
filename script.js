// --- CENTRALIZED PRODUCT DATABASE ---
const catalog = [
    {
        id: "prod-sneakers",
        title: "Futuristic Trainers",
        desc: "Constructed with breathability matrix mesh padding and vulcanized architectural traction plates. Designed for responsive movement across shifting landscapes.",
        price: 140.00,
        rating: 5,
        img: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&q=80&w=600",
        colors: [
            {
                name: "Alabaster White",
                img: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&q=80&w=600"
            },
            {
                name: "Obsidian Black",
                img: "black.png"
            },
            {
                name: "Crimson Red",
                img: "red.png"
            }
        ],
        sizes: ["8", "9", "10", "11"]
    },
    {
        id: "prod-backpack",
        title: "Minimalist Backpack",
        desc: "The design takes inspiration from raw architectural geometry and is built cleanly to house your devices.",
        price: 120.00,
        rating: 5,
        img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=600",
        colors: [
            { name: "Original Black" },
            { name: "Tech Blue" },
            { name: "Desert Tan" }
        ],
        sizes: ["Regular", "Oversized"]
    },
    {
        id: "prod-shell",
        title: "Tech Utility Shell",
        desc: "Engineered waterproof fabrics meet city aesthetics with storm-guard trims and utility pockets.",
        price: 185.00,
        rating: 4,
        img: "https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&q=80&w=600",
        colors: [
            { name: "Storm Blue" },
            { name: "Stealth Black" },
            { name: "Alert Orange" }
        ],
        sizes: ["S", "M", "L", "XL"]
    }
];

// --- APP STATE ---
let currentCart = [];
let activeTargetProduct = null;
let activeSelectedColor = null;
let activeSelectedSize = "";

// --- ELEMENTS ---
const catalogGrid = document.getElementById('catalog-grid');
const cartSidebar = document.getElementById('cart-sidebar');
const cartOverlay = document.getElementById('cart-overlay');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartTotalDisplay = document.getElementById('cart-total-display');
const productModal = document.getElementById('product-modal');
const modalImg = document.getElementById('modal-img');
const modalTitle = document.getElementById('modal-title');
const modalRating = document.getElementById('modal-rating-container');
const modalPrice = document.getElementById('modal-price');
const modalDesc = document.getElementById('modal-desc');
const modalColorsContainer = document.getElementById('modal-colors');
const modalSizesContainer = document.getElementById('modal-sizes');
const modalAddBtn = document.getElementById('modal-add-to-cart');

// COUNTER DISPLAY HOOKS
const cartBadge = document.getElementById('cart-badge');
const cartOpenBtn = document.getElementById('cart-open-btn');

// CHECKOUT ELEMENTS
const checkoutOverlay = document.getElementById('checkout-overlay');
const checkoutCloseBtn = document.getElementById('checkout-close-btn');
const checkoutForm = document.getElementById('checkout-form');
const checkoutTriggerBtn = document.querySelector('.checkout-btn');

// HERO ELEMENTS
const heroTitle = document.getElementById('product-title');
const heroDesc = document.getElementById('product-desc');
const heroImg = document.getElementById('main-product-img');

// --- RENDER CATALOG PRODUCTS ---
function renderCatalog() {
    if (!catalogGrid) return;
    catalogGrid.innerHTML = "";
    catalog.forEach(product => {
        const card = document.createElement('div');
        card.className = "product-card";
        card.setAttribute('data-id', product.id);
        card.innerHTML = `
            <img src="${product.img}" alt="${product.title}">
            <h3>${product.title}</h3>
            <p>$${product.price.toFixed(2)}</p>
            <button class="add-catalog-btn">
                Add to Cart
            </button>
        `;
        catalogGrid.appendChild(card);
    });
}

// --- PRODUCT QUICK VIEW MODAL ---
function openProductModal(product) {
    activeTargetProduct = product;
    activeSelectedColor = product.colors[0];
    activeSelectedSize = product.sizes[0];

    if (modalImg) modalImg.src = activeSelectedColor.img || product.img;
    if (modalTitle) modalTitle.textContent = product.title;
    if (modalPrice) modalPrice.textContent = `$${product.price.toFixed(2)}`;
    if (modalDesc) modalDesc.textContent = product.desc;

    if (modalRating) {
        modalRating.innerHTML = "";
        for(let i = 0; i < 5; i++) {
            const star = document.createElement('i');
            star.className = i < product.rating ? "ri-star-fill" : "ri-star-line";
            modalRating.appendChild(star);
        }
    }

    if (modalColorsContainer) {
        modalColorsContainer.innerHTML = "";
        product.colors.forEach(colorObj => {
            const swatch = document.createElement('div');
            swatch.className = `swatch ${colorObj.name === activeSelectedColor.name ? 'selected' : ''}`;

            if(colorObj.name.includes("White")) swatch.style.background = "#ebebeb";
            else if(colorObj.name.includes("Black")) swatch.style.background = "#111";
            else if(colorObj.name.includes("Red")) swatch.style.background = "#e63946";
            else if(colorObj.name.includes("Blue")) swatch.style.background = "#1d3557";
            else if(colorObj.name.includes("Orange")) swatch.style.background = "#f4a261";
            else swatch.style.background = "#888";

            swatch.addEventListener('click', (e) => {
                e.stopPropagation();
                document.querySelectorAll('.swatch').forEach(s => s.classList.remove('selected'));
                swatch.classList.add('selected');
                activeSelectedColor = colorObj;
                if (modalImg) modalImg.src = colorObj.img || product.img;
            });
            modalColorsContainer.appendChild(swatch);
        });
    }

    if (modalSizesContainer) {
        modalSizesContainer.innerHTML = "";
        product.sizes.forEach(size => {
            const chip = document.createElement('div');
            chip.className = `size-chip ${size === activeSelectedSize ? 'selected' : ''}`;
            chip.textContent = size;

            chip.addEventListener('click', (e) => {
                e.stopPropagation();
                document.querySelectorAll('.size-chip').forEach(c => c.classList.remove('selected'));
                chip.classList.add('selected');
                activeSelectedSize = size;
            });
            modalSizesContainer.appendChild(chip);
        });
    }

    if (productModal) productModal.classList.add('open');
}

function closeProductModal() {
    if (productModal) productModal.classList.remove('open');
    activeTargetProduct = null;
}

// --- UPGRADED: GIANT BLACK DOT FLYING PARTICLE ANIMATION ---
function runFlyParticleAnimation(clickedElement) {
    if (!clickedElement || !cartOpenBtn) return;

    const btnRect = clickedElement.getBoundingClientRect();
    const cartRect = cartOpenBtn.getBoundingClientRect();

    const dot = document.createElement('div');
    
    // Inline setup supporting enhanced visible footprint parameters
    dot.style.position = 'fixed';
    dot.style.top = `${btnRect.top + btnRect.height / 2 - 12}px`;
    dot.style.left = `${btnRect.left + btnRect.width / 2 - 12}px`;
    dot.style.width = '24px'; // Double baseline density structural boundaries
    dot.style.height = '24px';
    dot.style.backgroundColor = '#000000';
    dot.style.borderRadius = '50%';
    dot.style.zIndex = '99999';
    dot.style.pointerEvents = 'none';
    dot.style.transition = 'all 0.85s cubic-bezier(0.19, 1, 0.22, 1)';

    document.body.appendChild(dot);

    requestAnimationFrame(() => {
        dot.style.top = `${cartRect.top + cartRect.height / 2 - 8}px`;
        dot.style.left = `${cartRect.left + cartRect.width / 2 - 8}px`;
        dot.style.transform = 'scale(0.3)'; // Scale fluid drop cleanly into floating position
        dot.style.opacity = '0.5';
    });

    setTimeout(() => {
        dot.remove();
        if(cartBadge) {
            cartBadge.classList.add('bump');
            setTimeout(() => cartBadge.classList.remove('bump'), 200);
        }
    }, 850);
}

// --- ADD TO CART SYSTEM ---
function addItemToCart(productId, colorName, size) {
    const productData = catalog.find(p => p.id === productId);
    if (!productData) return;

    const matchedColorObj = productData.colors.find(c => c.name === colorName) || productData.colors[0];

    const existingItem = currentCart.find(item => 
        item.id === productId && 
        item.color === matchedColorObj.name && 
        item.size === size
    );

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        currentCart.push({
            id: productId,
            title: productData.title,
            price: productData.price,
            img: matchedColorObj.img || productData.img,
            color: matchedColorObj.name,
            size: size,
            quantity: 1
        });
    }

    renderCart();
    // Auto-open call successfully scrubbed out so sidebar remains hidden until clicked
}

// --- RENDER INTERACTIVE CART ---
function renderCart() {
    if (!cartItemsContainer) return;
    cartItemsContainer.innerHTML = "";
    
    let grandTotal = 0;
    let totalItemsCount = 0;

    currentCart.forEach((item) => {
        grandTotal += (item.price * item.quantity);
        totalItemsCount += item.quantity;
    });

    // RUN TIME SYNC FOR NOTIFICATIONS COUNT SYSTEMS
    if(cartBadge) {
        if(totalItemsCount > 0) {
            cartBadge.textContent = totalItemsCount;
            cartBadge.classList.add('visible');
        } else {
            cartBadge.classList.remove('visible');
        }
    }

    if(currentCart.length === 0){
        cartItemsContainer.innerHTML = '<p class="cart-empty-message">Your cart is empty.</p>';
        if (cartTotalDisplay) cartTotalDisplay.textContent = "$0.00";
        return;
    }

    currentCart.forEach((item, index) => {
        const itemRow = document.createElement('div');
        itemRow.className = "cart-item";
        itemRow.innerHTML = `
            <div class="cart-item-img-wrapper">
                <img src="${item.img}" alt="${item.title}">
            </div>
            <div class="item-details">
                <div class="item-title-row">
                    <h4>${item.title}</h4>
                    <button class="remove-item-btn" data-index="${index}">
                        <i class="ri-delete-bin-line"></i>
                    </button>
                </div>
                <div class="item-meta-display">
                    ${item.color} | ${item.size}
                </div>
                <p class="item-price-display">
                    $${(item.price * item.quantity).toFixed(2)}
                </p>
                <div class="quantity-control">
                    <button class="qty-btn dec-qty-btn" data-index="${index}">-</button>
                    <span class="qty-number">${item.quantity}</span>
                    <button class="qty-btn inc-qty-btn" data-index="${index}">+</button>
                </div>
            </div>
        `;
        cartItemsContainer.appendChild(itemRow);
    });

    if (cartTotalDisplay) cartTotalDisplay.textContent = `$${grandTotal.toFixed(2)}`;
}

// --- CART EVENT HANDLING DELEGATION ---
if (cartItemsContainer) {
    cartItemsContainer.addEventListener('click', (e) => {
        const removeBtn = e.target.closest('.remove-item-btn');
        if(removeBtn) {
            const index = parseInt(removeBtn.getAttribute('data-index'));
            currentCart.splice(index, 1);
            renderCart();
            return;
        }

        const incBtn = e.target.closest('.inc-qty-btn');
        if(incBtn) {
            const index = parseInt(incBtn.getAttribute('data-index'));
            currentCart[index].quantity += 1;
            renderCart();
            return;
        }

        const decBtn = e.target.closest('.dec-qty-btn');
        if(decBtn) {
            const index = parseInt(decBtn.getAttribute('data-index'));
            if(currentCart[index].quantity > 1) {
                currentCart[index].quantity -= 1;
            } else {
                currentCart.splice(index, 1);
            }
            renderCart();
            return;
        }
    });
}

// --- MAIN GRID TRACKING SYSTEM ---
if (catalogGrid) {
    catalogGrid.addEventListener('click', (e) => {
        const card = e.target.closest('.product-card');
        if(!card) return;

        const productId = card.getAttribute('data-id');
        const product = catalog.find(p => p.id === productId);

        if(e.target.classList.contains('add-catalog-btn')){
            e.stopPropagation();
            
            runFlyParticleAnimation(e.target);
            
            addItemToCart(
                productId,
                product.colors[0].name,
                product.sizes[0]
            );
        } else {
            openProductModal(product);
        }
    });
}

// --- QUICK-VIEW MODAL EVENTS ---
if (modalAddBtn) {
    modalAddBtn.addEventListener('click', (e) => {
        if(activeTargetProduct){
            runFlyParticleAnimation(modalAddBtn);

            addItemToCart(
                activeTargetProduct.id,
                activeSelectedColor.name,
                activeSelectedSize
            );
            closeProductModal();
        }
    });
}

// --- SIDEBAR DRAWER TOGGLES ---
function openCart(){
    if (cartSidebar) cartSidebar.classList.add('open');
    if (cartOverlay) cartOverlay.classList.add('visible');
}

function closeCart(){
    if (cartSidebar) cartSidebar.classList.remove('open');
    if (cartOverlay) cartOverlay.classList.remove('visible');
}

if (cartOpenBtn) cartOpenBtn.addEventListener('click', openCart);
const cartCloseElement = document.getElementById('cart-close-btn');
if (cartCloseElement) cartCloseElement.addEventListener('click', closeCart);
if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

const modalCloseElement = document.getElementById('modal-close-btn');
if (modalCloseElement) modalCloseElement.addEventListener('click', closeProductModal);
if (productModal) {
    productModal.addEventListener('click', (e) => {
        if(e.target === productModal){
            closeProductModal();
        }
    });
}

// --- INTERACTIVE CHECKOUT GATEWAY ---
if (checkoutTriggerBtn) {
    checkoutTriggerBtn.addEventListener('click', () => {
        if(currentCart.length === 0) {
            alert("Your shopping cart is currently empty!");
            return;
        }
        closeCart();
        if (checkoutOverlay) checkoutOverlay.classList.add('open');
    });
}

if (checkoutCloseBtn) {
    checkoutCloseBtn.addEventListener('click', () => {
        checkoutOverlay.classList.remove('open');
    });
}

if (checkoutOverlay) {
    checkoutOverlay.addEventListener('click', (e) => {
        if(e.target === checkoutOverlay) {
            checkoutOverlay.classList.remove('open');
        }
    });
}

if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        alert("Thank you for your purchase from Night Market!");
        currentCart = [];
        renderCart();
        if (checkoutOverlay) checkoutOverlay.classList.remove('open');
    });
}

// --- DYNAMIC HERO IMAGE CONTROLLERS ---
const heroProducts = [
    {
        title: "Backpack",
        desc: "The design takes inspiration from raw architectural geometry and is built cleanly to house your devices.",
        img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=1000"
    },
    {
        title: "Futuristic Trainers",
        desc: "Constructed with breathability matrix mesh padding and vulcanized architectural traction plates.",
        img: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&q=80&w=1000"
    },
    {
        title: "Tech Utility Shell",
        desc: "Engineered waterproof fabrics meet city aesthetics with storm-guard trims and utility pockets.",
        img: "https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&q=80&w=1000"
    }
];

let heroIndex = 0;

function updateHeroProduct() {
    if (!heroTitle || !heroDesc || !heroImg) return;
    const current = heroProducts[heroIndex];
    const nextImage = new Image();
    nextImage.src = current.img;

    nextImage.onload = () => {
        heroTitle.style.opacity = "0";
        heroTitle.style.transform = "translateY(30px)";
        heroDesc.style.opacity = "0";
        heroDesc.style.transform = "translateY(30px)";
        heroImg.style.opacity = "0";
        heroImg.style.transform = "scale(1.05)";

        setTimeout(() => {
            heroImg.src = current.img;
            heroTitle.textContent = current.title;
            heroDesc.textContent = current.desc;

            heroImg.style.opacity = "1";
            heroImg.style.transform = "scale(1)";
            heroTitle.style.opacity = "1";
            heroTitle.style.transform = "translateY(0px)";
            heroDesc.style.opacity = "1";
            heroDesc.style.transform = "translateY(0px)";
        }, 400);
    };
}

const nextProductElement = document.getElementById('next-product-btn');
if (nextProductElement) {
    nextProductElement.addEventListener('click', () => {
        heroIndex = (heroIndex + 1) % heroProducts.length;
        updateHeroProduct();
    });
}

setInterval(() => {
    heroIndex = (heroIndex + 1) % heroProducts.length;
    updateHeroProduct();
}, 6000);

const heroDetailsElement = document.getElementById('hero-details-btn');
if (heroDetailsElement) {
    heroDetailsElement.addEventListener('click', () => {
        const section = document.getElementById('products-section');
        if (section) section.scrollIntoView({ behavior: 'smooth' });
    });
}

// --- SETUP ENGINE INITIALIZATION ---
renderCatalog();
renderCart();