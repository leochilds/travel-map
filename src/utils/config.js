/**
 * Configuration loader and manager
 */

let config = null;

/**
 * Load configuration from JSON file
 */
export async function loadConfig(configPath = '/config.json') {
    try {
        const response = await fetch(configPath);
        if (!response.ok) {
            throw new Error(`Failed to load config: ${response.statusText}`);
        }
        config = await response.json();
        applyTheme();
        return config;
    } catch (error) {
        console.error('Error loading config:', error);
        // Return default config if loading fails
        return getDefaultConfig();
    }
}

/**
 * Get current configuration
 */
export function getConfig() {
    return config || getDefaultConfig();
}

/**
 * Apply theme variables to CSS
 */
function applyTheme() {
    if (!config || !config.theme) return;
    
    const root = document.documentElement;
    
    // Apply color variables
    if (config.theme.colors) {
        Object.entries(config.theme.colors).forEach(([key, value]) => {
            root.style.setProperty(`--color-${key.replace(/_/g, '-')}`, value);
        });
    }
    
    // Apply font variables
    if (config.theme.fonts) {
        if (config.theme.fonts.body) {
            root.style.setProperty('--font-body', config.theme.fonts.body);
        }
        if (config.theme.fonts.title) {
            root.style.setProperty('--font-title', config.theme.fonts.title);
        }
    }
    
    // Apply info panel width
    if (config.infoPanel && config.infoPanel.width) {
        root.style.setProperty('--info-panel-width', config.infoPanel.width);
    }
}

/**
 * Get default configuration
 */
function getDefaultConfig() {
    return {
        theme: {
            colors: {
                dark_1: '#000000',
                light_1: '#ffffff',
                dark_2: '#474749',
                light_2: '#DED6CB',
                accent_1: '#F2EEE9',
                accent_2: '#9E9A9B',
                accent_3: '#B2B1B1',
                accent_4: '#A35EC5',
                accent_5: '#EC1B3C',
                accent_6: '#F36702'
            },
            fonts: {
                body: 'Arial Nova, Arial, sans-serif',
                title: 'Arial Nova, Arial, sans-serif'
            }
        },
        map: {
            defaultColor: '#DED6CB',
            borderColor: '#474749',
            borderWidth: 0.5,
            hoverBorderColor: '#000000',
            hoverBorderWidth: 1.5,
            projection: 'mercator',
            zoomEnabled: true,
            panEnabled: true,
            minZoom: 1,
            maxZoom: 8,
            transitionDuration: 200
        },
        legend: {
            position: 'bottom-left',
            title: 'Legend'
        },
        infoPanel: {
            position: 'right',
            width: '350px',
            title: 'Country Information'
        },
        data: {
            csvPath: '/data/countries.csv',
            worldMapPath: '/data/world-map.json'
        }
    };
}
