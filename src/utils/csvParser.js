/**
 * CSV parser utility
 */

/**
 * Parse CSV text into array of objects
 */
export function parseCSV(csvText) {
    const lines = csvText.trim().split('\n');
    if (lines.length === 0) return [];
    
    // Parse header
    const headers = parseCSVLine(lines[0]);
    
    // Parse data rows
    const data = [];
    for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        
        const values = parseCSVLine(line);
        const row = {};
        
        headers.forEach((header, index) => {
            row[header] = values[index] || '';
        });
        
        data.push(row);
    }
    
    return data;
}

/**
 * Parse a single CSV line, handling quoted fields
 */
function parseCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        const nextChar = line[i + 1];
        
        if (char === '"') {
            if (inQuotes && nextChar === '"') {
                // Escaped quote
                current += '"';
                i++;
            } else {
                // Toggle quote state
                inQuotes = !inQuotes;
            }
        } else if (char === ',' && !inQuotes) {
            // Field separator
            result.push(current.trim());
            current = '';
        } else {
            current += char;
        }
    }
    
    // Add last field
    result.push(current.trim());
    
    return result;
}

/**
 * Load and parse CSV from URL
 */
export async function loadCSV(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to load CSV: ${response.statusText}`);
        }
        const text = await response.text();
        return parseCSV(text);
    } catch (error) {
        console.error('Error loading CSV:', error);
        return [];
    }
}

/**
 * Transform CSV data into a map keyed by country code
 * Also creates a secondary lookup for disputed territories by name
 */
export function createCountryDataMap(csvData, codeField = 'country_code') {
    const map = new Map();
    
    csvData.forEach(row => {
        const code = row[codeField];
        if (code) {
            const upperCode = code.toUpperCase();
            
            // For disputed territories with code -99, store by name as well
            if (upperCode === '-99' && row.country_name) {
                // Store with a special key format: "-99:NAME"
                const nameKey = `-99:${row.country_name.toUpperCase()}`;
                map.set(nameKey, row);
            }
            
            // Always store by code (last one wins for duplicates)
            map.set(upperCode, row);
        }
    });
    
    return map;
}

/**
 * Extract unique values from a CSV column
 */
export function extractUniqueValues(csvData, columnName) {
    const values = new Set();
    
    csvData.forEach(row => {
        const value = row[columnName];
        if (value && value.trim()) {
            values.add(value.trim());
        }
    });
    
    return Array.from(values);
}
