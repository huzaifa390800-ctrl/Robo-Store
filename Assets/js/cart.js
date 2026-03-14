// ====================== CART MODULE ======================
const Cart = (() => {
    const STORAGE_KEY = "robotstore_cart";

    function getAll() {
        try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
        catch { return []; }
    }

    function saveAll(items) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }

    function getCount() {
        return getAll().reduce((sum, item) => sum + item.qty, 0);
    }

    function remove(id) {
        saveAll(getAll().filter(item => item.id !== id));
        updateBadge();
    }

    function updateBadge() {
        const badge = document.getElementById("cartCount");
        if(!badge) return;
        const count = getCount();
        badge.textContent = count;
        badge.style.display = count > 0 ? "flex" : "none";
        badge.style.animation = "none";
        requestAnimationFrame(() => { badge.style.animation = ""; });
    }

    return {
        getAll,
        add: function(item, qty=1) {
            const items = getAll();
            const existing = items.find(i => i.id === item.id);
            if(existing) existing.qty += qty;
            else items.push({...item, qty});
            saveAll(items);
            updateBadge();
            return items;
        },
        remove,
        updateQty: function(id, qty) {
            const items = getAll();
            const item = items.find(i => i.id === id);
            if(item) {
                if(qty <= 0) return remove(id);
                item.qty = qty;
                saveAll(items);
                updateBadge();
            }
        },
        clear: function() { saveAll([]); updateBadge(); },
        subtotal: function() { return getAll().reduce((sum, item) => sum + item.price*item.qty, 0); },
        count: getCount,
        updateBadge,
        init: updateBadge
    };
})();

const SHIPPING_THRESHOLD = 500;
const TAX_RATE = 0.08;

// ====================== TOAST FUNCTION ======================
function showToast(msg, type="success", code=null, duration=10000) {
    let container = $("#toast-container");
    if(!container.length) $("body").append('<div id="toast-container"></div>');

    const icons = { success:"fa-check-circle", error:"fa-exclamation-circle", info:"fa-info-circle" };
    const icon = type === "error" ? "fa-exclamation-circle" : "fa-check-circle";

    const toast = $(`
        <div class="toast ${type}">
            <div class="toast-title">
                <i class="fas ${icon}" style="color: ${type==="success"?"#10b981":"#00d4ff"}"></i>
                ${msg}
                <span class="toast-close"><i class="fas fa-times"></i></span>
            </div>
            ${type==="success"?`
            <div style="margin-top:8px;">
                <span class="toast-code">${code || "ORD-"+Math.floor(1e5+9e5*Math.random())}</span>
                <div style="font-size:0.85rem;margin-top:6px;color:#aaa;">
                    <i class="fas fa-envelope"></i> Confirmation sent to your email
                </div>
            </div>`:""}
        </div>
    `);

    $("#toast-container").append(toast);
    toast.find(".toast-close").on("click", () => toast.remove());
    setTimeout(() => toast.remove(), duration);
}

// ====================== ORDER FORM ======================
function showOrderForm() {
    const container = $("#orderFormContainer");
    if(!container.length) return;

    container.html(`
        <h3><i class="fas fa-robot" style="margin-right:10px"></i> Complete Your Order</h3>
        <div class="form-grid">
            <div class="form-field">
                <label>Full Name *</label>
                <input type="text" id="orderName" placeholder="John Doe" value="Alex Rivera">
            </div>
            <div class="form-field">
                <label>Email Address *</label>
                <input type="email" id="orderEmail" placeholder="john@example.com" value="customer@robo.com">
            </div>
            <div class="form-field full-width">
                <label>Street Address *</label>
                <input type="text" id="orderAddress" placeholder="123 Main St" value="42 Robotics Avenue">
            </div>
            <div class="form-field">
                <label>City *</label>
                <input type="text" id="orderCity" placeholder="New York" value="Neo Tokyo">
            </div>
            <div class="form-field">
                <label>ZIP / Postal Code *</label>
                <input type="text" id="orderZip" placeholder="10001" value="98109">
            </div>
            <div class="form-field">
                <label>Country *</label>
                <select id="orderCountry">
                    <option value="US" selected>United States</option>
                    <option value="CA">Canada</option>
                    <option value="UK">United Kingdom</option>
                    <option value="AU">Australia</option>
                    <option value="PK">Pakistan</option>
                </select>
            </div>
            <div class="form-field">
                <label>Phone Number *</label>
                <input type="tel" id="orderPhone" placeholder="+1 234 567 890" value="555-0123-4567">
            </div>
            <div class="form-field full-width">
                <label>Order Notes (Optional)</label>
                <textarea id="orderNotes" rows="3" placeholder="Special instructions..."></textarea>
            </div>
            <div class="form-actions">
                <button class="btn btn-outline" id="cancelOrder"><i class="fas fa-times"></i> Cancel</button>
                <button class="btn btn-primary" id="placeOrder"><i class="fas fa-check-circle"></i> Place Order</button>
            </div>
        </div>
        <p style="font-size:0.8rem;color:#888;margin-top:1rem;">* All fields marked with * are required</p>
    `);

    container.show();
    $("html,body").animate({scrollTop: container.offset().top - $(window).height()/2}, 500);

    $("#cancelOrder").on("click", () => container.hide());
    $("#placeOrder").on("click", () => validateAndPlaceOrder());
}

