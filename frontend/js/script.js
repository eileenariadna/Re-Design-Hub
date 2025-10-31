// Configuración de la API
const API_BASE = 'http://localhost:3000/api';

// Estado de la aplicación
let currentUser = null;
let services = [];
let modifications = [];

// Navegación entre vistas
document.addEventListener('DOMContentLoaded', function() {
    // Configurar navegación
    setupNavigation();
    
    // Configurar vista de subir diseño
    setupUploadView();
    
    // Configurar vista de login/registro
    setupAuthView();
    
    // Cargar servicios y modificaciones
    loadServicesAndModifications();
    
    // Verificar si hay usuario logueado
    checkLoggedInUser();
});

function setupNavigation() {
    document.querySelectorAll('.nav-link, .nav-buttons button, .hero-buttons button, .plan-footer button, [data-view]').forEach(element => {
        element.addEventListener('click', function() {
            const targetView = this.getAttribute('data-view');
            showView(targetView);
        });
    });
}

function showView(viewId) {
    // Ocultar todas las vistas
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });
    
    // Mostrar la vista seleccionada
    const targetElement = document.getElementById(viewId);
    if (targetElement) {
        targetElement.classList.add('active');
    } else {
        console.error('❌ No se encontró la vista:', viewId);
    }
}

function setupUploadView() {
    const dropArea = document.getElementById('dropArea');
    const fileInput = document.getElementById('fileInput');

    if (dropArea && fileInput) {
        dropArea.addEventListener('click', () => {
            fileInput.click();
        });

        dropArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropArea.classList.add('active');
        });

        dropArea.addEventListener('dragleave', () => {
            dropArea.classList.remove('active');
        });

        dropArea.addEventListener('drop', (e) => {
            e.preventDefault();
            dropArea.classList.remove('active');
            
            if (e.dataTransfer.files.length) {
                fileInput.files = e.dataTransfer.files;
                updateFileName();
            }
        });

        fileInput.addEventListener('change', updateFileName);

        // Cálculo del total
        const checkboxes = document.querySelectorAll('.mod-checkbox');
        const totalPriceElement = document.getElementById('totalPrice');

        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', updateTotal);
        });

        // Configurar envío del formulario
        const submitButton = document.querySelector('.btn-accent[data-view="login"]');
        if (submitButton) {
            submitButton.addEventListener('click', submitOrder);
        }
    }
}

function updateFileName() {
    const fileInput = document.getElementById('fileInput');
    const dropArea = document.getElementById('dropArea');
    
    if (fileInput && fileInput.files.length && dropArea) {
        const fileName = fileInput.files[0].name;
        const title = dropArea.querySelector('h3');
        const subtitle = dropArea.querySelector('p');
        
        if (title) title.textContent = 'Archivo seleccionado:';
        if (subtitle) subtitle.textContent = fileName;
    }
}

function updateTotal() {
    let total = 0;
    const checkboxes = document.querySelectorAll('.mod-checkbox');
    
    checkboxes.forEach(checkbox => {
        if (checkbox.checked) {
            total += parseInt(checkbox.getAttribute('data-price') || 0);
        }
    });
    
    const totalPriceElement = document.getElementById('totalPrice');
    if (totalPriceElement) {
        totalPriceElement.textContent = `$${total.toLocaleString()}`;
    }
}

async function loadServicesAndModifications() {
    try {
        const response = await fetch(`${API_BASE}/services`);
        const data = await response.json();
        
        if (data.success) {
            services = data.services;
            modifications = data.modifications;
            console.log('✅ Servicios y modificaciones cargados');
        }
    } catch (error) {
        console.error('❌ Error cargando servicios:', error);
    }
}

function setupAuthView() {
    // Configurar formulario de login
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleLogin();
        });
    }

    // Configurar botón de ingresar manualmente (como fallback)
    const loginButton = document.querySelector('#login .btn-primary[type="submit"]');
    if (loginButton && !loginForm) {
        loginButton.addEventListener('click', function(e) {
            e.preventDefault();
            handleLogin();
        });
    }

    // Mostrar formulario de registro
    const showRegisterLink = document.getElementById('showRegister');
    if (showRegisterLink) {
        showRegisterLink.addEventListener('click', function(e) {
            e.preventDefault();
            showRegisterForm();
        });
    }

    // Agregar botón de debug temporal
    const authForm = document.querySelector('.auth-form');
    if (authForm) {
        const debugButton = document.createElement('button');
        debugButton.type = 'button';
        debugButton.textContent = '🔧 Debug Login';
        debugButton.className = 'btn btn-outline';
        debugButton.style.marginTop = '10px';
        debugButton.style.width = '100%';
        debugButton.onclick = debugLogin;
        authForm.appendChild(debugButton);
    }
}

