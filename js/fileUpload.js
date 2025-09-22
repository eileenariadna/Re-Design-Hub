/**
 * FILE_UPLOAD.JS
 * Manejo de carga y gestión de archivos
 */

class FileUpload {
    constructor() {
        this.uploadedFiles = [];
        this.maxFileSize = 10 * 1024 * 1024; // 10MB en bytes
        this.allowedTypes = [
            'image/jpeg',
            'image/jpg', 
            'image/png',
            'image/svg+xml',
            'application/pdf',
            'image/vnd.adobe.photoshop',
            'application/photoshop',
            'application/psd'
        ];
        this.allowedExtensions = ['.jpg', '.jpeg', '.png', '.svg', '.pdf', '.psd'];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupDragAndDrop();
    }

    /**
     * Configura los event listeners
     */
    setupEventListeners() {
        const fileInput = document.getElementById('fileInput');
        const uploadArea = document.getElementById('uploadArea');

        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                this.handleFiles(e.target.files);
            });
        }

        if (uploadArea) {
            uploadArea.addEventListener('click', () => {
                fileInput?.click();
            });
        }
    }

    /**
     * Configura drag and drop
     */
    setupDragAndDrop() {
        const uploadArea = document.getElementById('uploadArea');
        if (!uploadArea) return;

        // Prevenir comportamiento por defecto
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            uploadArea.addEventListener(eventName, this.preventDefaults, false);
            document.body.addEventListener(eventName, this.preventDefaults, false);
        });

        // Highlight al arrastrar
        ['dragenter', 'dragover'].forEach(eventName => {
            uploadArea.addEventListener(eventName, () => {
                uploadArea.classList.add('dragover');
            }, false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            uploadArea.addEventListener(eventName, () => {
                uploadArea.classList.remove('dragover');
            }, false);
        });

        // Manejar drop
        uploadArea.addEventListener('drop', (e) => {
            const files = e.dataTransfer.files;
            this.handleFiles(files);
        }, false);
    }

    /**
     * Previene comportamientos por defecto del navegador
     * @param {Event} e - Evento
     */
    preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    /**
     * Maneja los archivos seleccionados
     * @param {FileList} files - Lista de archivos
     */
    async handleFiles(files) {
        const validFiles = [];
        const errors = [];

        // Validar cada archivo
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const validation = this.validateFile(file);
            
            if (validation.valid) {
                validFiles.push(file);
            } else {
                errors.push(`${file.name}: ${validation.error}`);
            }
        }

        // Mostrar errores si los hay
        if (errors.length > 0) {
            this.showErrors(errors);
        }

        // Procesar archivos válidos
        if (validFiles.length > 0) {
            await this.processFiles(validFiles);
            this.updateFileList();
            
            // Mostrar mensaje de éxito
            showAlert(`${validFiles.length} archivo(s) cargado(s) correctamente`, 'success');
        }
    }

    /**
     * Valida un archivo individual
     * @param {File} file - Archivo a validar
     * @returns {Object} - Resultado de validación
     */
    validateFile(file) {
        // Verificar tamaño
        if (file.size > this.maxFileSize) {
            return {
                valid: false,
                error: `Archivo demasiado grande (máximo ${this.formatFileSize(this.maxFileSize)})`
            };
        }

        // Verificar tipo por extensión (más confiable que MIME type)
        const fileName = file.name.toLowerCase();
        const hasValidExtension = this.allowedExtensions.some(ext => 
            fileName.endsWith(ext)
        );

        if (!hasValidExtension) {
            return {
                valid: false,
                error: `Tipo de archivo no soportado. Use: ${this.allowedExtensions.join(', ')}`
            };
        }

        // Verificar si ya existe
        const existingFile = this.uploadedFiles.find(f => 
            f.name === file.name && f.size === file.size
        );

        if (existingFile) {
            return {
                valid: false,
                error: 'El archivo ya ha sido cargado'
            };
        }

        return { valid: true };
    }

    /**
     * Procesa los archivos válidos
     * @param {Array} files - Array de archivos válidos
     */
    async processFiles(files) {
        for (const file of files) {
            const fileData = {
                id: this.generateFileId(),
                name: file.name,
                size: file.size,
                type: file.type,
                lastModified: file.lastModified,
                file: file,
                preview: null,
                status: 'ready'
            };

            // Generar preview si es imagen
            if (file.type.startsWith('image/')) {
                try {
                    fileData.preview = await this.generatePreview(file);
                } catch (error) {
                    console.warn('No se pudo generar preview para', file.name);
                }
            }

            this.uploadedFiles.push(fileData);
        }
    }

    /**
     * Genera un preview para archivos de imagen
     * @param {File} file - Archivo de imagen
     * @returns {Promise<string>} - URL del preview
     */
    generatePreview(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                resolve(e.target.result);
            };
            
            reader.onerror = () => {
                reject(new Error('Error al generar preview'));
            };
            
            reader.readAsDataURL(file);
        });
    }

    /**
     * Actualiza la lista visual de archivos
     */
    updateFileList() {
        const fileList = document.getElementById('fileList');
        if (!fileList) return;

        if (this.uploadedFiles.length === 0) {
            fileList.innerHTML = '';
            return;
        }

        fileList.innerHTML = this.uploadedFiles.map(file => 
            this.createFileItemHTML(file)
        ).join('');

        // Agregar event listeners a botones de eliminar
        this.setupRemoveButtons();
    }

    /**
     * Crea el HTML para un item de archivo
     * @param {Object} fileData - Datos del archivo
     * @returns {string} - HTML del item
     */
    createFileItemHTML(fileData) {
        const fileExtension = this.getFileExtension(fileData.name);
        const fileIcon = this.getFileIcon(fileExtension);
        const preview = fileData.preview ? 
            `<img src="${fileData.preview}" alt="Preview" style="width: 40px; height: 40px; object-fit: cover; border-radius: 4px;">` :
            `<div class="file-icon" style="background: ${this.getFileColor(fileExtension)};">${fileIcon}</div>`;

        return `
            <div class="file-item" data-file-id="${fileData.id}">
                <div class="file-info">
                    ${preview}
                    <div class="file-details">
                        <h4>${fileData.name}</h4>
                        <p>${this.formatFileSize(fileData.size)} • ${fileExtension.toUpperCase()}</p>
                    </div>
                </div>
                <button class="file-remove" onclick="fileUpload.removeFile('${fileData.id}')">
                    Eliminar
                </button>
            </div>
        `;
    }

    /**
     * Configura los botones de eliminar
     */
    setupRemoveButtons() {
        const removeButtons = document.querySelectorAll('.file-remove');
        removeButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.stopPropagation();
                // La función onClick ya está definida en el HTML
            });
        });
    }

    /**
     * Elimina un archivo de la lista
     * @param {string} fileId - ID del archivo a eliminar
     */
    removeFile(fileId) {
        const index = this.uploadedFiles.findIndex(file => file.id === fileId);
        
        if (index !== -1) {
            const fileName = this.uploadedFiles[index].name;
            this.uploadedFiles.splice(index, 1);
            this.updateFileList();
            
            showAlert(`${fileName} eliminado`, 'info');
        }
    }

    /**
     * Obtiene todos los archivos cargados
     * @returns {Array} - Array de archivos
     */
    getFiles() {
        return this.uploadedFiles;
    }

    /**
     * Limpia todos los archivos
     */
    clearFiles() {
        this.uploadedFiles = [];
        this.updateFileList();
    }

    /**
     * Obtiene la extensión de un archivo
     * @param {string} filename - Nombre del archivo
     * @returns {string} - Extensión del archivo
     */
    getFileExtension(filename) {
        return filename.split('.').pop().toLowerCase();
    }

    /**
     * Obtiene el icono para un tipo de archivo
     * @param {string} extension - Extensión del archivo
     * @returns {string} - Icono del archivo
     */
    getFileIcon(extension) {
        const icons = {
            'jpg': '📷',
            'jpeg': '📷',
            'png': '🖼️',
            'svg': '🎨',
            'pdf': '📄',
            'psd': '🎨'
        };
        
        return icons[extension] || '📄';
    }

    /**
     * Obtiene el color para un tipo de archivo
     * @param {string} extension - Extensión del archivo
     * @returns {string} - Color del archivo
     */
    getFileColor(extension) {
        const colors = {
            'jpg': 'var(--primary-accent)',
            'jpeg': 'var(--primary-accent)',
            'png': 'var(--primary-medium)',
            'svg': 'var(--primary-dark)',
            'pdf': '#e74c3c',
            'psd': '#3498db'
        };
        
        return colors[extension] || 'var(--primary-medium)';
    }

    /**
     * Formatea el tamaño del archivo
     * @param {number} bytes - Tamaño en bytes
     * @returns {string} - Tamaño formateado
     */
    formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }

    /**
     * Genera un ID único para el archivo
     * @returns {string} - ID único
     */
    generateFileId() {
        return 'file_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Muestra errores de validación
     * @param {Array} errors - Array de errores
     */
    showErrors(errors) {
        errors.forEach(error => {
            showAlert(error, 'error');
        });
    }

    /**
     * Verifica si hay archivos cargados
     * @returns {boolean}
     */
    hasFiles() {
        return this.uploadedFiles.length > 0;
    }

    /**
     * Obtiene el número de archivos cargados
     * @returns {number}
     */
    getFileCount() {
        return this.uploadedFiles.length;
    }

    /**
     * Obtiene el tamaño total de todos los archivos
     * @returns {number} - Tamaño total en bytes
     */
    getTotalSize() {
        return this.uploadedFiles.reduce((total, file) => total + file.size, 0);
    }
}

// Variable global para acceso desde HTML
let fileUpload;

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    fileUpload = new FileUpload();
});

window.fileUpload = window.fileUpload || {
    hasFiles: () => false,
    getFiles: () => [],
    clearFiles: () => {}
};