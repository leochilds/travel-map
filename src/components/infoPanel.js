/**
 * Info Panel component - displays country information
 */

export class InfoPanelComponent {
    constructor(containerId, config) {
        this.container = document.getElementById(containerId);
        this.config = config;
        this.currentCountry = null;
    }

    /**
     * Initialize the info panel
     */
    init() {
        // Add click handler to clear when clicking outside
        document.addEventListener('click', (event) => {
            if (!this.container.contains(event.target) && 
                !event.target.closest('.country')) {
                this.showEmpty();
            }
        });
    }

    /**
     * Display country information
     */
    showCountry(countryInfo) {
        this.currentCountry = countryInfo;
        
        const contentDiv = this.container.querySelector('.info-panel-content');
        
        // Build the content HTML
        let html = '<div class="info-panel-data">';
        
        // Header
        html += '<div class="info-panel-header">';
        html += `<h2 class="info-panel-country-name">${this.escapeHtml(countryInfo.name)}</h2>`;
        
        // Status badge if available
        if (countryInfo.data && countryInfo.data.status) {
            const statusColor = countryInfo.data.color || this.config.map.defaultColor;
            html += `<span class="info-panel-status" style="background-color: ${statusColor}; color: ${this.getContrastColor(statusColor)};">`;
            html += this.escapeHtml(countryInfo.data.status);
            html += '</span>';
        }
        
        html += '</div>';
        
        // Body with all data fields
        if (countryInfo.data) {
            html += '<div class="info-panel-body">';
            
            // Iterate through all CSV fields except the basic ones
            const excludeFields = ['country_code', 'country_name', 'color', 'pattern', 'status'];
            
            Object.keys(countryInfo.data).forEach(key => {
                if (!excludeFields.includes(key)) {
                    const value = countryInfo.data[key];
                    if (value && value.trim()) {
                        html += '<div class="info-field">';
                        html += `<div class="info-field-label">${this.formatFieldName(key)}</div>`;
                        html += `<div class="info-field-value">${this.escapeHtml(value)}</div>`;
                        html += '</div>';
                    }
                }
            });
            
            html += '</div>';
        } else {
            html += '<div class="info-panel-body">';
            html += '<p>No additional information available for this country.</p>';
            html += '</div>';
        }
        
        html += '</div>';
        
        contentDiv.innerHTML = html;
    }

    /**
     * Show empty state
     */
    showEmpty() {
        this.currentCountry = null;
        const contentDiv = this.container.querySelector('.info-panel-content');
        contentDiv.innerHTML = `
            <div class="info-panel-empty">
                <p>Click on a country to view information</p>
            </div>
        `;
    }

    /**
     * Format field name from snake_case to Title Case
     */
    formatFieldName(fieldName) {
        return fieldName
            .split('_')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(' ');
    }

    /**
     * Escape HTML to prevent XSS
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Get contrasting text color (black or white) for a background color
     */
    getContrastColor(hexColor) {
        // Remove # if present
        hexColor = hexColor.replace('#', '');
        
        // Convert to RGB
        const r = parseInt(hexColor.substr(0, 2), 16);
        const g = parseInt(hexColor.substr(2, 2), 16);
        const b = parseInt(hexColor.substr(4, 2), 16);
        
        // Calculate relative luminance
        const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        
        // Return black for light backgrounds, white for dark backgrounds
        return luminance > 0.5 ? '#000000' : '#ffffff';
    }
}
