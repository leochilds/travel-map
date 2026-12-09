/**
 * Map component - handles D3 map rendering and interactions
 */

import * as d3 from 'd3';

export class MapComponent {
    constructor(containerId, config) {
        this.container = d3.select(`#${containerId}`);
        this.config = config;
        this.svg = null;
        this.g = null;
        this.projection = null;
        this.path = null;
        this.zoom = null;
        this.countryDataMap = null;
        this.selectedCountry = null;
        this.onCountryClick = null;
        this.onCountryHover = null;
    }

    /**
     * Initialize the map
     */
    async init(worldMapData, countryDataMap) {
        this.countryDataMap = countryDataMap;
        
        const width = this.container.node().clientWidth;
        const height = this.container.node().clientHeight;
        
        // Setup SVG
        this.svg = this.container
            .attr('width', width)
            .attr('height', height);
        
        // Add pattern definitions
        this.addPatterns();
        
        // Create main group for zoom/pan
        this.g = this.svg.append('g');
        
        // Setup projection - Equirectangular (Plate Carrée) for simple, familiar appearance
        // Use fitExtent to automatically scale map to fill available space
        this.projection = d3.geoEquirectangular()
            .center([0, 0]);
        
        // Fit the world map to the available space
        this.fitMapToContainer(worldMapData, width, height);
        
        this.path = d3.geoPath().projection(this.projection);
        
        // Setup zoom behavior
        if (this.config.map.zoomEnabled || this.config.map.panEnabled) {
            this.zoom = d3.zoom()
                .scaleExtent([this.config.map.minZoom, this.config.map.maxZoom])
                .on('zoom', (event) => {
                    this.g.attr('transform', event.transform);
                });
            
            this.svg.call(this.zoom);
        }
        
        // Draw countries
        this.drawCountries(worldMapData);
        
        // Handle window resize
        window.addEventListener('resize', () => this.handleResize());
    }

    /**
     * Add SVG patterns for country fills
     */
    addPatterns() {
        const defs = this.svg.append('defs');
        
        // Diagonal stripe pattern
        const diagonalPattern = defs.append('pattern')
            .attr('id', 'diagonal-stripe')
            .attr('patternUnits', 'userSpaceOnUse')
            .attr('width', 8)
            .attr('height', 8);
        
        diagonalPattern.append('path')
            .attr('d', 'M-1,1 l2,-2 M0,8 l8,-8 M7,9 l2,-2')
            .attr('stroke', '#000000')
            .attr('stroke-width', 1);
        
        // Horizontal stripe pattern
        const horizontalPattern = defs.append('pattern')
            .attr('id', 'horizontal-stripe')
            .attr('patternUnits', 'userSpaceOnUse')
            .attr('width', 8)
            .attr('height', 8);
        
        horizontalPattern.append('line')
            .attr('x1', 0)
            .attr('y1', 4)
            .attr('x2', 8)
            .attr('y2', 4)
            .attr('stroke', '#000000')
            .attr('stroke-width', 2);
        
        // Vertical stripe pattern
        const verticalPattern = defs.append('pattern')
            .attr('id', 'vertical-stripe')
            .attr('patternUnits', 'userSpaceOnUse')
            .attr('width', 8)
            .attr('height', 8);
        
        verticalPattern.append('line')
            .attr('x1', 4)
            .attr('y1', 0)
            .attr('x2', 4)
            .attr('y2', 8)
            .attr('stroke', '#000000')
            .attr('stroke-width', 2);
        
        // Dots pattern
        const dotsPattern = defs.append('pattern')
            .attr('id', 'dots')
            .attr('patternUnits', 'userSpaceOnUse')
            .attr('width', 8)
            .attr('height', 8);
        
        dotsPattern.append('circle')
            .attr('cx', 4)
            .attr('cy', 4)
            .attr('r', 2)
            .attr('fill', '#000000');
    }