function updateNavigation() {
    const navButtons = document.querySelector('.nav-buttons');
    
    if (!navButtons) {
        console.log('❌ No se encontró .nav-buttons');
        return;
    }
    
    if (currentUser) {
        navButtons.innerHTML = `
            <div class="user-menu" style="display: flex; align-items: center; gap: 1rem;">
                <span class="user-greeting" style="color: var(--primary-color); font-weight: 500;">
                    👋 Hola, ${currentUser.name}
                </span>
                <button class="btn btn-outline" onclick="showUserDashboard()">
                    Mi Cuenta
                </button>
                <button class="btn btn-outline" onclick="logout()">
                    Cerrar Sesión
                </button>
            </div>
        `;
    } else {
        navButtons.innerHTML = `
            <button class="btn btn-outline" data-view="login">Login</button>
            <button class="btn btn-primary" data-view="login">Registrarse</button>
        `;
        // Re-configurar eventos de navegación
        setupNavigation();
    }
}

async function handleLogin(e) {
    if (e) e.preventDefault();
    
    const email = document.getElementById('email');
    const password = document.getElementById('password');
    
    if (!email || !password) {
        alert('❌ No se encontraron los campos de email y contraseña');
        return;
    }

    const emailValue = email.value;
    const passwordValue = password.value;

    // Validación básica
    if (!emailValue || !passwordValue) {
        alert('❌ Por favor, completa todos los campos');
        return;
    }

    try {
        console.log('🔐 Intentando login con:', emailValue);
        
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                email: emailValue, 
                password: passwordValue 
            })
        });

        const data = await response.json();
        console.log('📨 Respuesta del servidor:', data);

        if (response.ok && data.success) {
            currentUser = data.user;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            // Actualizar navegación
            updateNavigation();
            
            // Mostrar dashboard
            showUserDashboard();
            
            console.log('✅ Login exitoso, redirigiendo a dashboard...');
        } else {
            alert(`❌ Error: ${data.error || 'Credenciales incorrectas'}`);
        }
    } catch (error) {
        console.error('❌ Error en login:', error);
        alert('❌ Error de conexión con el servidor. Verifica que el backend esté ejecutándose.');
    }
}

function showRegisterForm() {
    const authForm = document.querySelector('.auth-form');
    if (!authForm) {
        console.error('❌ No se encontró el formulario de auth');
        return;
    }

    authForm.innerHTML = `
        <h3>Crear cuenta</h3>
        <form id="registerForm">
            <div class="form-group">
                <label for="fullName">Nombre Completo</label>
                <input type="text" id="fullName" placeholder="Tu nombre completo" required>
            </div>
            <div class="form-group">
                <label for="regEmail">Correo Electrónico</label>
                <input type="email" id="regEmail" placeholder="tu@email.com" required>
            </div>
            <div class="form-group">
                <label for="phone">Teléfono</label>
                <input type="tel" id="phone" placeholder="+57 123 456 7890">
            </div>
            <div class="form-group">
                <label for="regPassword">Contraseña</label>
                <input type="password" id="regPassword" placeholder="••••••••" required>
                <small style="display: block; margin-top: 5px; color: #666;">
                    La contraseña debe contener al menos 8 caracteres, una letra mayúscula, una minúscula y un número.
                </small>
            </div>
            <div class="form-group">
                <label for="confirmPassword">Confirmar Contraseña</label>
                <input type="password" id="confirmPassword" placeholder="••••••••" required>
            </div>
            <button type="submit" class="btn btn-primary" style="width: 100%;">Registrarse</button>
        </form>
        <div class="auth-links">
            <a href="#" id="showLogin">¿Ya tienes una cuenta? Inicia Sesión</a>
        </div>
        
        <!-- Botón de debug temporal -->
        <button type="button" class="btn btn-outline" onclick="debugLogin()" style="width: 100%; margin-top: 10px;">
            🔧 Debug Login
        </button>
    `;

    // Manejar el envío del formulario de registro
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            await handleRegister();
        });
    }

    const showLoginLink = document.getElementById('showLogin');
    if (showLoginLink) {
        showLoginLink.addEventListener('click', function(e) {
            e.preventDefault();
            location.reload();
        });
    }
}

