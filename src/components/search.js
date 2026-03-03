/**
 * Search component - handles country search functionality
 */

export class SearchComponent {
    constructor(containerId, config) {
        this.container = document.getElementById(containerId);
        this.config = config;
        this.input = null;
        this.dropdown = null;
        this.countries = [];
        this.filteredCountries = [];
        this.selectedIndex = -1;
        this.onCountrySelect = null;
    }

    /**
     * Initialize the search component
     */
    init(countryDataMap, worldMapData) {
        // Build searchable countries list
        this.countries = [];
        
        worldMapData.features.forEach(feature => {
            const code = this.getCountryCode(feature);
            const name = this.getCountryName(feature, countryDataMap, code);
            const countryData = this.getCountryData(feature, code, countryDataMap);
            const alternateNames = countryData?.alternate_names || '';
            
            if (code && name && name !== 'Unknown') {
                this.countries.push({
                    code: code,
                    name: name,
                    alternateNames: alternateNames,
                    feature: feature
                });
            }
        });
        
        // Sort countries alphabetically
        this.countries.sort((a, b) => a.name.localeCompare(b.name));
        
        // Create search input
        this.createSearchInput();
        
        // Setup event listeners
        this.setupEventListeners();
    }

    /**
     * Create search input element
     */
    createSearchInput() {
        this.input = document.createElement('input');
        this.input.type = 'text';
        this.input.className = 'search-input';
        this.input.placeholder = 'Search for a country...';
        this.input.setAttribute('autocomplete', 'off');
        
        this.dropdown = document.createElement('div');
        this.dropdown.className = 'search-dropdown';
        this.dropdown.style.display = 'none';
        
        this.container.appendChild(this.input);
        this.container.appendChild(this.dropdown);
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Input event - filter countries as user types
        this.input.addEventListener('input', (e) => {
            const query = e.target.value.trim();
            
            if (query.length === 0) {
                this.hideDropdown();
                return;
            }
            
            this.filterCountries(query);
            this.showDropdown();
        });
        
        // Keyboard navigation
        this.input.addEventListener('keydown', (e) => {
            if (!this.dropdown.style.display || this.dropdown.style.display === 'none') {
                return;
            }
            
            switch (e.key) {
                case 'ArrowDown':
                    e.preventDefault();
                    this.selectNext();
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    this.selectPrevious();
                    break;
                case 'Enter':
                    e.preventDefault();
                    this.selectCurrent();
                    break;
                case 'Escape':
                    this.hideDropdown();
                    this.input.blur();
                    break;
            }
        });
        
        // Click outside to close
        document.addEventListener('click', (e) => {
            if (!this.container.contains(e.target)) {
                this.hideDropdown();
            }
        });
        
        // Focus event
        this.input.addEventListener('focus', () => {
            if (this.input.value.trim().length > 0) {
                this.filterCountries(this.input.value.trim());
                this.showDropdown();
            }
        });
    }

    /**
     * Filter countries based on search query
     */
    filterCountries(query) {
        const lowerQuery = query.toLowerCase();
        
        this.filteredCountries = this.countries.filter(country => {
            // Search in country name
            if (country.name.toLowerCase().includes(lowerQuery)) {
                return true;
            }
            // Search in country code
            if (country.code.toLowerCase().includes(lowerQuery)) {
                return true;
            }
            // Search in alternate names (semicolon-separated)
            if (country.alternateNames && country.alternateNames.length > 0) {
                const alternates = country.alternateNames.split(';');
                for (const alt of alternates) {
                    if (alt.trim().toLowerCase().includes(lowerQuery)) {
                        return true;
                    }
                }
            }
            return false;
        });
        
        // Limit results to 10 for performance
        this.filteredCountries = this.filteredCountries.slice(0, 10);
        this.selectedIndex = -1;
        
        this.renderDropdown();
    }

    /**
     * Render dropdown with filtered countries
     */
    renderDropdown() {
        this.dropdown.innerHTML = '';
        
        if (this.filteredCountries.length === 0) {
            const noResults = document.createElement('div');
            noResults.className = 'search-dropdown-item search-no-results';
            noResults.textContent = 'No countries found';
            this.dropdown.appendChild(noResults);
            return;
        }
        
        this.filteredCountries.forEach((country, index) => {
            const item = document.createElement('div');
            item.className = 'search-dropdown-item';
            item.textContent = country.name;
            item.dataset.index = index;
            
            item.addEventListener('click', () => {
                this.selectCountry(country);
            });
            
            item.addEventListener('mouseenter', () => {
                this.selectedIndex = index;
                this.updateSelection();
            });
            
            this.dropdown.appendChild(item);
        });
        
        this.updateSelection();
    }

