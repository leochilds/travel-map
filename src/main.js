/**
 * Main application entry point
 */

import { loadConfig } from './utils/config.js';
import { loadCSV, createCountryDataMap } from './utils/csvParser.js';
import { MapComponent } from './components/map.js';
import { InfoPanelComponent } from './components/infoPanel.js';
import { LegendComponent } from './components/legend.js';
import { TooltipComponent } from './components/tooltip.js';
import { SearchComponent } from './components/search.js';

class App {
    constructor() {
        this.config = null;
        this.mapComponent = null;
        this.infoPanelComponent = null;
        this.legendComponent = null;
        this.tooltipComponent = null;
        this.searchComponent = null;
        this.countryDataMap = null;
        this.worldMapData = null;
    }

    /**
     * Initialize the application
     */
    async init() {
        try {
            // Show loading state
            this.showLoading();

            // Load configuration
            this.config = await loadConfig('/config.json');
            console.log('Configuration loaded', this.config);

            // Load CSV data
            const csvData = await loadCSV(this.config.data.csvPath);
            console.log(`Loaded ${csvData.length} country records from CSV`);
            
            // Create country data map
            this.countryDataMap = createCountryDataMap(csvData);

            // Load world map GeoJSON
            this.worldMapData = await this.loadWorldMap();
            console.log('World map data loaded');

            // Initialize components
            this.mapComponent = new MapComponent('map', this.config);
            this.infoPanelComponent = new InfoPanelComponent('info-panel', this.config);
            this.legendComponent = new LegendComponent('legend', this.config);
            this.tooltipComponent = new TooltipComponent('tooltip');
            this.searchComponent = new SearchComponent('search-container', this.config);

            // Set up event handlers
            this.mapComponent.onCountryClick = (country) => {
                this.infoPanelComponent.showCountry(country);
            };

            this.mapComponent.onCountryHover = (info, isEntering) => {
                if (isEntering && info) {
                    this.tooltipComponent.show(info.name, info.x, info.y);
                } else {
                    this.tooltipComponent.hide();
                }
            };

            this.searchComponent.onCountrySelect = (country) => {
                // Build the full country info object
                const countryInfo = {
                    code: country.code,
                    name: country.name,
                    data: this.countryDataMap.get(country.code),
                    feature: country.feature
                };
                
                // Directly update the info panel
                this.infoPanelComponent.showCountry(countryInfo);
                
                // Then zoom to the country on the map
                this.mapComponent.zoomToCountry(country.code);
            };

            this.legendComponent.onLegendItemClick = (categoryInfo) => {
                // Display category information in the info panel
                this.infoPanelComponent.showCategory(categoryInfo);
            };

            // Initialize components
            await this.mapComponent.init(this.worldMapData, this.countryDataMap);
            this.infoPanelComponent.init();
            this.legendComponent.updateLegend(csvData);
            this.searchComponent.init(this.countryDataMap, this.worldMapData);

            // Hide loading state
            this.hideLoading();

            console.log('Application initialized successfully');
        } catch (error) {
            console.error('Error initializing application:', error);
            this.showError(error.message);
        }
    }

    /**
     * Load world map GeoJSON data
     */
    async loadWorldMap() {
        try {
            const response = await fetch(this.config.data.worldMapPath);
            if (!response.ok) {
                throw new Error(`Failed to load world map: ${response.statusText}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Error loading world map:', error);
            throw error;
        }
    }

    /**
     * Show loading state
     */
    showLoading() {
        const loadingDiv = document.createElement('div');
        loadingDiv.id = 'loading';
        loadingDiv.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 1.5rem;
            z-index: 9999;
        `;
        loadingDiv.textContent = 'Loading...';
        document.body.appendChild(loadingDiv);
    }

    /**
     * Hide loading state
     */
    hideLoading() {
        const loadingDiv = document.getElementById('loading');
        if (loadingDiv) {
            loadingDiv.remove();
        }
    }

    /**
     * Show error message
     */
    showError(message) {
        const loadingDiv = document.getElementById('loading');
        if (loadingDiv) {
            loadingDiv.innerHTML = `
                <div style="text-align: center; padding: 2rem;">
                    <h2 style="margin-bottom: 1rem;">Error Loading Application</h2>
                    <p style="margin-bottom: 1rem;">${message}</p>
                    <p style="font-size: 0.875rem; opacity: 0.7;">Check the console for more details.</p>
                </div>
            `;
        }
    }
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        const app = new App();
        app.init();
    });
} else {
    const app = new App();
    app.init();
}
