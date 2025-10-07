let currentProduct = null;
let currentQuantity = 1;
let basePrice = 0;
let selectedOptions = {};

function togglePanel(panelId) {
     const panel = document.getElementById(panelId);
        const overlay = document.querySelector('.panel-overlay') || createOverlay();

     panel.classList.toggle('active');
    overlay.classList.toggle('active');
    }

function closePanel(panelId) {
    const panel = document.getElementById(panelId);
    const overlay = document.querySelector('.panel-overlay');
     panel.classList.remove('active');
    if (overlay) overlay.classList.remove('active');
    }

function createOverlay() {
    const overlay = document.createElement('div');
    overlay.className = 'panel-overlay';
    overlay.onclick = () => {
         document.querySelectorAll('.side-panel.active').forEach(panel => panel.classList.remove('active'));
        overlay.classList.remove('active');
        };
    document.body.appendChild(overlay);
    return overlay;
}

document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        document.querySelectorAll('.side-panel').forEach(panel => {
            panel.classList.remove('active');
        });
        const overlay = document.querySelector('.panel-overlay');
        if (overlay) overlay.classList.remove('active');
    }
});

const products = {
    'pollo': {
        name: 'Sandwich de Pollo',
        basePrice: 4500,
        options: {
            'pan': [
                {name: 'Pan Blanco', price: 0},
                {name: 'Pan Integral', price: 300},
                {name: 'Pan de Ajo', price: 500}
            ],
            'queso': [
                {name: 'Sin Queso', price: 0},
                {name: 'Queso Cheddar', price: 400},
                {name: 'Queso Mozzarella', price: 400},
                {name: 'Queso Azul', price: 600}
            ],
            'vegetales': [
                {name: 'Lechuga', price: 0},
                {name: 'Tomate', price: 0},
                {name: 'Cebolla', price: 0},
                {name: 'Pepinillos', price: 200}
            ],
            'salsas': [
                {name: 'Mayonesa', price: 0},
                {name: 'Ketchup', price: 0},
                {name: 'Mostaza', price: 0},
                {name: 'Salsa BBQ', price: 300}
            ]
        }
    },
    'vegetariano': {
        name: 'Sandwich Vegetariano',
        basePrice: 3800,
        options: {
            'pan': [
                {name: 'Pan Blanco', price: 0},
                {name: 'Pan Integral', price: 300},
                {name: 'Pan de Ajo', price: 500}
            ],
            'proteina': [
                {name: 'Tofu', price: 0},
                {name: 'Falafel', price: 500},
                {name: 'Seitan', price: 600}
            ],
            'vegetales': [
                {name: 'Lechuga', price: 0},
                {name: 'Tomate', price: 0},
                {name: 'Pepino', price: 0},
                {name: 'Palta', price: 800}
            ],
            'salsas': [
                {name: 'Hummus', price: 0},
                {name: 'Tahini', price: 300},
                {name: 'Yoghurt', price: 400}
            ]
        }
    },
};

let cart = [];

function openCustomization(productId) {
    currentProduct = productId;
    currentQuantity = 1;
    basePrice = products[productId].basePrice;
    selectedOptions = {};
    
    // Resetear selecciones por defecto
    const product = products[productId];
    Object.keys(product.options).forEach(category => {
        selectedOptions[category] = product.options[category][0].name;
    });
    
    updateModalContent();
    const modal = document.getElementById('customization-modal');
    modal.classList.add('active');
    
    // Asegurar que el modal esté encima de todo
    ensureModalOnTop();
}

function closeCustomization() {
    document.getElementById('customization-modal').classList.remove('active');
}

function changeQuantity(change) {
    currentQuantity = Math.max(1, currentQuantity + change);
    document.getElementById('quantity').textContent = currentQuantity;
    updateTotalPrice();
}

function updateOption(category, optionName) {
    selectedOptions[category] = optionName;
    updateTotalPrice();
}

