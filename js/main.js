/**
 * MAIN.JS
 * Funcionalidades principales y coordinación entre módulos
 */

class App {
    constructor() {
        this.isInitialized = false;
        this.loadingOverlay = null;
        this.init();
    }

    async init() {
        try {
            // Esperar a que todos los módulos estén listos
            await this.waitForModules();
            
            // Configurar aplicación
            this.setupApp();
            
            // Configurar formularios
            this.setupForms();
            
            // Configurar utilidades
            this.setupUtilities();
            
            this.isInitialized = true;
            console.log('App inicializada correctamente');
            
        } catch (error) {
            console.error('Error al inicializar la aplicación:', error);
            this.showError('Error al cargar la aplicación. Por favor, recarga la página.');
        }
    }

    /**
     * Espera a que todos los módulos necesarios estén disponibles
     */
    async waitForModules() {
        const maxWait = 5000; // 5 segundos máximo
        const startTime = Date.now();

        return new Promise((resolve, reject) => {
            const checkModules = () => {
                if (Date.now() - startTime > maxWait) {
                    reject(new Error('Timeout esperando módulos'));
                    return;
                }

                if (window.navigation && window.fileUpload && window.priceCalculator) {
                    resolve();
                } else {
                    setTimeout(checkModules, 100);
                }
            };
            
            checkModules();
        });
    }

    /**
     * Configura la aplicación principal
     */
    setupApp() {
        // Configurar overlay de carga
        this.loadingOverlay = document.getElementById('loadingOverlay');
        
        // Manejar errores globales
        window.addEventListener('error', (event) => {
            console.error('Error global:', event.error);
            this.showError('Ha ocurrido un error inesperado');
        });

        // Manejar errores de promesas no capturadas
        window.addEventListener('unhandledrejection', (event) => {
            console.error('Promesa rechazada:', event.reason);
            event.preventDefault();
        });

        // Configurar service worker si es necesario (para futuras mejoras)
        this.setupServiceWorker();
    }

    /**
     * Configura los formularios
     */
    setupForms() {
        // Formulario de login
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Configurar validación en tiempo real
        this.setupFormValidation();
    }

    /**
     * Maneja el envío del formulario de login
     * @param {Event} e - Evento de envío
     */
    async handleLogin(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const email = formData.get('email');
        const password = formData.get('password');

        // Validaciones básicas
        if (!email || !password) {
            this.showError('Por favor completa todos los campos');
            return;
        }

        if (!this.isValidEmail(email)) {
            this.showError('Por favor ingresa un email válido');
            return;
        }

        try {
            this.showLoading('Iniciando sesión...');
            
            // Simular llamada a API (reemplazar con llamada real)
            await this.simulateLogin(email, password);
            
            this.hideLoading();
            this.showSuccess('¡Bienvenido! Login exitoso');
            
            // Redirigir a home después del login
            setTimeout(() => {
                showSection('home');
            }, 1500);
            
        } catch (error) {
            this.hideLoading();
            this.showError(error.message || 'Error al iniciar sesión');
        }
    }

