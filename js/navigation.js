/**
 * NAVIGATION.JS
 * Manejo de navegación entre secciones y menú móvil
 */

class Navigation {
    constructor() {
        this.currentSection = 'home';
        this.mobileMenuOpen = false;
        this.init();
    }

    init() {
        this.bindEvents();
        this.setupMobileMenu();
        this.handleInitialLoad();
    }

    /**
     * Vincula eventos de navegación
     */
    bindEvents() {
        // Click en logo para ir a home
        const logo = document.querySelector('.logo');
        if (logo) {
            logo.addEventListener('click', () => this.showSection('home'));
        }

        // Navegación con teclado
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeMobileMenu();
            }
        });

        // Cerrar menú móvil al hacer click fuera
        document.addEventListener('click', (e) => {
            const navLinks = document.querySelector('.nav-links');
            const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
            
            if (this.mobileMenuOpen && 
                !navLinks.contains(e.target) && 
                !mobileMenuBtn.contains(e.target)) {
                this.closeMobileMenu();
            }
        });

        // Scroll suave al cambiar de sección
        window.addEventListener('popstate', (e) => {
            if (e.state && e.state.section) {
                this.showSection(e.state.section, false);
            }
        });
    }

    /**
     * Configura el menú móvil
     */
    setupMobileMenu() {
        const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
        if (mobileMenuBtn) {
            mobileMenuBtn.addEventListener('click', () => {
                this.toggleMobileMenu();
            });
        }
    }

    /**
     * Maneja la carga inicial de la página
     */
    handleInitialLoad() {
        // Verificar si hay un hash en la URL
        const hash = window.location.hash.substring(1);
        if (hash && this.isValidSection(hash)) {
            this.showSection(hash, false);
        } else {
            this.showSection('home', false);
        }
    }

    /**
     * Muestra una sección específica
     * @param {string} sectionName - Nombre de la sección
     * @param {boolean} addToHistory - Si agregar al historial del navegador
     */
    showSection(sectionName, addToHistory = true) {
        if (!this.isValidSection(sectionName)) {
            console.warn(`Sección "${sectionName}" no válida`);
            return;
        }

        // Ocultar todas las secciones
        const sections = document.querySelectorAll('.section');
        sections.forEach(section => {
            section.classList.remove('active');
        });

        // Mostrar la sección seleccionada
        const targetSection = document.getElementById(sectionName);
        if (targetSection) {
            targetSection.classList.add('active');
            targetSection.classList.add('fade-in');
            
            // Remover la clase de animación después de completarla
            setTimeout(() => {
                targetSection.classList.remove('fade-in');
            }, 600);
        }

        // Actualizar sección actual
        this.currentSection = sectionName;

        // Actualizar estado activo en navegación
        this.updateActiveNavigation(sectionName);

        // Cerrar menú móvil si está abierto
        this.closeMobileMenu();

        // Scroll al inicio de la página
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Agregar al historial del navegador
        if (addToHistory) {
            const newUrl = `#${sectionName}`;
            window.history.pushState({ section: sectionName }, '', newUrl);
        }

        // Ejecutar acciones específicas por sección
        this.handleSectionSpecificActions(sectionName);
    }

    /**
     * Actualiza el estado activo en los enlaces de navegación
     * @param {string} sectionName - Nombre de la sección activa
     */
    updateActiveNavigation(sectionName) {
        const navLinks = document.querySelectorAll('.nav-links a');
        navLinks.forEach(link => {
            link.classList.remove('active');
            
            // Verificar si el link corresponde a la sección activa
            const onclick = link.getAttribute('onclick');
            if (onclick && onclick.includes(`'${sectionName}'`)) {
                link.classList.add('active');
            }
        });
    }

    /**
     * Ejecuta acciones específicas según la sección
     * @param {string} sectionName - Nombre de la sección
     */
    handleSectionSpecificActions(sectionName) {
        switch (sectionName) {
            case 'home':
                this.animateServiceCards();
                break;
            case 'catalog':
                this.animatePricingCards();
                break;
            case 'upload':
                // Resetear calculadora de precios si es necesario
                if (window.priceCalculator) {
                    window.priceCalculator.reset();
                }
                break;
            case 'login':
                // Enfocar primer input del formulario
                setTimeout(() => {
                    const emailInput = document.getElementById('email');
                    if (emailInput) emailInput.focus();
                }, 300);
                break;
        }
    }

    /**
     * Anima las tarjetas de servicios con delay escalonado
     */
    animateServiceCards() {
        const serviceCards = document.querySelectorAll('.service-card');
        serviceCards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            
            setTimeout(() => {
                card.style.transition = 'all 0.6s ease';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }

    /**
     * Anima las tarjetas de precios
     */
    animatePricingCards() {
        const pricingCards = document.querySelectorAll('.pricing-card');
        pricingCards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            
            setTimeout(() => {
                card.style.transition = 'all 0.6s ease';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 150);
        });
    }

    /**
     * Alterna el menú móvil
     */
    toggleMobileMenu() {
        this.mobileMenuOpen = !this.mobileMenuOpen;
        this.updateMobileMenuState();
    }

    /**
     * Cierra el menú móvil
     */
    closeMobileMenu() {
        if (this.mobileMenuOpen) {
            this.mobileMenuOpen = false;
            this.updateMobileMenuState();
        }
    }

    /**
     * Abre el menú móvil
     */
    openMobileMenu() {
        if (!this.mobileMenuOpen) {
            this.mobileMenuOpen = true;
            this.updateMobileMenuState();
        }
    }

    /**
     * Actualiza el estado visual del menú móvil
     */
    updateMobileMenuState() {
        const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
        const navLinks = document.querySelector('.nav-links');
        
        if (mobileMenuBtn && navLinks) {
            if (this.mobileMenuOpen) {
                mobileMenuBtn.classList.add('active');
                navLinks.classList.add('mobile-open');
                document.body.style.overflow = 'hidden'; // Prevenir scroll
            } else {
                mobileMenuBtn.classList.remove('active');
                navLinks.classList.remove('mobile-open');
                document.body.style.overflow = ''; // Restaurar scroll
            }
        }
    }

    /**
     * Verifica si una sección es válida
     * @param {string} sectionName - Nombre de la sección
     * @returns {boolean}
     */
    isValidSection(sectionName) {
        const validSections = ['home', 'login', 'catalog', 'upload'];
        return validSections.includes(sectionName);
    }

    /**
     * Obtiene la sección current
     * @returns {string}
     */
    getCurrentSection() {
        return this.currentSection;
    }

    /**
     * Navega a la sección anterior (para navegación con teclado)
     */
    navigatePrevious() {
        const sections = ['home', 'catalog', 'upload', 'login'];
        const currentIndex = sections.indexOf(this.currentSection);
        const previousIndex = currentIndex > 0 ? currentIndex - 1 : sections.length - 1;
        this.showSection(sections[previousIndex]);
    }

    /**
     * Navega a la siguiente sección (para navegación con teclado)
     */
    navigateNext() {
        const sections = ['home', 'catalog', 'upload', 'login'];
        const currentIndex = sections.indexOf(this.currentSection);
        const nextIndex = currentIndex < sections.length - 1 ? currentIndex + 1 : 0;
        this.showSection(sections[nextIndex]);
    }

    /**
     * Maneja navegación con teclado
     */
    handleKeyboardNavigation(event) {
        // Solo si no hay inputs activos
        if (document.activeElement.tagName === 'INPUT' || 
            document.activeElement.tagName === 'TEXTAREA') {
            return;
        }

        switch (event.key) {
            case 'ArrowLeft':
                event.preventDefault();
                this.navigatePrevious();
                break;
            case 'ArrowRight':
                event.preventDefault();
                this.navigateNext();
                break;
            case 'Home':
                event.preventDefault();
                this.showSection('home');
                break;
        }
    }
}