async function handleRegister() {
    const fullName = document.getElementById('fullName')?.value;
    const email = document.getElementById('regEmail')?.value;
    const phone = document.getElementById('phone')?.value;
    const password = document.getElementById('regPassword')?.value;
    const confirmPassword = document.getElementById('confirmPassword')?.value;

    if (!fullName || !email || !password || !confirmPassword) {
        alert('❌ Por favor, completa todos los campos obligatorios');
        return;
    }

    if (password !== confirmPassword) {
        alert('❌ Las contraseñas no coinciden');
        return;
    }

    // Validación de contraseña
    if (password.length < 8) {
        alert('❌ La contraseña debe tener al menos 8 caracteres');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ fullName, email, phone, password })
        });

        const data = await response.json();

        if (response.ok && data.success) {
            alert('✅ Registro exitoso. Ahora puedes iniciar sesión.');
            location.reload();
        } else {
            alert(`❌ Error: ${data.error || 'Error en el registro'}`);
        }
    } catch (error) {
        console.error('❌ Error en registro:', error);
        alert('❌ Error de conexión con el servidor');
    }
}

async function submitOrder() {
    if (!currentUser) {
        alert('❌ Debes iniciar sesión para realizar un pedido');
        showView('login');
        return;
    }

    const fileInput = document.getElementById('fileInput');
    if (!fileInput || !fileInput.files.length) {
        alert('❌ Por favor, selecciona un archivo de diseño');
        return;
    }

    // Obtener modificaciones seleccionadas
    const selectedModifications = [];
    document.querySelectorAll('.mod-checkbox:checked').forEach(checkbox => {
        selectedModifications.push({
            id: parseInt(checkbox.getAttribute('data-modification-id') || 0),
            price: parseFloat(checkbox.getAttribute('data-price') || 0)
        });
    });

    const specialInstructions = document.querySelector('.instructions textarea')?.value || '';
    const totalAmount = parseFloat(document.getElementById('totalPrice')?.textContent.replace('$', '').replace('.', '') || 0);

    // Crear FormData para enviar archivo y datos
    const formData = new FormData();
    formData.append('userId', currentUser.id);
    formData.append('services', JSON.stringify([{ id: 1, price: 0 }])); // Servicio base
    formData.append('modifications', JSON.stringify(selectedModifications));
    formData.append('specialInstructions', specialInstructions);
    formData.append('totalAmount', totalAmount);
    formData.append('designFile', fileInput.files[0]);

    try {
        const response = await fetch(`${API_BASE}/orders/create`, {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (response.ok && data.success) {
            alert(`✅ ¡Pedido creado exitosamente! Tu número de orden es: ${data.orderId}`);
            // Limpiar formulario
            fileInput.value = '';
            document.querySelectorAll('.mod-checkbox').forEach(checkbox => checkbox.checked = false);
            const textarea = document.querySelector('.instructions textarea');
            if (textarea) textarea.value = '';
            updateTotal();
            updateFileName();
            
            // Mostrar dashboard del usuario
            showUserDashboard();
        } else {
            alert(`❌ Error: ${data.error || 'Error al crear el pedido'}`);
        }
    } catch (error) {
        console.error('❌ Error creando pedido:', error);
        alert('❌ Error de conexión con el servidor');
    }
}

function checkLoggedInUser() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        try {
            currentUser = JSON.parse(savedUser);
            updateNavigation();
            showUserDashboard();
        } catch (error) {
            console.error('❌ Error parseando usuario guardado:', error);
            localStorage.removeItem('currentUser');
        }
    }
}