    /**
     * Draw countries on the map
     */
    drawCountries(worldMapData) {
        const countries = this.g.selectAll('.country')
            .data(worldMapData.features)
            .enter()
            .append('path')
            .attr('class', 'country')
            .attr('d', this.path)
            .attr('fill', (d) => this.getCountryColor(d))
            .attr('stroke', this.config.map.borderColor)
            .attr('stroke-width', this.config.map.borderWidth)
            .on('click', (event, d) => this.handleCountryClick(event, d))
            .on('mouseenter', (event, d) => this.handleCountryHover(event, d, true))
            .on('mouseleave', (event, d) => this.handleCountryHover(event, d, false));
    }

    /**
     * Get color for a country based on CSV data
     */
    getCountryColor(feature) {
        const countryCode = this.getCountryCode(feature);
        const countryData = this.getCountryData(feature, countryCode);
        
        if (countryData && countryData.color) {
            // Check if it's a pattern
            if (countryData.pattern) {
                return `url(#${countryData.pattern})`;
            }
            return countryData.color;
        }
        
        return this.config.map.defaultColor;
    }

    /**
     * Get standardized country code from feature
     */
    getCountryCode(feature) {
        // Try multiple possible properties for country code
        const code = (
            feature.properties['ISO3166-1-Alpha-3'] ||
            feature.properties.iso_a3 ||
            feature.properties.ISO_A3 ||
            feature.properties.adm0_a3 ||
            feature.properties.ADM0_A3 ||
            feature.id ||
            ''
        );
        
        // Return as string (handles -99 and normal codes)
        return String(code).toUpperCase();
    }

    /**
     * Get country data from the map, handling disputed territories specially
     */
    getCountryData(feature, countryCode) {
        if (!this.countryDataMap) {
            return null;
        }
        
        // First, try to find a proper country code (not -99)
        // This ensures that even if GeoJSON has bad data, we prioritize real country codes
        const properCountryCodes = ['FRA', 'NOR', 'GBR', 'DEU', 'USA', 'CAN', 'AUS', 'NZL', 'ESP', 'ITA', 'PRT', 'BEL', 'NLD', 'CHE', 'SWE', 'DNK', 'FIN', 'POL', 'CZE', 'GRC', 'IRL', 'AUT', 'ROU', 'HRV', 'SVN', 'ISL', 'LIE', 'LUX', 'MLT'];
        
        // Check if feature name/admin matches known countries and code is -99
        if (countryCode === '-99') {
            const geoJsonName = (
                feature.properties.name ||
                feature.properties.NAME ||
                feature.properties.admin ||
                feature.properties.ADMIN ||
                ''
            ).toUpperCase();
            
            // Check if this might be a major country misidentified as -99
            for (const properCode of properCountryCodes) {
                const properData = this.countryDataMap.get(properCode);
                if (properData && geoJsonName.includes(properData.country_name.toUpperCase())) {
                    // Found a match! Use the proper country data instead
                    console.warn(`GeoJSON feature "${geoJsonName}" has code -99 but matches ${properCode}. Using proper country data.`);
                    return properData;
                }
            }
            
            // It's a real disputed territory - try to match by name
            if (geoJsonName) {
                // Try exact match first with the special key format
                const nameKey = `-99:${geoJsonName}`;
                const exactMatch = this.countryDataMap.get(nameKey);
                if (exactMatch) {
                    return exactMatch;
                }
                
                // Try partial matching - find a CSV name that matches the GeoJSON name
                for (const [key, value] of this.countryDataMap.entries()) {
                    if (key.startsWith('-99:')) {
                        const csvName = key.substring(4); // Remove "-99:" prefix
                        if (geoJsonName.includes(csvName) || csvName.includes(geoJsonName)) {
                            return value;
                        }
                    }
                }
            }
            
            // Fall back to generic disputed territory lookup
            return this.countryDataMap.get(countryCode);
        }
        
        // Regular country lookup - code is not -99
        return this.countryDataMap.get(countryCode);
    }