// Funciones globales para compatibilidad con HTML
let navigation;

/**
 * Función global para mostrar sección (compatibilidad con onclick en HTML)
 * @param {string} sectionName - Nombre de la sección
 */
function showSection(sectionName) {
    if (navigation) {
        navigation.showSection(sectionName);
    }
}

/**
 * Función global para alternar menú móvil
 */
function toggleMobileMenu() {
    if (navigation) {
        navigation.toggleMobileMenu();
    }
}

/**
 * Función para seleccionar un plan desde el catálogo
 * @param {string} planType - Tipo de plan seleccionado
 */
function selectPlan(planType) {
    // Guardar plan seleccionado en memoria
    sessionStorage.setItem('selectedPlan', planType);
    
    // Navegar a la sección de upload
    showSection('upload');
    
    // Mostrar alerta de plan seleccionado
    setTimeout(() => {
        showAlert(`Has seleccionado el plan: ${planType.charAt(0).toUpperCase() + planType.slice(1)}`, 'success');
    }, 500);
}

/**
 * Muestra una alerta temporal
 * @param {string} message - Mensaje a mostrar
 * @param {string} type - Tipo de alerta (success, error, warning, info)
 */
function showAlert(message, type = 'info') {
    // Crear elemento de alerta
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    alert.style.position = 'fixed';
    alert.style.top = '100px';
    alert.style.right = '20px';
    alert.style.zIndex = '10000';
    alert.style.maxWidth = '300px';
    alert.style.animation = 'slideIn 0.3s ease';
    
    // Agregar al DOM
    document.body.appendChild(alert);
    
    // Remover después de 4 segundos
    setTimeout(() => {
        alert.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (alert.parentNode) {
                alert.parentNode.removeChild(alert);
            }
        }, 300);
    }, 4000);
}

// Inicializar navegación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    navigation = new Navigation();
    
    // Agregar navegación con teclado
    document.addEventListener('keydown', (e) => {
        navigation.handleKeyboardNavigation(e);
    });
});

// Agregar estilos para alertas animadas
const alertStyles = document.createElement('style');
alertStyles.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(alertStyles);

window.navigation = window.navigation || {};