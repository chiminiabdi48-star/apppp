// Checkout Page JavaScript

const API_URL = '/api';
let cartItems = [];
let orderData = {};

const sessionId = localStorage.getItem('nexus_session') || generateSessionId();

function generateSessionId() {
    const id = 'sess_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
    localStorage.setItem('nexus_session', id);
    return id;
}

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    loadCart();
    setupPaymentListeners();
});

// Load cart from API
async function loadCart() {
    try {
        const response = await fetch(`${API_URL}/cart/${sessionId}`);
        const data = await response.json();
        
        cartItems = data.map(item => ({
            ...item.product,
            quantity: item.quantity
        }));
        
        renderCart();
        updateSummary();
    } catch (error) {
        console.error('Error loading cart:', error);
        showEmptyCart();
    }
}

// Render cart items
function renderCart() {
    const container = document.getElementById('cartItems');
    
    if (cartItems.length === 0) {
        showEmptyCart();
        return;
    }
    
    container.innerHTML = cartItems.map(item => `
        <div class="cart-item" data-id="${item._id}">
            <div class="cart-item-image">
                <img src="${item.images[0]}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/100'">
            </div>
            <div class="cart-item-details">
                <p class="cart-item-category">${translateCategory(item.category)}</p>
                <h4 class="cart-item-name">${item.name}</h4>
                <div class="cart-item-quantity">
                    <button class="qty-btn" onclick="updateQuantity('${item._id}', ${item.quantity - 1})">-</button>
                    <span class="qty-value">${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQuantity('${item._id}', ${item.quantity + 1})">+</button>
                </div>
                <p class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</p>
            </div>
            <button class="cart-item-remove" onclick="removeItem('${item._id}')">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
                </svg>
            </button>
        </div>
    `).join('');
}

// Show empty cart
function showEmptyCart() {
    const container = document.getElementById('cartItems');
    container.innerHTML = `
        <div class="empty-cart">
            <div class="empty-cart-icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/>
                    <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
                </svg>
            </div>
            <h3>السلة فارغة</h3>
            <p>لم تقم بإضافة أي منتجات بعد</p>
            <a href="/" class="btn-primary">تصفح المنتجات</a>
        </div>
    `;
    
    // Disable next button
    document.querySelector('.btn-next').disabled = true;
}