function showUserDashboard() {
    // Limpiar vistas existentes primero
    const existingDashboard = document.getElementById('user-dashboard');
    if (existingDashboard) {
        existingDashboard.remove();
    }

    // Ocultar todas las vistas existentes
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });

    // Crear vista de dashboard del usuario
    const main = document.querySelector('main');
    if (!main) {
        console.error('❌ No se encontró el elemento main');
        return;
    }
    
    const userDashboard = document.createElement('section');
    userDashboard.id = 'user-dashboard';
    userDashboard.className = 'view active';
    userDashboard.innerHTML = `
        <div class="dashboard-container">
            <div class="dashboard-header">
                <div class="user-welcome">
                    <h1>¡Hola, <span class="user-name">${currentUser.name}</span>! 👋</h1>
                    <p>Bienvenido a tu panel de control de Re-Design Hub</p>
                </div>
                <div class="user-actions">
                    <button class="btn btn-primary" id="newOrderBtn">
                        <span class="btn-icon">🎨</span>
                        Nuevo Pedido
                    </button>
                    <button id="logoutBtn" class="btn btn-outline">
                        <span class="btn-icon">🚪</span>
                        Cerrar Sesión
                    </button>
                </div>
            </div>

            <div class="dashboard-stats">
                <div class="stat-card">
                    <div class="stat-icon">📦</div>
                    <div class="stat-info">
                        <h3 id="totalOrders">0</h3>
                        <p>Total Pedidos</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">⏳</div>
                    <div class="stat-info">
                        <h3 id="pendingOrders">0</h3>
                        <p>Pendientes</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">✅</div>
                    <div class="stat-info">
                        <h3 id="completedOrders">0</h3>
                        <p>Completados</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">💰</div>
                    <div class="stat-info">
                        <h3 id="totalSpent">$0</h3>
                        <p>Total Gastado</p>
                    </div>
                </div>
            </div>

            <div class="dashboard-content">
                <div class="content-header">
                    <h2>Mis Pedidos Recientes</h2>
                    <button class="btn btn-outline" id="refreshOrdersBtn">
                        <span class="btn-icon">🔄</span>
                        Actualizar
                    </button>
                </div>
                
                <div id="ordersList" class="orders-list">
                    <div id="ordersContainer" class="orders-container">
                        <div class="loading-state">
                            <div class="spinner"></div>
                            <p>Cargando tus pedidos...</p>
                        </div>
                    </div>
                </div>

                <div class="empty-state" id="emptyState" style="display: none;">
                    <div class="empty-icon">📭</div>
                    <h3>No tienes pedidos aún</h3>
                    <p>Comienza creando tu primer diseño personalizado</p>
                    <button class="btn btn-primary" id="createFirstOrderBtn">
                        Crear Mi Primer Pedido
                    </button>
                </div>
            </div>
        </div>
    `;
    
    main.appendChild(userDashboard);
    
    // Configurar eventos del dashboard
    const logoutBtn = document.getElementById('logoutBtn');
    const refreshBtn = document.getElementById('refreshOrdersBtn');
    const newOrderBtn = document.getElementById('newOrderBtn');
    const createFirstOrderBtn = document.getElementById('createFirstOrderBtn');
    
    if (logoutBtn) logoutBtn.addEventListener('click', logout);
    if (refreshBtn) refreshBtn.addEventListener('click', loadUserOrders);
    if (newOrderBtn) newOrderBtn.addEventListener('click', () => showView('upload'));
    if (createFirstOrderBtn) createFirstOrderBtn.addEventListener('click', () => showView('upload'));
    
    // Cargar pedidos automáticamente
    loadUserOrders();
}

