#!/usr/bin/env python3
"""Generate comprehensive CSV with all 258 territories"""

import json
import csv
import random

# Load the GeoJSON file
with open('public/data/world-map.json', 'r') as f:
    data = json.load(f)

# Extract all territories
territories = []
for feature in data['features']:
    code = feature['properties'].get('ISO3166-1-Alpha-3', '-99')
    name = feature['properties'].get('name', 'Unknown')
    territories.append((code, name))

# Sort by code
territories.sort(key=lambda x: (x[0], x[1]))

# Define status colors
GREEN = '#2ECC71'
AMBER = '#F39C12'
RED = '#EC1B3C'
BLUE = '#3498DB'

# Major business hubs for exemption status (with diagonal stripe)
exemption_codes = ['USA', 'SGP', 'ARE', 'HKG', 'CHE', 'LUX', 'IRL', 'NLD', 
                   'BEL', 'QAT', 'BHR', 'MAC', 'MCO', 'LIE', 'BMU', 'CYM', 'GGY', 'JEY']

# High risk countries (red)
red_codes = ['CHN', 'RUS', 'PRK', 'IRN', 'SYR', 'AFG', 'YEM', 'SOM', 'LBY', 
             'VEN', 'NIC', 'MMR', 'BLR', 'ERI', 'SDN', 'TKM', 'UZB']

# Generate CSV rows
rows = []
for code, name in territories:
    # Handle -99 (disputed territories) as red
    if code == '-99':
        status = 'red'
        color = RED
        pattern = ''
        reason = 'Travel restricted - disputed territory'
        info = 'Check with legal/diplomatic team before any travel'
    
    # Exemption status (business hubs)
    elif code in exemption_codes:
        status = 'exemption'
        color = BLUE
        pattern = 'diagonal-stripe'
        reason = 'Standing exemption for business travel'
        info = 'Pre-approved for business travelers. Apply through HR portal.'
    
    # Red status (high risk)
    elif code in red_codes:
        status = 'red'
        color = RED
        pattern = ''
        reason = 'High risk - travel advisory in effect'
        info = 'Essential travel only with approval. Consult security team.'
    
    # Distribute remaining territories between green and amber
    else:
        # Use hash of code to deterministically assign colors
        hash_val = sum(ord(c) for c in code)
        
        if hash_val % 2 == 0:
            status = 'green'
            color = GREEN
            pattern = ''
            reason = 'Low risk - standard travel permitted'
            info = 'Follow standard travel procedures. Check visa requirements.'
        else:
            status = 'amber'
            color = AMBER
            pattern = ''
            reason = 'Medium risk - additional requirements'
            info = 'Vaccination/testing may be required. Check latest entry requirements.'
    
    rows.append({
        'country_code': code,
        'country_name': name,
        'color': color,
        'pattern': pattern,
        'status': status,
        'reason': reason,
        'additional_info': info
    })

# Write CSV
with open('public/data/countries.csv', 'w', newline='', encoding='utf-8') as f:
    fieldnames = ['country_code', 'country_name', 'color', 'pattern', 'status', 'reason', 'additional_info']
    writer = csv.DictWriter(f, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(rows)

print(f"Generated CSV with {len(rows)} territories")
print(f"Green: {sum(1 for r in rows if r['status'] == 'green')}")
print(f"Amber: {sum(1 for r in rows if r['status'] == 'amber')}")
print(f"Red: {sum(1 for r in rows if r['status'] == 'red')}")
print(f"Exemption: {sum(1 for r in rows if r['status'] == 'exemption')}")
