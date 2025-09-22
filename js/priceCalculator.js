/**
 * PRICE_CALCULATOR.JS
 * Calculadora de precios para servicios de diseño - VERSION CORREGIDA
 */

class PriceCalculator {
    constructor() {
        this.totalPrice = 0;
        this.selectedServices = new Map();
        this.discounts = {
            bulk: { threshold: 5, percentage: 0.10 }, // 10% descuento por 5+ archivos
            premium: { threshold: 50000, percentage: 0.05 } // 5% descuento por pedidos > $50k
        };
        this.isInitialized = false;
        this.init();
    }

    init() {
        // Esperar a que el DOM esté completamente cargado
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupCalculator());
        } else {
            this.setupCalculator();
        }
    }

    /**
     * Configura la calculadora después de que el DOM esté listo
     */
    setupCalculator() {
        this.bindEvents();
        this.updateDisplay();
        this.isInitialized = true;
        console.log('PriceCalculator inicializado correctamente');
    }

    /**
     * Vincula eventos a los elementos del DOM
     */
    bindEvents() {
        // Event listeners para checkboxes de modificaciones
        const checkboxes = document.querySelectorAll('#modificationsGroup input[type="checkbox"]');
        console.log(`Found ${checkboxes.length} checkboxes`);
        
        checkboxes.forEach((checkbox, index) => {
            console.log(`Binding checkbox ${index}:`, checkbox.getAttribute('data-service'), checkbox.value);
            
            checkbox.addEventListener('change', (e) => {
                console.log('Checkbox changed:', e.target.getAttribute('data-service'), e.target.checked);
                this.handleServiceChange(e.target);
            });
        });

        // Event listener para cambios en archivos
        document.addEventListener('filesUpdated', () => {
            console.log('Files updated event received');
            this.calculateTotal();
        });
    }

    /**
     * Maneja el cambio en un servicio
     * @param {HTMLElement} checkbox - Elemento checkbox
     */
    handleServiceChange(checkbox) {
        const servicePrice = parseInt(checkbox.value) || 0;
        const serviceName = checkbox.getAttribute('data-service');
        
        console.log('Service change:', serviceName, servicePrice, checkbox.checked);
        
        if (checkbox.checked) {
            this.addService(serviceName, servicePrice);
        } else {
            this.removeService(serviceName);
        }
        
        this.calculateTotal();
        this.animatePrice();
    }

    /**
     * Agrega un servicio a la selección
     * @param {string} serviceName - Nombre del servicio
     * @param {number} price - Precio del servicio
     */
    addService(serviceName, price) {
        this.selectedServices.set(serviceName, price);
        console.log('Service added:', serviceName, price);
        console.log('Current services:', Array.from(this.selectedServices.entries()));
    }

    /**
     * Remueve un servicio de la selección
     * @param {string} serviceName - Nombre del servicio
     */
    removeService(serviceName) {
        this.selectedServices.delete(serviceName);
        console.log('Service removed:', serviceName);
        console.log('Current services:', Array.from(this.selectedServices.entries()));
    }

    /**
     * Calcula el precio total
     */
    calculateTotal() {
        console.log('Calculating total...');
        
        // Precio base de los servicios seleccionados
        const servicesArray = Array.from(this.selectedServices.values());
        console.log('Services values:', servicesArray);
        
        const servicesTotal = servicesArray.reduce((sum, price) => {
            console.log('Adding price:', price, 'Current sum:', sum);
            return sum + price;
        }, 0);

        console.log('Services total:', servicesTotal);

        // Obtener cantidad de archivos
        const fileCount = this.getFileCount();
        console.log('File count:', fileCount);
        
        // Aplicar multiplicador por archivo si hay más de uno
        let adjustedTotal = servicesTotal;
        if (fileCount > 1) {
            // Precio completo para el primer archivo, 70% para los siguientes
            adjustedTotal = servicesTotal + (servicesTotal * 0.7 * (fileCount - 1));
        }

        // Aplicar descuentos
        adjustedTotal = this.applyDiscounts(adjustedTotal, fileCount);

        this.totalPrice = Math.round(adjustedTotal);
        console.log('Final total price:', this.totalPrice);
        
        this.updateDisplay();
    }

    /**
     * Aplica descuentos según las reglas definidas
     * @param {number} total - Total antes de descuentos
     * @param {number} fileCount - Cantidad de archivos
     * @returns {number} - Total después de descuentos
     */
    applyDiscounts(total, fileCount) {
        let discountedTotal = total;
        const appliedDiscounts = [];

        // Descuento por volumen de archivos
        if (fileCount >= this.discounts.bulk.threshold) {
            const discount = total * this.discounts.bulk.percentage;
            discountedTotal -= discount;
            appliedDiscounts.push(`Descuento por volumen (${fileCount} archivos): -$${this.formatPrice(discount)}`);
        }

        // Descuento por monto alto
        if (total >= this.discounts.premium.threshold) {
            const discount = total * this.discounts.premium.percentage;
            discountedTotal -= discount;
            appliedDiscounts.push(`Descuento premium: -$${this.formatPrice(discount)}`);
        }

        // Mostrar descuentos aplicados
        if (appliedDiscounts.length > 0) {
            this.showDiscountInfo(appliedDiscounts);
        }

        return Math.max(0, discountedTotal);
    }

    /**
     * Muestra información sobre descuentos aplicados
     * @param {Array} discounts - Lista de descuentos aplicados
     */
    showDiscountInfo(discounts) {
        const discountInfo = document.getElementById('discountInfo');
        if (discountInfo) {
            discountInfo.innerHTML = discounts.map(discount => 
                `<div class="discount-item">${discount}</div>`
            ).join('');
        }
    }

    /**
     * Obtiene la cantidad de archivos cargados
     * @returns {number} - Cantidad de archivos
     */
    getFileCount() {
        if (window.fileUpload && typeof window.fileUpload.getFileCount === 'function') {
            return window.fileUpload.getFileCount();
        }
        return 1; // Por defecto asume 1 archivo
    }

    /**
     * Actualiza la visualización del precio
     */
    updateDisplay() {
        console.log('Updating display with price:', this.totalPrice);
        
        const totalPriceElement = document.getElementById('totalPrice');
        if (totalPriceElement) {
            totalPriceElement.textContent = this.formatPrice(this.totalPrice);
            console.log('Updated price display:', totalPriceElement.textContent);
        } else {
            console.error('totalPrice element not found!');
        }

        // Actualizar desglose si existe
        this.updateBreakdown();
        
        // Actualizar estado del botón de envío
        this.updateSubmitButton();
    }

    /**
     * Actualiza el desglose de precios
     */
    updateBreakdown() {
        const breakdownElement = document.getElementById('priceBreakdown');
        if (!breakdownElement) return;

        if (this.selectedServices.size === 0) {
            breakdownElement.innerHTML = '<p class="text-center">Selecciona servicios para ver el desglose</p>';
            return;
        }

        const fileCount = this.getFileCount();
        let html = '<h4>Desglose de precios:</h4><ul class="price-breakdown-list">';
        
        this.selectedServices.forEach((price, service) => {
            html += `<li>${service}: $${this.formatPrice(price)}`;
            if (fileCount > 1) {
                html += ` x ${fileCount} archivos`;
            }
            html += '</li>';
        });

        if (fileCount > 1) {
            html += `<li><small>Descuento por archivos adicionales aplicado</small></li>`;
        }

        html += '</ul>';
        
        if (this.totalPrice > 0) {
            html += `<div class="breakdown-total">Total: $${this.formatPrice(this.totalPrice)}</div>`;
        }

        breakdownElement.innerHTML = html;
    }

    /**
     * Actualiza el estado del botón de envío
     */
    updateSubmitButton() {
        const submitButton = document.querySelector('button[onclick="submitOrder()"]');
        if (!submitButton) return;

        const hasFiles = this.getFileCount() > 0;
        const hasServices = this.selectedServices.size > 0;

        if (hasFiles && hasServices && this.totalPrice > 0) {
            submitButton.disabled = false;
            submitButton.textContent = `Enviar Pedido ($${this.formatPrice(this.totalPrice)})`;
            submitButton.classList.remove('disabled');
        } else {
            submitButton.disabled = true;
            if (!hasFiles) {
                submitButton.textContent = 'Subir archivos primero';
            } else if (!hasServices) {
                submitButton.textContent = 'Seleccionar servicios';
            } else {
                submitButton.textContent = 'Enviar Pedido';
            }
            submitButton.classList.add('disabled');
        }
    }

    /**
     * Anima el cambio de precio
     */
    animatePrice() {
        const priceElement = document.getElementById('totalPrice');
        if (!priceElement) return;

        // Añadir clase de animación
        priceElement.classList.add('price-updating');
        
        // Remover la clase después de la animación
        setTimeout(() => {
            priceElement.classList.remove('price-updating');
        }, 300);
    }

    /**
     * Formatea el precio para mostrar
     * @param {number} price - Precio a formatear
     * @returns {string} - Precio formateado
     */
    formatPrice(price) {
        if (isNaN(price) || price === null || price === undefined) {
            return '0';
        }
        return Math.round(price).toLocaleString('es-CO');
    }

    /**
     * Obtiene el precio total actual
     * @returns {number} - Precio total
     */
    getTotalPrice() {
        return this.totalPrice;
    }

    /**
     * Obtiene los servicios seleccionados
     * @returns {Map} - Mapa de servicios seleccionados
     */
    getSelectedServices() {
        return new Map(this.selectedServices);
    }

    /**
     * Resetea la calculadora
     */
    reset() {
        console.log('Resetting calculator');
        this.totalPrice = 0;
        this.selectedServices.clear();
        
        // Desmarcar todos los checkboxes
        const checkboxes = document.querySelectorAll('#modificationsGroup input[type="checkbox"]');
        checkboxes.forEach(checkbox => {
            checkbox.checked = false;
        });
        
        this.updateDisplay();
    }

    /**
     * Carga una configuración predefinida de servicios
     * @param {string} planType - Tipo de plan (basic, standard, premium, complete)
     */
    loadPlan(planType) {
        console.log('Loading plan:', planType);
        this.reset();
        
        const plans = {
            basic: [
                { service: 'Mejora de resolución', price: 5000 }
            ],
            standard: [
                { service: 'Mejora de resolución', price: 5000 },
                { service: 'Cambio de colores', price: 8000 },
                { service: 'Conversión de formato', price: 4000 }
            ],
            premium: [
                { service: 'Mejora de resolución', price: 5000 },
                { service: 'Cambio de colores', price: 8000 },
                { service: 'Agregar texto', price: 10000 },
                { service: 'Elementos gráficos', price: 12000 },
                { service: 'Efectos especiales', price: 6000 }
            ],
            complete: [
                { service: 'Mejora de resolución', price: 5000 },
                { service: 'Cambio de colores', price: 8000 },
                { service: 'Agregar texto', price: 10000 },
                { service: 'Elementos gráficos', price: 12000 },
                { service: 'Efectos especiales', price: 6000 },
                { service: 'Conversión de formato', price: 4000 }
            ]
        };

        const selectedPlan = plans[planType];
        if (!selectedPlan) return;

        // Esperar un poco para asegurar que los elementos estén disponibles
        setTimeout(() => {
            selectedPlan.forEach(({ service, price }) => {
                const checkbox = document.querySelector(`input[data-service="${service}"]`);
                if (checkbox) {
                    checkbox.checked = true;
                    this.addService(service, price);
                } else {
                    console.warn(`Checkbox not found for service: ${service}`);
                }
            });

            this.calculateTotal();
            this.animatePrice();
            
            if (window.showAlert) {
                showAlert(`Plan ${planType} cargado`, 'success');
            }
        }, 100);
    }

    /**
     * Genera un resumen del pedido
     * @returns {Object} - Objeto con resumen del pedido
     */
    generateOrderSummary() {
        const fileCount = this.getFileCount();
        const services = Array.from(this.selectedServices.keys());
        
        return {
            services: services,
            serviceCount: services.length,
            fileCount: fileCount,
            subtotal: this.getSubtotal(),
            discounts: this.getAppliedDiscounts(),
            total: this.totalPrice,
            formattedTotal: this.formatPrice(this.totalPrice)
        };
    }

    /**
     * Obtiene el subtotal antes de descuentos
     * @returns {number} - Subtotal
     */
    getSubtotal() {
        const servicesTotal = Array.from(this.selectedServices.values())
            .reduce((sum, price) => sum + price, 0);
        
        const fileCount = this.getFileCount();
        if (fileCount > 1) {
            return servicesTotal + (servicesTotal * 0.7 * (fileCount - 1));
        }
        
        return servicesTotal;
    }

    /**
     * Obtiene los descuentos aplicados
     * @returns {Array} - Array de descuentos
     */
    getAppliedDiscounts() {
        const discounts = [];
        const subtotal = this.getSubtotal();
        const fileCount = this.getFileCount();

        if (fileCount >= this.discounts.bulk.threshold) {
            discounts.push({
                type: 'bulk',
                description: `Descuento por volumen (${fileCount} archivos)`,
                percentage: this.discounts.bulk.percentage,
                amount: subtotal * this.discounts.bulk.percentage
            });
        }

        if (subtotal >= this.discounts.premium.threshold) {
            discounts.push({
                type: 'premium',
                description: 'Descuento premium',
                percentage: this.discounts.premium.percentage,
                amount: subtotal * this.discounts.premium.percentage
            });
        }

        return discounts;
    }

    /**
     * Valida si el pedido puede ser enviado
     * @returns {Object} - Resultado de validación
     */
    validateOrder() {
        const errors = [];
        
        if (this.getFileCount() === 0) {
            errors.push('Debe subir al menos un archivo');
        }
        
        if (this.selectedServices.size === 0) {
            errors.push('Debe seleccionar al menos un servicio');
        }
        
        if (this.totalPrice <= 0) {
            errors.push('El precio total debe ser mayor a cero');
        }

        return {
            valid: errors.length === 0,
            errors: errors
        };
    }

    /**
     * Fuerza recálculo (útil para debugging)
     */
    forceRecalculate() {
        console.log('Force recalculating...');
        this.calculateTotal();
    }
}

