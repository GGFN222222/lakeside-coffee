// === Mobile Menu Toggle ===
const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const navLinks = document.querySelector('.nav-links');

if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        mobileMenuBtn.classList.toggle('active');
    });

    // Close menu when link is clicked
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            mobileMenuBtn.classList.remove('active');
        });
    });
}

// === Header Scroll Effect ===
const header = document.querySelector('.header');
if (header && !header.classList.contains('header-solid')) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}

// === Menu Tabs ===
const tabBtns = document.querySelectorAll('.tab-btn');
const menuCategories = document.querySelectorAll('.menu-category');

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Remove active class from all buttons and categories
        tabBtns.forEach(b => b.classList.remove('active'));
        menuCategories.forEach(cat => cat.classList.remove('active'));

        // Add active class to clicked button and corresponding category
        btn.classList.add('active');
        const category = document.getElementById(btn.dataset.category);
        if (category) {
            category.classList.add('active');
        }
    });
});

// === Shopping Cart ===
class ShoppingCart {
    constructor() {
        this.items = this.loadCart();
        this.init();
    }

    init() {
        this.addMenuItemListeners();
        this.updateCartUI();
    }

    addMenuItemListeners() {
        document.querySelectorAll('.menu-item').forEach(item => {
            const addBtn = item.querySelector('.add-to-cart-btn');
            if (addBtn) {
                addBtn.addEventListener('click', () => {
                    const name = item.querySelector('.menu-item-header h3').textContent;
                    const priceText = item.querySelector('.price').textContent;
                    const price = parseInt(priceText.replace(/\D/g, ''));
                    this.addItem({ name, price });
                });
            }
        });
    }

    addItem(item) {
        const existingItem = this.items.find(i => i.name === item.name);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.items.push({ ...item, quantity: 1 });
        }
        this.saveCart();
        this.updateCartUI();
        this.showNotification(`${item.name} додано до кошика ✓`);
    }

    removeItem(index) {
        this.items.splice(index, 1);
        this.saveCart();
        this.updateCartUI();
    }

    updateQuantity(index, quantity) {
        if (quantity > 0) {
            this.items[index].quantity = quantity;
        } else {
            this.removeItem(index);
        }
        this.saveCart();
        this.updateCartUI();
    }

    saveCart() {
        localStorage.setItem('lakeside-cart', JSON.stringify(this.items));
    }

    loadCart() {
        const saved = localStorage.getItem('lakeside-cart');
        return saved ? JSON.parse(saved) : [];
    }

    getTotalPrice() {
        return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }

    getTotalItems() {
        return this.items.reduce((sum, item) => sum + item.quantity, 0);
    }

    updateCartUI() {
        const cartCount = document.querySelector('.cart-count');
        const cartTotal = document.querySelector('.cart-total');
        const cartItems = document.querySelector('.cart-items');

        if (cartCount) {
            cartCount.textContent = this.getTotalItems();
            cartCount.style.display = this.getTotalItems() > 0 ? 'flex' : 'none';
        }

        if (cartTotal) {
            cartTotal.textContent = `${this.getTotalPrice()} ₴`;
        }

        if (cartItems) {
            cartItems.innerHTML = '';

            if (this.items.length === 0) {
                cartItems.innerHTML = '<p class="cart-empty">Ваш кошик порожній 😔<br><br>Виберіть улюблені напої та ласощі</p>';
                return;
            }

            this.items.forEach((item, index) => {
                const itemEl = document.createElement('div');
                itemEl.className = 'cart-item';
                itemEl.innerHTML = `
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p class="cart-item-price">${item.price} ₴</p>
                    </div>
                    <div class="cart-item-controls">
                        <button class="qty-btn minus" data-index="${index}" title="Зменшити">−</button>
                        <span class="qty">${item.quantity}</span>
                        <button class="qty-btn plus" data-index="${index}" title="Збільшити">+</button>
                    </div>
                    <button class="remove-btn" data-index="${index}" title="Видалити">✕</button>
                `;
                cartItems.appendChild(itemEl);
            });

            // Add event listeners for quantity buttons
            document.querySelectorAll('.qty-btn.minus').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const index = parseInt(e.target.dataset.index);
                    this.updateQuantity(index, this.items[index].quantity - 1);
                });
            });

            document.querySelectorAll('.qty-btn.plus').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const index = parseInt(e.target.dataset.index);
                    this.updateQuantity(index, this.items[index].quantity + 1);
                });
            });

            // Add event listeners for remove buttons
            document.querySelectorAll('.remove-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const index = parseInt(e.target.dataset.index);
                    this.removeItem(index);
                });
            });
        }
    }

    showNotification(message) {
        const container = document.querySelector('.notification-container') || 
                         document.body;
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        container.appendChild(notification);

        setTimeout(() => notification.classList.add('show'), 10);
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 2500);
    }

    clearCart() {
        this.items = [];
        this.saveCart();
        this.updateCartUI();
    }
}

// === Cart Modal ===
function setupCartModal() {
    const cartBtn = document.querySelector('.cart-btn');
    const cartModal = document.querySelector('.cart-modal');
    const closeCartBtn = document.querySelector('.close-cart-btn');
    const cartOverlay = document.querySelector('.cart-overlay');

    if (!cartBtn || !cartModal) return;

    cartBtn.addEventListener('click', () => {
        cartModal.classList.add('active');
        cartOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    });

    const closeCart = () => {
        cartModal.classList.remove('active');
        cartOverlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    };

    closeCartBtn?.addEventListener('click', closeCart);

    cartOverlay?.addEventListener('click', closeCart);

    // Close cart when pressing Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && cartModal.classList.contains('active')) {
            closeCart();
        }
    });

    // Checkout button
    const checkoutBtn = document.querySelector('.checkout-btn');
    checkoutBtn?.addEventListener('click', () => {
        if (cart.getTotalItems() === 0) {
            alert('Ваш кошик порожній!');
            return;
        }
        
        const total = cart.getTotalPrice();
        alert(`✓ Дякуємо за замовлення!\n\nСума: ${total} ₴\n\nВаше замовлення відправлено на кухню.\nСередній час приготування: 15-20 хвилин.`);
        cart.clearCart();
        closeCart();
    });
}

// === Initialize ===
let cart;
document.addEventListener('DOMContentLoaded', () => {
    cart = new ShoppingCart();
    setupCartModal();
});