    /**
     * Show dropdown
     */
    showDropdown() {
        if (this.filteredCountries.length > 0 || this.input.value.trim().length > 0) {
            this.dropdown.style.display = 'block';
        }
    }

    /**
     * Hide dropdown
     */
    hideDropdown() {
        this.dropdown.style.display = 'none';
        this.selectedIndex = -1;
    }

    /**
     * Select next item in dropdown
     */
    selectNext() {
        if (this.filteredCountries.length === 0) return;
        
        this.selectedIndex = Math.min(
            this.selectedIndex + 1,
            this.filteredCountries.length - 1
        );
        this.updateSelection();
        this.scrollToSelected();
    }

    /**
     * Select previous item in dropdown
     */
    selectPrevious() {
        if (this.filteredCountries.length === 0) return;
        
        this.selectedIndex = Math.max(this.selectedIndex - 1, 0);
        this.updateSelection();
        this.scrollToSelected();
    }

    /**
     * Update visual selection in dropdown
     */
    updateSelection() {
        const items = this.dropdown.querySelectorAll('.search-dropdown-item');
        items.forEach((item, index) => {
            if (index === this.selectedIndex) {
                item.classList.add('selected');
            } else {
                item.classList.remove('selected');
            }
        });
    }

    /**
     * Scroll to selected item
     */
    scrollToSelected() {
        const selectedItem = this.dropdown.querySelector('.search-dropdown-item.selected');
        if (selectedItem) {
            selectedItem.scrollIntoView({
                block: 'nearest',
                behavior: 'smooth'
            });
        }
    }

    /**
     * Select current highlighted item
     */
    selectCurrent() {
        if (this.selectedIndex >= 0 && this.selectedIndex < this.filteredCountries.length) {
            this.selectCountry(this.filteredCountries[this.selectedIndex]);
        }
    }

    /**
     * Select a country
     */
    selectCountry(country) {
        this.input.value = country.name;
        this.hideDropdown();
        
        if (this.onCountrySelect) {
            this.onCountrySelect(country);
        }
        
        // Blur input to remove focus
        this.input.blur();
    }

    /**
     * Get country code from feature
     */
    getCountryCode(feature) {
        const code = (
            feature.properties['ISO3166-1-Alpha-3'] ||
            feature.properties.iso_a3 ||
            feature.properties.ISO_A3 ||
            feature.properties.adm0_a3 ||
            feature.properties.ADM0_A3 ||
            feature.id ||
            ''
        );
        return String(code).toUpperCase();
    }

    /**
     * Get country data from the map, handling disputed territories specially
     */
    getCountryData(feature, countryCode, countryDataMap) {
        if (!countryDataMap) {
            return null;
        }
        
        // For disputed territories (code -99), try to match by name
        if (countryCode === '-99') {
            const geoJsonName = (
                feature.properties.name ||
                feature.properties.NAME ||
                feature.properties.admin ||
                feature.properties.ADMIN ||
                ''
            ).toUpperCase();
            
            if (geoJsonName) {
                // Try exact match first with the special key format
                const nameKey = `-99:${geoJsonName}`;
                const exactMatch = countryDataMap.get(nameKey);
                if (exactMatch) {
                    return exactMatch;
                }
                
                // Try partial matching - find a CSV name that matches the GeoJSON name
                for (const [key, value] of countryDataMap.entries()) {
                    if (key.startsWith('-99:')) {
                        const csvName = key.substring(4); // Remove "-99:" prefix
                        if (geoJsonName.includes(csvName) || csvName.includes(geoJsonName)) {
                            return value;
                        }
                    }
                }
            }
            
            // Fall back to regular lookup
            return countryDataMap.get(countryCode);
        }
        
        // Regular country lookup
        return countryDataMap.get(countryCode);
    }

    /**
     * Get country name from feature
     */
    getCountryName(feature, countryDataMap, code) {
        const countryData = this.getCountryData(feature, code, countryDataMap);
        
        if (countryData && countryData.country_name) {
            return countryData.country_name;
        }
        
        return (
            feature.properties.name ||
            feature.properties.NAME ||
            feature.properties.admin ||
            feature.properties.ADMIN ||
            'Unknown'
        );
    }

    /**
     * Clear search input
     */
    clear() {
        this.input.value = '';
        this.hideDropdown();
    }
}
