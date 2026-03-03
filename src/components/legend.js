/**
 * Legend component - displays color key
 */

export class LegendComponent {
    constructor(containerId, config) {
        this.container = document.getElementById(containerId);
        this.config = config;
        this.legendItems = [];
        this.onLegendItemClick = null;
    }

    /**
     * Initialize the legend
     */
    init() {
        this.render();
    }

    /**
     * Update legend with data from CSV
     */
    updateLegend(csvData) {
        // Extract unique combinations of status and color with metadata
        const itemsMap = new Map();
        
        csvData.forEach(row => {
            // Try to get a label (status, category, etc.)
            const label = row.status || row.category || row.type || 'No data';
            const color = row.color || this.config.map.defaultColor;
            const pattern = row.pattern || null;
            
            // Use label as key to avoid duplicates
            if (!itemsMap.has(label)) {
                itemsMap.set(label, { 
                    label, 
                    color, 
                    pattern,
                    reason: row.reason || '',
                    additionalInfo: row.additional_info || '',
                    count: 1
                });
            } else {
                // Increment count for existing categories
                itemsMap.get(label).count++;
            }
        });
        
        this.legendItems = Array.from(itemsMap.values());
        this.render();
    }

    /**
     * Render the legend
     */
    render() {
        if (this.legendItems.length === 0) {
            this.container.style.display = 'none';
            return;
        }
        
        this.container.style.display = 'block';
        
        let html = '';
        
        // Title
        const title = this.config.legend.title || 'Legend';
        html += `<div class="legend-title">${this.escapeHtml(title)}</div>`;
        
        // Items
        html += '<div class="legend-items">';
        
        this.legendItems.forEach((item, index) => {
            html += `<div class="legend-item" data-index="${index}">`;
            
            // Color swatch
            if (item.pattern) {
                html += `<svg class="legend-color" width="24" height="24">`;
                html += `<rect width="24" height="24" fill="${item.color}" />`;
                html += `<rect width="24" height="24" fill="url(#${item.pattern})" />`;
                html += `</svg>`;
            } else {
                html += `<div class="legend-color" style="background-color: ${item.color};"></div>`;
            }
            
            // Label
            html += `<div class="legend-label">${this.escapeHtml(item.label)}</div>`;
            
            html += '</div>';
        });
        
        html += '</div>';
        
        this.container.innerHTML = html;
        
        // Attach click handlers
        this.attachClickHandlers();
    }
    
    /**
     * Attach click handlers to legend items
     */
    attachClickHandlers() {
        const legendItemElements = this.container.querySelectorAll('.legend-item');
        
        legendItemElements.forEach((element) => {
            element.addEventListener('click', (event) => {
                const index = parseInt(element.getAttribute('data-index'), 10);
                const item = this.legendItems[index];
                
                if (this.onLegendItemClick && item) {
                    this.onLegendItemClick(item);
                }
            });
        });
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
     * Manually add legend items
     */
    setLegendItems(items) {
        this.legendItems = items;
        this.render();
    }
}