    /**
     * Get country name from feature
     */
    getCountryName(feature) {
        const countryCode = this.getCountryCode(feature);
        const countryData = this.getCountryData(feature, countryCode);
        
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
     * Handle country click
     */
    handleCountryClick(event, feature) {
        event.stopPropagation();
        
        // Remove previous selection
        this.g.selectAll('.country').classed('selected', false);
        
        // Add selection to clicked country
        d3.select(event.currentTarget).classed('selected', true);
        
        const countryCode = this.getCountryCode(feature);
        const countryName = this.getCountryName(feature);
        const countryData = this.getCountryData(feature, countryCode);
        
        this.selectedCountry = {
            code: countryCode,
            name: countryName,
            data: countryData,
            feature: feature
        };
        
        if (this.onCountryClick) {
            this.onCountryClick(this.selectedCountry);
        }
    }

    /**
     * Handle country hover
     */
    handleCountryHover(event, feature, isEntering) {
        if (isEntering) {
            const countryName = this.getCountryName(feature);
            const countryCode = this.getCountryCode(feature);
            
            if (this.onCountryHover) {
                this.onCountryHover({
                    name: countryName,
                    code: countryCode,
                    x: event.pageX,
                    y: event.pageY
                }, true);
            }
        } else {
            if (this.onCountryHover) {
                this.onCountryHover(null, false);
            }
        }
    }

    /**
     * Fit map to container dimensions
     */
    fitMapToContainer(worldMapData, width, height) {
        // Use D3's fitSize to properly scale the map to fill the container
        // This calculates both scale and translation automatically
        this.projection.fitSize([width, height], worldMapData);
    }

    /**
     * Handle window resize
     */
    handleResize() {
        const width = this.container.node().clientWidth;
        const height = this.container.node().clientHeight;
        
        this.svg
            .attr('width', width)
            .attr('height', height);
        
        // Refit map to new container dimensions
        const worldMapData = { features: this.g.selectAll('.country').data() };
        this.fitMapToContainer(worldMapData, width, height);
        
        this.g.selectAll('.country')
            .attr('d', this.path);
    }

    /**
     * Clear selection
     */
    clearSelection() {
        this.g.selectAll('.country').classed('selected', false);
        this.selectedCountry = null;
    }

    /**
     * Update country data
     */
    updateCountryData(countryDataMap) {
        this.countryDataMap = countryDataMap;
        this.g.selectAll('.country')
            .attr('fill', (d) => this.getCountryColor(d));
    }

    /**
     * Zoom to a specific country
     */
    zoomToCountry(countryCode) {
        // Find the country feature
        const countryPath = this.g.selectAll('.country')
            .filter((d) => this.getCountryCode(d) === countryCode);
        
        if (countryPath.empty()) {
            console.warn(`Country ${countryCode} not found`);
            return;
        }
        
        const feature = countryPath.datum();
        
        // Clear previous selection and select this country
        this.clearSelection();
        countryPath.classed('selected', true);
        
        // Update selected country and trigger callback immediately
        const countryName = this.getCountryName(feature);
        const countryData = this.getCountryData(feature, countryCode);
        
        this.selectedCountry = {
            code: countryCode,
            name: countryName,
            data: countryData,
            feature: feature
        };
        
        // Trigger the country click callback before zooming
        if (this.onCountryClick) {
            this.onCountryClick(this.selectedCountry);
        }
        
        // Now perform the zoom animation
        const bounds = this.path.bounds(feature);
        const dx = bounds[1][0] - bounds[0][0];
        const dy = bounds[1][1] - bounds[0][1];
        const x = (bounds[0][0] + bounds[1][0]) / 2;
        const y = (bounds[0][1] + bounds[1][1]) / 2;
        
        const width = this.container.node().clientWidth;
        const height = this.container.node().clientHeight;
        const scale = Math.max(1, Math.min(8, 0.8 / Math.max(dx / width, dy / height)));
        const translate = [width / 2 - scale * x, height / 2 - scale * y];
        
        // Animate zoom
        this.svg.transition()
            .duration(750)
            .call(
                this.zoom.transform,
                d3.zoomIdentity.translate(translate[0], translate[1]).scale(scale)
            );
    }
}