function updateModalContent() {
    const product = products[currentProduct];
    const modalTitle = document.getElementById('modal-title');
    const optionsContainer = document.getElementById('customization-options');
    
    modalTitle.textContent = `Personalizar ${product.name}`;
    
    let optionsHTML = '';
    
    Object.keys(product.options).forEach(category => {
        optionsHTML += `
            <div class="option-group">
                <h4>${category.charAt(0).toUpperCase() + category.slice(1)}</h4>
                ${product.options[category].map(option => `
                    <div class="option-item">
                        <label>
                            <input type="radio" name="${category}" value="${option.name}" 
                                   ${selectedOptions[category] === option.name ? 'checked' : ''}
                                   onchange="updateOption('${category}', '${option.name}')">
                            ${option.name}
                        </label>
                        <span class="option-price">${option.price > 0 ? `+$${option.price}` : 'Incluido'}</span>
                    </div>
                `).join('')}
            </div>
        `;
    });
    
    optionsContainer.innerHTML = optionsHTML;
    updateTotalPrice();
}

function updateTotalPrice() {
    const product = products[currentProduct];
    let total = basePrice;
    
    // Sumar precios de opciones seleccionadas
    Object.keys(selectedOptions).forEach(category => {
        const selectedOptionName = selectedOptions[category];
        const option = product.options[category].find(opt => opt.name === selectedOptionName);
        if (option) {
            total += option.price;
        }
    });
    
    // Multiplicar por cantidad
    total *= currentQuantity;
    
    document.getElementById('modal-total-price').textContent = total;
}

function addToCart() {
    const product = products[currentProduct];
    let itemTotal = basePrice;
    let description = product.name;
    
    // Calcular total y construir descripción
    Object.keys(selectedOptions).forEach(category => {
        const selectedOptionName = selectedOptions[category];
        const option = product.options[category].find(opt => opt.name === selectedOptionName);
        if (option && option.price > 0) {
            itemTotal += option.price;
            description += `, ${selectedOptionName}`;
        }
    });
    
    const cartItem = {
        id: Date.now(), // ID único
        name: product.name,
        description: description,
        price: itemTotal,
        quantity: currentQuantity,
        total: itemTotal * currentQuantity
    };
    
    cart.push(cartItem);
    updateCartDisplay();
    closeCustomization();
    
    // Mostrar mensaje de confirmación
    alert(`¡${product.name} agregado al carrito!`);
}

function updateCartDisplay() {
    const cartItemsContainer = document.querySelector('.cart-items');
    const cartTotalElement = document.querySelector('.cart-total');
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart">El carrito está vacío</p>';
        if (cartTotalElement) cartTotalElement.textContent = 'Total: $0';
        return;
    }
    
    let cartHTML = '';
    let grandTotal = 0;
    
    cart.forEach(item => {
        grandTotal += item.total;
        cartHTML += `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${item.name} (x${item.quantity})</h4>
                    <p>${item.description}</p>
                </div>
                <div class="cart-item-price">$${item.total}</div>
            </div>
        `;
    });
    
    cartHTML += `
        <div class="cart-total">
            Total: $${grandTotal}
        </div>
    `;
    
    cartItemsContainer.innerHTML = cartHTML;
}

// Cerrar modal al hacer clic fuera
document.getElementById('customization-modal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeCustomization();
    }
});

// Inicializar carrito al cargar la página
document.addEventListener('DOMContentLoaded', function() {
    updateCartDisplay();
});

function ensureModalOnTop() {
    const modal = document.getElementById('customization-modal');
    const allElements = document.querySelectorAll('*');
    
    allElements.forEach(element => {
        if (element !== modal && !modal.contains(element)) {
            const currentZIndex = parseInt(window.getComputedStyle(element).zIndex);
            if (currentZIndex >= 3000) {
                element.style.zIndex = '2999';
            }
        }
    });
}