// Variable global para acceso desde otros módulos
let priceCalculator;

// Función de inicialización mejorada
function initializePriceCalculator() {
    if (priceCalculator) {
        console.log('PriceCalculator already initialized');
        return priceCalculator;
    }

    priceCalculator = new PriceCalculator();
    
    // Hacer disponible globalmente
    window.priceCalculator = priceCalculator;
    
    // Debug: agregar función global para testing
    window.debugPriceCalculator = () => {
        console.log('Current state:', {
            totalPrice: priceCalculator.totalPrice,
            selectedServices: Array.from(priceCalculator.selectedServices.entries()),
            isInitialized: priceCalculator.isInitialized
        });
    };
    
    // Verificar si hay un plan seleccionado en sessionStorage
    setTimeout(() => {
        const selectedPlan = sessionStorage.getItem('selectedPlan');
        if (selectedPlan) {
            console.log('Loading saved plan:', selectedPlan);
            priceCalculator.loadPlan(selectedPlan);
            sessionStorage.removeItem('selectedPlan');
        }
    }, 1000);
    
    return priceCalculator;
}

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializePriceCalculator);
} else {
    initializePriceCalculator();
}

// Agregar estilos para animación de precio
const priceAnimationStyles = document.createElement('style');
priceAnimationStyles.textContent = `
    .price-updating {
        animation: priceUpdate 0.3s ease-in-out;
    }
    
    @keyframes priceUpdate {
        0% { transform: scale(1); }
        50% { transform: scale(1.1); color: var(--primary-accent); }
        100% { transform: scale(1); }
    }
    
    .price-breakdown-list {
        list-style: none;
        padding: 0;
        margin: 1rem 0;
    }
    
    .price-breakdown-list li {
        padding: 0.5rem 0;
        border-bottom: 1px solid var(--border-light);
        display: flex;
        justify-content: space-between;
    }
    
    .price-breakdown-list li:last-child {
        border-bottom: none;
    }
    
    .breakdown-total {
        font-weight: bold;
        font-size: 1.2em;
        color: var(--primary-accent);
        text-align: center;
        margin-top: 1rem;
        padding: 1rem;
        background: var(--gradient-light);
        border-radius: var(--border-radius-small);
    }
    
    .discount-item {
        background: rgba(76, 175, 80, 0.1);
        color: #2e7d32;
        padding: 0.5rem;
        margin: 0.25rem 0;
        border-radius: 4px;
        font-size: 0.9rem;
    }
    
    .btn.disabled {
        opacity: 0.6;
        cursor: not-allowed;
        transform: none !important;
    }
    
    .btn.disabled:hover {
        transform: none !important;
        box-shadow: 0 4px 15px rgba(74, 44, 90, 0.3) !important;
    }
`;

if (!document.querySelector('#price-calculator-styles')) {
    priceAnimationStyles.id = 'price-calculator-styles';
    document.head.appendChild(priceAnimationStyles);
}

window.priceCalculator = window.priceCalculator || {
    validateOrder: () => ({ valid: true, errors: [] }),
    getSelectedServices: () => new Map(),
    generateOrderSummary: () => "",
    formatPrice: (p) => p,
    getTotalPrice: () => 0,
    reset: () => {}
};