# Usage Guide

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Your Map

Copy the example config and customize it:
```bash
cp config.example.json public/config.json
```

Edit `public/config.json` to set your brand colors and preferences.

### 3. Add Your Data

Edit `public/data/countries.csv` with your country information. The CSV format is:

```csv
country_code,country_name,color,pattern,status,reason,additional_info
GBR,United Kingdom,#2ECC71,,green,Low risk,"No restrictions"
USA,United States,#3498DB,diagonal-stripe,exemption,Business exemption,"Pre-approved only"
```

**Important:** Use ISO 3166-1 alpha-3 country codes (GBR, USA, FRA, etc.)

### 4. Run the Development Server
```bash
npm run dev
```

Visit `http://localhost:5173` (or the port shown in terminal)

### 5. Build for Production
```bash
npm run build
```

The static files will be in the `dist/` folder, ready to deploy.

## Customizing Colors

Your company colors are already configured in `public/config.json`:

- **DARK_1** (#000000) - Headers, titles, primary text
- **LIGHT_1** (#ffffff) - Backgrounds, light text
- **DARK_2** (#474749) - Secondary text, borders
- **LIGHT_2** (#DED6CB) - Default country color
- **ACCENT_1** (#F2EEE9) - Page background
- **ACCENT_2** (#9E9A9B) - Subtle elements
- **ACCENT_3** (#B2B1B1) - UI accents
- **ACCENT_4** (#A35EC5) - Purple accent
- **ACCENT_5** (#EC1B3C) - Red accent (high risk)
- **ACCENT_6** (#F36702) - Orange accent

Use these color codes in your CSV file for consistent branding.

## CSV Column Guide

### Required Columns
- `country_code` - ISO 3166-1 alpha-3 (e.g., GBR, USA, FRA)
- `country_name` - Display name
- `color` - Hex color code

### Optional Columns
- `pattern` - Pattern overlay (diagonal-stripe, horizontal-stripe, vertical-stripe, dots)
- `status` - Category for legend (green, amber, red, exemption)
- Add ANY other columns - they'll appear in the info panel automatically!

### Example for Travel Restrictions Map

```csv
country_code,country_name,color,pattern,status,reason,additional_info,last_updated
GBR,United Kingdom,#2ECC71,,green,Fully vaccinated - low risk,No restrictions,2026-03-01
USA,United States,#3498DB,diagonal-stripe,exemption,Standing exemption,Pre-approved business travel only,2026-03-01
FRA,France,#F39C12,,amber,Vaccination required,PCR test within 72 hours,2026-02-28
CHN,China,#EC1B3C,,red,Travel banned,Essential travel only - approval required,2026-02-15
```

## Color Recommendations for Travel Status

Based on your brand palette:

- **Green (Low Risk)**: `#2ECC71` (custom green, or use ACCENT_4)
- **Amber (Medium Risk)**: `#F39C12` (custom orange, or use ACCENT_6)
- **Red (High Risk)**: `#EC1B3C` (ACCENT_5)
- **Exemption**: `#3498DB` (custom blue)

## Adding Patterns

Use patterns to distinguish special categories:

```csv
country_code,country_name,color,pattern,status
USA,United States,#3498DB,diagonal-stripe,exemption
SGP,Singapore,#3498DB,diagonal-stripe,exemption
```

Available patterns:
- `diagonal-stripe`
- `horizontal-stripe`
- `vertical-stripe`
- `dots`

## Tips for Small Countries

The map automatically:
- Enlarges clickable areas for small countries
- Shows tooltips on hover for all countries
- Allows zoom/pan to focus on specific regions

To zoom in on a region, use your mouse wheel or trackpad.

## Updating Data

Simply edit `public/data/countries.csv` and refresh the browser. The map will reload with your new data automatically in development mode.

## Common Tasks

### Change Map Title
Edit `index.html` - look for:
```html
<h1 class="app-title">Interactive World Map</h1>
```

### Change Legend Title
Edit `public/config.json`:
```json
"legend": {
  "title": "Travel Restrictions"
}
```

### Adjust Info Panel Width
Edit `public/config.json`:
```json
"infoPanel": {
  "width": "400px"
}
```

### Change Zoom Limits
Edit `public/config.json`:
```json
"map": {
  "minZoom": 1,
  "maxZoom": 10
}
```

## Deployment Checklist

1. ✅ Update `public/data/countries.csv` with your final data
2. ✅ Verify colors in `public/config.json`
3. ✅ Test locally with `npm run dev`
4. ✅ Build production files: `npm run build`
5. ✅ Test the `dist/` folder locally: `npm run preview`
6. ✅ Deploy `dist/` folder to your hosting service

## Need Help?

Check the main README.md for troubleshooting and detailed documentation.