    /**
     * Simula el proceso de login (reemplazar con API real)
     * @param {string} email - Email del usuario
     * @param {string} password - Contraseña del usuario
     */
    async simulateLogin(email, password) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Simulación - en producción esto sería una llamada a tu API
                if (email === 'demo@redesignhub.com' && password === 'demo123') {
                    resolve({ success: true, user: { email, name: 'Usuario Demo' } });
                } else {
                    reject(new Error('Credenciales incorrectas'));
                }
            }, 2000);
        });
    }

    /**
     * Configura validación de formularios en tiempo real
     */
    setupFormValidation() {
        // Email validation
        const emailInputs = document.querySelectorAll('input[type="email"]');
        emailInputs.forEach(input => {
            input.addEventListener('blur', () => {
                if (input.value && !this.isValidEmail(input.value)) {
                    input.classList.add('error');
                    this.showFieldError(input, 'Email no válido');
                } else {
                    input.classList.remove('error');
                    this.hideFieldError(input);
                }
            });
        });

        // Password validation
        const passwordInputs = document.querySelectorAll('input[type="password"]');
        passwordInputs.forEach(input => {
            input.addEventListener('input', () => {
                if (input.value.length > 0 && input.value.length < 6) {
                    input.classList.add('warning');
                    this.showFieldError(input, 'La contraseña debe tener al menos 6 caracteres', 'warning');
                } else {
                    input.classList.remove('warning');
                    this.hideFieldError(input);
                }
            });
        });
    }

    /**
     * Configura utilidades adicionales
     */
    setupUtilities() {
        // Auto-save de instrucciones (opcional)
        const instructionsField = document.getElementById('instructions');
        if (instructionsField) {
            instructionsField.addEventListener('input', this.debounce(() => {
                this.saveInstructions(instructionsField.value);
            }, 1000));
        }

        // Shortcuts de teclado
        this.setupKeyboardShortcuts();
        
        // Configurar tooltips si existen
        this.setupTooltips();
    }

    /**
     * Configura shortcuts de teclado
     */
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + números para navegar entre secciones
            if (e.ctrlKey || e.metaKey) {
                switch(e.key) {
                    case '1':
                        e.preventDefault();
                        showSection('home');
                        break;
                    case '2':
                        e.preventDefault();
                        showSection('catalog');
                        break;
                    case '3':
                        e.preventDefault();
                        showSection('upload');
                        break;
                    case '4':
                        e.preventDefault();
                        showSection('login');
                        break;
                }
            }
        });
    }

    /**
     * Configura tooltips
     */
    setupTooltips() {
        const tooltips = document.querySelectorAll('[data-tooltip]');
        tooltips.forEach(element => {
            element.addEventListener('mouseenter', (e) => {
                this.showTooltip(e.target, e.target.getAttribute('data-tooltip'));
            });
            
            element.addEventListener('mouseleave', () => {
                this.hideTooltip();
            });
        });
    }

    /**
     * Configura service worker (para futuras mejoras)
     */
    setupServiceWorker() {
        if ('serviceWorker' in navigator) {
            // Por ahora solo registrar si existe el archivo
            // navigator.serviceWorker.register('/sw.js').catch(() => {});
        }
    }

    /**
     * Muestra el overlay de carga
     * @param {string} message - Mensaje a mostrar
     */
    showLoading(message = 'Cargando...') {
        if (this.loadingOverlay) {
            const messageElement = this.loadingOverlay.querySelector('p');
            if (messageElement) messageElement.textContent = message;
            this.loadingOverlay.classList.add('active');
        }
    }

    /**
     * Oculta el overlay de carga
     */
    hideLoading() {
        if (this.loadingOverlay) {
            this.loadingOverlay.classList.remove('active');
        }
    }

    /**
     * Muestra un mensaje de error
     * @param {string} message - Mensaje de error
     */
    showError(message) {
        showAlert(message, 'error');
    }

    /**
     * Muestra un mensaje de éxito
     * @param {string} message - Mensaje de éxito
     */
    showSuccess(message) {
        showAlert(message, 'success');
    }

    /**
     * Muestra error en un campo específico
     * @param {HTMLElement} field - Campo del formulario
     * @param {string} message - Mensaje de error
     * @param {string} type - Tipo de mensaje
     */
    showFieldError(field, message, type = 'error') {
        this.hideFieldError(field);
        
        const errorDiv = document.createElement('div');
        errorDiv.className = `field-error field-error-${type}`;
        errorDiv.textContent = message;
        
        field.parentNode.appendChild(errorDiv);
    }

    /**
     * Oculta error de un campo específico
     * @param {HTMLElement} field - Campo del formulario
     */
    hideFieldError(field) {
        const existing = field.parentNode.querySelector('.field-error');
        if (existing) {
            existing.remove();
        }
    }

    /**
     * Muestra tooltip
     * @param {HTMLElement} element - Elemento que activó el tooltip
     * @param {string} text - Texto del tooltip
     */
    showTooltip(element, text) {
        const tooltip = document.createElement('div');
        tooltip.className = 'custom-tooltip';
        tooltip.textContent = text;
        
        document.body.appendChild(tooltip);
        
        const rect = element.getBoundingClientRect();
        tooltip.style.left = rect.left + (rect.width / 2) - (tooltip.offsetWidth / 2) + 'px';
        tooltip.style.top = rect.top - tooltip.offsetHeight - 10 + 'px';
    }

    /**
     * Oculta tooltip
     */
    hideTooltip() {
        const tooltip = document.querySelector('.custom-tooltip');
        if (tooltip) {
            tooltip.remove();
        }
    }

    /**
     * Valida formato de email
     * @param {string} email - Email a validar
     * @returns {boolean}
     */
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Guarda instrucciones localmente
     * @param {string} instructions - Instrucciones a guardar
     */
    saveInstructions(instructions) {
        try {
            sessionStorage.setItem('savedInstructions', instructions);
        } catch (e) {
            // Si falla sessionStorage, ignorar silenciosamente
        }
    }

    /**
     * Carga instrucciones guardadas
     * @returns {string} - Instrucciones guardadas
     */
    loadInstructions() {
        try {
            return sessionStorage.getItem('savedInstructions') || '';
        } catch (e) {
            return '';
        }
    }

    /**
     * Utility function para debounce
     * @param {Function} func - Función a ejecutar
     * @param {number} wait - Tiempo de espera
     * @returns {Function}
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

/**
 * Función global para enviar pedido
 */