async function loadUserOrders() {
    try {
        const ordersContainer = document.getElementById('ordersContainer');
        const emptyState = document.getElementById('emptyState');
        
        if (!ordersContainer || !emptyState) {
            console.error('❌ No se encontraron elementos del dashboard');
            return;
        }
        
        // Mostrar estado de carga
        ordersContainer.innerHTML = `
            <div class="loading-state">
                <div class="spinner"></div>
                <p>Cargando tus pedidos...</p>
            </div>
        `;
        emptyState.style.display = 'none';

        const response = await fetch(`${API_BASE}/orders/user/${currentUser.id}`);
        const data = await response.json();

        if (data.success) {
            const orders = data.orders || [];
            
            // Actualizar estadísticas
            updateDashboardStats(orders);
            
            if (orders.length > 0) {
                ordersContainer.innerHTML = orders.map(order => `
                    <div class="order-card">
                        <div class="order-header">
                            <div class="order-title">
                                <h4>Orden #${order.OrderID}</h4>
                                <span class="order-date">${new Date(order.OrderDate).toLocaleDateString('es-ES', { 
                                    year: 'numeric', 
                                    month: 'long', 
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}</span>
                            </div>
                            <span class="order-status ${(order.Status || '').toLowerCase().replace(' ', '-')}">
                                ${getStatusText(order.Status)}
                            </span>
                        </div>
                        
                        <div class="order-details">
                            <div class="detail-row">
                                <div class="detail-item">
                                    <span class="detail-label">Archivo:</span>
                                    <span class="detail-value">${order.FileName || 'Sin archivo'}</span>
                                </div>
                                <div class="detail-item">
                                    <span class="detail-label">Total:</span>
                                    <span class="detail-value price">$${(order.TotalAmount || 0).toLocaleString()}</span>
                                </div>
                            </div>
                            
                            ${order.SpecialInstructions ? `
                                <div class="detail-item full-width">
                                    <span class="detail-label">Instrucciones:</span>
                                    <span class="detail-value">${order.SpecialInstructions}</span>
                                </div>
                            ` : ''}
                            
                            <div class="order-actions">
                                <button class="btn btn-sm btn-outline" onclick="viewOrderDetails(${order.OrderID})">
                                    Ver Detalles
                                </button>
                                ${order.Status === 'Pending' ? `
                                    <button class="btn btn-sm btn-outline" onclick="cancelOrder(${order.OrderID})">
                                        Cancelar
                                    </button>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                `).join('');
                
                emptyState.style.display = 'none';
            } else {
                ordersContainer.innerHTML = '';
                emptyState.style.display = 'block';
            }
        } else {
            ordersContainer.innerHTML = `
                <div class="error-state">
                    <div class="error-icon">⚠️</div>
                    <h3>Error al cargar los pedidos</h3>
                    <p>${data.error || 'Intenta recargando la página'}</p>
                    <button class="btn btn-outline" onclick="loadUserOrders()">
                        Reintentar
                    </button>
                </div>
            `;
        }
    } catch (error) {
        console.error('❌ Error cargando pedidos:', error);
        const ordersContainer = document.getElementById('ordersContainer');
        if (ordersContainer) {
            ordersContainer.innerHTML = `
                <div class="error-state">
                    <div class="error-icon">❌</div>
                    <h3>Error de conexión</h3>
                    <p>No se pudieron cargar los pedidos. Verifica tu conexión.</p>
                    <button class="btn btn-outline" onclick="loadUserOrders()">
                        Reintentar
                    </button>
                </div>
            `;
        }
    }
}

// Función para actualizar estadísticas
function updateDashboardStats(orders) {
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(order => order.Status === 'Pending').length;
    const completedOrders = orders.filter(order => order.Status === 'Completed').length;
    const totalSpent = orders.reduce((sum, order) => sum + (order.TotalAmount || 0), 0);

    const totalOrdersEl = document.getElementById('totalOrders');
    const pendingOrdersEl = document.getElementById('pendingOrders');
    const completedOrdersEl = document.getElementById('completedOrders');
    const totalSpentEl = document.getElementById('totalSpent');
    
    if (totalOrdersEl) totalOrdersEl.textContent = totalOrders;
    if (pendingOrdersEl) pendingOrdersEl.textContent = pendingOrders;
    if (completedOrdersEl) completedOrdersEl.textContent = completedOrders;
    if (totalSpentEl) totalSpentEl.textContent = `$${totalSpent.toLocaleString()}`;
}

// Función para obtener texto del estado
function getStatusText(status) {
    const statusMap = {
        'Pending': 'Pendiente',
        'In Progress': 'En Progreso',
        'Completed': 'Completado',
        'Cancelled': 'Cancelado'
    };
    return statusMap[status] || status;
}

// Funciones para acciones de pedidos
function viewOrderDetails(orderId) {
    alert(`📋 Ver detalles del pedido #${orderId} - Esta funcionalidad se puede expandir después`);
}

function cancelOrder(orderId) {
    if (confirm('¿Estás seguro de que quieres cancelar este pedido?')) {
        alert(`❌ Pedido #${orderId} cancelado - Esta funcionalidad se puede implementar después`);
        loadUserOrders(); // Recargar la lista
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    location.reload();
}

async function debugLogin() {
    console.log('=== 🐛 DEBUG LOGIN ===');
    
    const email = 'ron@gmail.com';
    const password = 'Password123';
    
    console.log('📧 Email:', email);
    console.log('🔑 Password:', password);
    console.log('🌐 API Base:', API_BASE);
    
    try {
        console.log('🔄 Haciendo petición a:', `${API_BASE}/auth/login`);
        
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        console.log('📊 Status de respuesta:', response.status);
        console.log('📊 OK:', response.ok);
        
        const data = await response.json();
        console.log('📦 Datos de respuesta:', data);
        
        if (response.ok && data.success) {
            console.log('🎉 LOGIN EXITOSO EN DEBUG');
            console.log('👤 Usuario:', data.user);
            
            // Auto-login desde debug
            currentUser = data.user;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            updateNavigation();
            showUserDashboard();
            
        } else {
            console.log('❌ ERROR EN DEBUG:', data.error);
            alert(`Debug Error: ${data.error}`);
        }
        
    } catch (error) {
        console.error('💥 Error en debug:', error);
        alert('Error de conexión en debug: ' + error.message);
    }
    
    console.log('=== FIN DEBUG ===');
}