function validateAndPlaceOrder() {
    const n = $("#orderName").val().trim(),
          t = $("#orderEmail").val().trim(),
          o = $("#orderAddress").val().trim(),
          e = $("#orderCity").val().trim(),
          a = $("#orderZip").val().trim(),
          i = $("#orderCountry").val(),
          r = $("#orderPhone").val().trim();

    if (!(n && t && o && e && a && i && r)) { showToast("Please fill in all required fields","error"); return false; }
    if (!t.includes("@") || !t.includes(".")) { showToast("Please enter a valid email address","error"); return false; }
    if (r.length < 6) { showToast("Please enter a valid phone number","error"); return false; }
    if (a.length < 3) { showToast("Please enter a valid ZIP code","error"); return false; }

    // Success
    showToast("Order placed successfully!", "success", "RBT-"+Math.floor(1e3+9e3*Math.random())+"-"+Math.floor(1e3+9e3*Math.random()), 10000);

    // Clear cart after order
    Cart.clear();
    renderCart();

    setTimeout(() => $("#orderFormContainer").hide(), 3000);
    return true;
}

// ====================== CART RENDER & ACTIONS ======================
function renderCart() {
    const items = Cart.getAll();
    const container = $("#cartContent");
    if(!container.length) return;

    if(items.length === 0) {
        container.html(`
            <div class="empty-cart">
                <i class="fas fa-robot"></i>
                <h3>Your cart is empty</h3>
                <p>Looks like you haven't added any robots yet.</p>
                <a href="shop.html" class="btn btn-primary"><i class="fas fa-shopping-bag"></i> Start Shopping</a>
            </div>
        `);
        return;
    }

    const subtotal = Cart.subtotal();
    const freeShipping = subtotal >= SHIPPING_THRESHOLD;
    const shippingCost = freeShipping ? 0 : 29.99;
    const tax = (subtotal + shippingCost) * TAX_RATE;
    const total = subtotal + shippingCost + tax;

    const htmlItems = items.map(item => `
        <div class="cart-item" id="cartItem-${item.id}">
            <div class="cart-item-img"><img src="../${item.image}" alt="${item.name}" onerror="this.src='https://placehold.co/90x90/12121f/00d4ff?text=Robot'"></div>
            <div class="cart-item-info">
                <div class="cart-item-name"><a href="product.html?id=${item.id}" style="color:inherit">${item.name}</a></div>
                <div class="cart-item-cat">${item.category}</div>
                <div class="cart-item-price" style="margin-top:.5rem">$${item.price.toLocaleString()}</div>
            </div>
            <div style="display:flex;align-items:center;gap:.75rem;flex-wrap:wrap">
                <div class="qty-controls">
                    <button class="qty-btn" data-id="${item.id}" data-delta="-1">-</button>
                    <span class="qty-val">${item.qty}</span>
                    <button class="qty-btn" data-id="${item.id}" data-delta="1">+</button>
                </div>
                <div style="font-family:var(--font-display);color:var(--primary);min-width:80px;text-align:right">$${(item.price*item.qty).toLocaleString()}</div>
                <button class="cart-item-remove" data-id="${item.id}" title="Remove"><i class="fas fa-trash"></i></button>
            </div>
        </div>
    `).join("");

    container.html(`
        <div class="cart-layout">
            <div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;flex-wrap:wrap;gap:.5rem">
                    <h3 style="font-size:1.1rem">${items.length} item${items.length!==1?"s":""} in your cart</h3>
                    <button class="btn btn-outline btn-sm" id="clearCart"><i class="fas fa-trash"></i> Clear Cart</button>
                </div>
                ${htmlItems}
                <a href="shop.html" class="btn btn-outline" style="margin-top:1rem;margin-bottom:1rem; display:flex;justify-content:center;"><i class="fas fa-arrow-left"></i> Continue Shopping</a>
            </div>
            <div class="cart-summary">
                <h3>Order Summary</h3>
                ${freeShipping?'<div style="background:rgba(16,185,129,.08);border:1px solid rgba(16,185,129,.2);border-radius:var(--radius);padding:.75rem;font-size:.82rem;margin-bottom:1.25rem;color:#10b981"><i class="fas fa-check-circle"></i> You qualify for <strong>FREE shipping!</strong></div>':
                    `<div style="background:rgba(0,212,255,.08);border:1px solid rgba(0,212,255,.2);border-radius:var(--radius);padding:.75rem;font-size:.82rem;margin-bottom:1.25rem;color:var(--primary)"><i class="fas fa-truck"></i> Add $${(SHIPPING_THRESHOLD-subtotal).toFixed(2)} more for <strong>FREE shipping!</strong></div>`}
                <div class="summary-row"><span>Subtotal</span><span>$${subtotal.toLocaleString()}</span></div>
                <div class="summary-row"><span>Shipping</span><span>${freeShipping?'<span style="color:#10b981">FREE</span>':"$"+shippingCost.toFixed(2)}</span></div>
                <div class="summary-row"><span>Tax (8%)</span><span>$${tax.toFixed(2)}</span></div>
                <div class="summary-row total"><span>Total</span><span class="summary-total-price">$${total.toFixed(2)}</span></div>
                <div class="coupon-form">
                    <input type="text" class="coupon-input" id="couponInput" placeholder="Coupon code…">
                    <button class="btn btn-outline btn-sm" id="applyCoupon">Apply</button>
                </div>
                <button class="btn btn-primary" style="width:100%;justify-content:center;margin-bottom:.75rem" id="checkoutBtn"><i class="fas fa-lock"></i> Secure Checkout - $${total.toFixed(2)}</button>
                <div style="display:flex;gap:.5rem;flex-wrap:wrap;justify-content:center;margin-top:.75rem">
                    <img src="../Assets/images/bankcards.webp" alt="Visa" style="height:60px;">
                </div>
            </div>
        </div>
    `);

    $(".qty-btn").on("click", function(){ changeQty($(this).data("id"), parseInt($(this).data("delta"))) });
    $(".cart-item-remove").on("click", function(){ removeItem($(this).data("id")) });
    $("#clearCart").on("click", () => clearAll());
    $("#applyCoupon").on("click", () => applyCoupon());
    $("#checkoutBtn").on("click", () => checkout());
}

function changeQty(id, delta) {
    const item = Cart.getAll().find(i => i.id === id);
    if(item) {
        const newQty = item.qty + delta;
        if(newQty <= 0) Cart.remove(id);
        else Cart.updateQty(id, newQty);
        renderCart();
    }
}

function removeItem(id) {
    Cart.remove(id);
    showToast("Item removed from cart","info");
    renderCart();
}

function clearAll() {
    Cart.clear();
    showToast("Cart cleared","info");
    renderCart();
}

function applyCoupon() {
    const code = $("#couponInput").val()?.trim().toUpperCase();
    if(code === "ROBOT20") showToast("🎉 Coupon ROBOT20 applied! 20% off!","success");
    else showToast("Invalid coupon code","error");
}

function checkout() {
    showOrderForm();
}

// ====================== INIT ======================
$(() => {
    renderCart();
    $("#orderFormContainer").hide();
});