async function submitOrder() {
    try {
        // Validar que tenemos archivos
        if (!fileUpload.hasFiles()) {
            showAlert('Por favor, sube al menos un archivo', 'error');
            return;
        }

        // Validar que tenemos servicios seleccionados
        const validation = priceCalculator.validateOrder();
        if (!validation.valid) {
            showAlert(validation.errors.join('\n'), 'error');
            return;
        }

        // Mostrar loading
        app.showLoading('Enviando pedido...');

        // Recopilar datos del pedido
        const orderData = {
            files: fileUpload.getFiles().map(f => ({
                name: f.name,
                size: f.size,
                type: f.type
            })),
            services: Array.from(priceCalculator.getSelectedServices().entries()),
            instructions: document.getElementById('instructions').value,
            summary: priceCalculator.generateOrderSummary(),
            timestamp: new Date().toISOString()
        };

        // Simular envío (reemplazar con API real)
        await new Promise(resolve => setTimeout(resolve, 2000));

        app.hideLoading();
        
        // Mostrar confirmación
        const total = priceCalculator.formatPrice(priceCalculator.getTotalPrice());
        showAlert(`¡Pedido enviado exitosamente!\n\nTotal: $${total}\n\nRecibirás un correo de confirmación pronto.`, 'success');
        
        // Limpiar formulario
        resetOrderForm();
        
        console.log('Pedido enviado:', orderData);

    } catch (error) {
        app.hideLoading();
        showAlert('Error al enviar el pedido. Inténtalo de nuevo.', 'error');
        console.error('Error enviando pedido:', error);
    }
}

/**
 * Resetea el formulario de pedidos
 */
function resetOrderForm() {
    fileUpload.clearFiles();
    priceCalculator.reset();
    document.getElementById('instructions').value = '';
}

/**
 * Funciones para formularios de registro y recuperación (placeholders)
 */
function showRegisterForm() {
    showAlert('Funcionalidad de registro en desarrollo', 'info');
}

function showForgotPassword() {
    showAlert('Funcionalidad de recuperación en desarrollo', 'info');
}

// Variable global para la aplicación
let app;

// Inicializar aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    app = new App();
    
    // Cargar instrucciones guardadas si existen
    setTimeout(() => {
        const savedInstructions = app.loadInstructions();
        if (savedInstructions) {
            const instructionsField = document.getElementById('instructions');
            if (instructionsField) {
                instructionsField.value = savedInstructions;
            }
        }
    }, 1000);
});

// Agregar estilos para elementos dinámicos
const dynamicStyles = document.createElement('style');
dynamicStyles.textContent = `
    .field-error {
        color: #e74c3c;
        font-size: 0.8rem;
        margin-top: 0.25rem;
        display: block;
    }
    
    .field-error-warning {
        color: #f39c12;
    }
    
    .form-group input.error {
        border-color: #e74c3c;
        box-shadow: 0 0 5px rgba(231, 76, 60, 0.3);
    }
    
    .form-group input.warning {
        border-color: #f39c12;
        box-shadow: 0 0 5px rgba(243, 156, 18, 0.3);
    }
    
    .custom-tooltip {
        position: absolute;
        background: var(--primary-dark);
        color: white;
        padding: 0.5rem;
        border-radius: 4px;
        font-size: 0.8rem;
        z-index: 10001;
        pointer-events: none;
        animation: fadeIn 0.2s ease-in;
    }
    
    .custom-tooltip::after {
        content: '';
        position: absolute;
        top: 100%;
        left: 50%;
        margin-left: -5px;
        border-width: 5px;
        border-style: solid;
        border-color: var(--primary-dark) transparent transparent transparent;
    }
`;

document.head.appendChild(dynamicStyles);