// Update quantity
async function updateQuantity(productId, newQuantity) {
    if (newQuantity <= 0) {
        await removeItem(productId);
        return;
    }
    
    try {
        await fetch(`${API_URL}/cart/${sessionId}/${productId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ quantity: newQuantity })
        });
        
        // Update local data
        const item = cartItems.find(i => i._id === productId);
        if (item) item.quantity = newQuantity;
        
        renderCart();
        updateSummary();
    } catch (error) {
        console.error('Error updating quantity:', error);
    }
}

// Remove item
async function removeItem(productId) {
    try {
        await fetch(`${API_URL}/cart/${sessionId}/${productId}`, {
            method: 'DELETE'
        });
        
        cartItems = cartItems.filter(i => i._id !== productId);
        renderCart();
        updateSummary();
        
        if (cartItems.length === 0) {
            showEmptyCart();
        }
    } catch (error) {
        console.error('Error removing item:', error);
    }
}

// Update summary
function updateSummary() {
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal >= 100 ? 0 : 9.99;
    const tax = subtotal * 0.08;
    const total = subtotal + shipping + tax;
    
    // Update all summary displays
    ['', '2', '3'].forEach(suffix => {
        const subtotalEl = document.getElementById(`subtotal${suffix}`);
        const shippingEl = document.getElementById(`shipping${suffix}`);
        const taxEl = document.getElementById(`tax${suffix}`);
        const totalEl = document.getElementById(`total${suffix}`);
        
        if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
        if (shippingEl) shippingEl.textContent = shipping === 0 ? 'مجاني' : `$${shipping.toFixed(2)}`;
        if (taxEl) taxEl.textContent = `$${tax.toFixed(2)}`;
        if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
    });
    
    // Store for order
    orderData.subtotal = subtotal;
    orderData.shipping = shipping;
    orderData.tax = tax;
    orderData.total = total;
}

// Navigation
function nextStep(step) {
    if (cartItems.length === 0 && step > 1) {
        alert('السلة فارغة!');
        return;
    }
    goToStep(step);
}

function prevStep(step) {
    goToStep(step);
}

function goToStep(step) {
    // Hide all steps
    document.querySelectorAll('.checkout-step').forEach(s => s.classList.add('hidden'));
    
    // Show target step
    document.getElementById(`step${step}`).classList.remove('hidden');
    
    // Update step indicators
    document.querySelectorAll('.step').forEach((s, i) => {
        s.classList.remove('active', 'completed');
        if (i + 1 < step) s.classList.add('completed');
        if (i + 1 === step) s.classList.add('active');
    });
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Validate and go to next step
function validateAndNext(step) {
    const form = document.getElementById('customerForm');
    
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    // Store customer data
    orderData.customer = {
        name: document.getElementById('customerName').value,
        email: document.getElementById('customerEmail').value,
        phone: document.getElementById('customerPhone').value,
        city: document.getElementById('customerCity').value,
        address: document.getElementById('customerAddress').value,
        notes: document.getElementById('customerNotes').value || ''
    };
    
    goToStep(step);
}

// Payment method listeners
function setupPaymentListeners() {
    const paymentInputs = document.querySelectorAll('input[name="payment"]');
    
    paymentInputs.forEach(input => {
        input.addEventListener('change', function() {
            // Hide all extra forms
            document.getElementById('creditCardForm').classList.add('hidden');
            document.getElementById('bankInfo').classList.add('hidden');
            
            // Show relevant form
            if (this.value === 'credit_card') {
                document.getElementById('creditCardForm').classList.remove('hidden');
            } else if (this.value === 'bank_transfer') {
                document.getElementById('bankInfo').classList.remove('hidden');
            }
        });
    });
}

// Submit order
async function submitOrder() {
    const paymentMethod = document.querySelector('input[name="payment"]:checked').value;
    
    const orderPayload = {
        session_id: sessionId,
        customer: orderData.customer,
        items: cartItems.map(item => ({
            product_id: item._id,
            quantity: item.quantity
        })),
        payment_method: paymentMethod
    };
    
    try {
        const response = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderPayload)
        });
        
        const result = await response.json();
        
        if (result.success) {
            // Show confirmation
            document.getElementById('orderNumber').textContent = result.order.order_number;
            
            // Show order details
            document.getElementById('orderDetails').innerHTML = `
                <div class="summary-details">
                    <div class="summary-row">
                        <span>الاسم</span>
                        <span>${orderData.customer.name}</span>
                    </div>
                    <div class="summary-row">
                        <span>البريد</span>
                        <span>${orderData.customer.email}</span>
                    </div>
                    <div class="summary-row">
                        <span>الهاتف</span>
                        <span>${orderData.customer.phone}</span>
                    </div>
                    <div class="summary-row">
                        <span>المدينة</span>
                        <span>${orderData.customer.city}</span>
                    </div>
                    <div class="summary-row">
                        <span>طريقة الدفع</span>
                        <span>${translatePayment(paymentMethod)}</span>
                    </div>
                    <div class="summary-divider"></div>
                    <div class="summary-row total">
                        <span>الإجمالي</span>
                        <span>$${orderData.total.toFixed(2)}</span>
                    </div>
                </div>
            `;
            
            // Clear local cart
            localStorage.removeItem('nexus_cart');
            
            goToStep(4);
        } else {
            alert(result.error || 'حدث خطأ أثناء إنشاء الطلب');
        }
    } catch (error) {
        console.error('Order error:', error);
        alert('حدث خطأ في الاتصال بالخادم');
    }
}

// Translations
function translateCategory(category) {
    const translations = {
        'Gaming Accounts': 'حسابات الألعاب',
        'Hardware': 'الأجهزة',
        'Peripherals': 'الملحقات',
        'Subscriptions': 'الاشتراكات'
    };
    return translations[category] || category;
}

function translatePayment(method) {
    const translations = {
        'cash_on_delivery': 'الدفع عند الاستلام',
        'bank_transfer': 'تحويل بنكي',
        'credit_card': 'بطاقة ائتمان'
    };
    return translations[method] || method;
}