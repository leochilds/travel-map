# Interactive World Map SPA

A static, interactive world map application for visualizing country-specific data. Built with D3.js and vanilla JavaScript, this SPA can be easily customized and deployed to any static hosting service.

## Features

- 🗺️ **Interactive World Map** - Click countries to view detailed information, hover for tooltips
- 🎨 **Customizable Styling** - Easy theming via configuration file with support for colors and patterns
- 📊 **CSV-Driven Data** - All country data loaded from a simple CSV file
- 🔍 **Zoom & Pan** - Navigate the map with mouse/trackpad controls
- 📱 **Responsive Legend** - Auto-generated key from your data
- 🎯 **Side Panel** - Clean information display that doesn't obscure the map
- 🚀 **Static Build** - Deploy anywhere (GitHub Pages, Netlify, S3, etc.)

## Quick Start

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

The development server will start at `http://localhost:5173`

## Configuration

### Theme Configuration

Edit `public/config.json` to customize colors, fonts, and behavior:

```json
{
  "theme": {
    "colors": {
      "dark_1": "#000000",
      "light_1": "#ffffff",
      "dark_2": "#474749",
      "light_2": "#DED6CB",
      "accent_1": "#F2EEE9",
      "accent_2": "#9E9A9B",
      "accent_3": "#B2B1B1",
      "accent_4": "#A35EC5",
      "accent_5": "#EC1B3C",
      "accent_6": "#F36702"
    },
    "fonts": {
      "body": "Arial Nova, Arial, sans-serif",
      "title": "Arial Nova, Arial, sans-serif"
    }
  },
  "map": {
    "defaultColor": "#DED6CB",
    "borderColor": "#474749",
    "zoomEnabled": true,
    "panEnabled": true,
    "minZoom": 1,
    "maxZoom": 8
  },
  "legend": {
    "position": "bottom-left",
    "title": "Legend"
  },
  "infoPanel": {
    "width": "350px",
    "title": "Country Information"
  }
}
```

### Data Configuration

Update your country data in `public/data/countries.csv`:

```csv
country_code,country_name,color,pattern,status,reason,additional_info
GBR,United Kingdom,#2ECC71,,green,Low risk,"No restrictions"
USA,United States,#3498DB,diagonal-stripe,exemption,Business exemption,"Pre-approved only"
CHN,China,#E74C3C,,red,High risk,"Travel banned"
```

#### CSV Column Reference

**Required Columns:**
- `country_code` - ISO 3166-1 alpha-3 country code (e.g., USA, GBR, FRA)
- `country_name` - Display name for the country
- `color` - Hex color code for the country (e.g., #2ECC71)

**Optional Columns:**
- `pattern` - Pattern overlay: `diagonal-stripe`, `horizontal-stripe`, `vertical-stripe`, or `dots`
- `status` - Used for legend grouping (e.g., green, amber, red)
- Any other columns you add will automatically appear in the info panel

#### Available Patterns

- `diagonal-stripe` - Diagonal lines overlay
- `horizontal-stripe` - Horizontal lines overlay
- `vertical-stripe` - Vertical lines overlay
- `dots` - Dotted pattern overlay

Patterns are overlaid on the base color specified in the `color` column.

## Project Structure

```
travel-map/
├── public/
│   ├── config.json          # Application configuration
│   └── data/
│       ├── countries.csv    # Your country data
│       └── world-map.json   # GeoJSON world map data
├── src/
│   ├── main.js              # Application entry point
│   ├── components/
│   │   ├── map.js           # D3 map component
│   │   ├── infoPanel.js     # Information panel
│   │   ├── legend.js        # Legend/key component
│   │   └── tooltip.js       # Hover tooltip
│   ├── utils/
│   │   ├── config.js        # Configuration loader
│   │   └── csvParser.js     # CSV parsing utilities
│   └── styles/
│       └── main.css         # Application styles
├── index.html               # Main HTML file
└── package.json             # Dependencies
```

## Customization Guide

### Changing Colors

1. Edit `public/config.json`
2. Update the `theme.colors` section with your brand colors
3. The app automatically applies these as CSS variables

### Adding Custom Data Fields

Simply add new columns to your CSV file. They will automatically appear in the info panel with formatted labels:

```csv
country_code,country_name,color,status,travel_advisory,visa_requirements,health_notes
GBR,United Kingdom,#2ECC71,green,Level 1 - Exercise normal precautions,Not required for US citizens,No special requirements
```

### Customizing Fonts

Update the `theme.fonts` section in `config.json`. Make sure the fonts are available (web safe or include via `@font-face` in CSS).

### Adjusting Map Behavior

Modify these settings in `config.json`:

- `minZoom` / `maxZoom` - Control zoom limits
- `zoomEnabled` / `panEnabled` - Enable/disable interactions
- `defaultColor` - Color for countries without data
- `borderColor` / `borderWidth` - Country border styling

## Deployment

### Build for Production

```bash
npm run build
```

This creates a `dist/` folder with all static files optimized for production.

### Deploy to GitHub Pages

```bash
# After building
npm install -g gh-pages
gh-pages -d dist
```

### Deploy to Netlify

1. Connect your repository to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `dist`

### Deploy to AWS S3

```bash
aws s3 sync dist/ s3://your-bucket-name --delete
```

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

**Note:** This application is designed for desktop viewing with landscape orientation.

## Use Cases

This map is perfect for:

- Travel restriction visualization
- Sales territory mapping
- Market analysis dashboards
- Risk assessment tools
- Policy tracking
- Educational visualizations

## Technical Stack

- **D3.js** - Map rendering and interactions
- **Vanilla JavaScript** - No heavy frameworks
- **Vite** - Build tooling and dev server
- **CSS3** - Modern styling with CSS variables

## Troubleshooting

### Map doesn't load
- Check browser console for errors
- Verify `public/data/world-map.json` exists
- Ensure config paths are correct

### Countries not colored
- Verify CSV country codes match ISO 3166-1 alpha-3 format
- Check that color values are valid hex codes
- Look for parsing errors in console

### Patterns not showing
- Ensure pattern name matches: `diagonal-stripe`, `horizontal-stripe`, `vertical-stripe`, or `dots`
- Check that both `color` and `pattern` columns are filled

## License

MIT License - feel free to use this for any purpose!

## Contributing

Contributions welcome! Please open an issue or PR on GitHub.

---

Built with ❤️ for the open source community
