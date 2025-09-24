# Quickstart Guide: Windows Desktop Dashboard

## Prerequisites
- Windows 10 or later
- Node.js 18+ installed
- Git for version control

## Installation & Setup

### 1. Clone and Install
```bash
git clone <repository-url>
cd windows-dashboard
npm install
```

### 2. Configure API Keys (Optional)
```bash
# Copy environment template
cp .env.example .env

# Edit .env file with your API keys
ALPHA_VANTAGE_API_KEY=your_key_here
OPENWEATHERMAP_API_KEY=your_key_here
```

### 3. Start Development
```bash
# Start development server
npm run dev

# In another terminal, start Electron
npm run electron:dev
```

## First Run Experience

### Initial Dashboard Setup
1. **Application Launch**: Dashboard opens with default widgets
2. **Welcome Dialog**: First-time setup guide appears
3. **Widget Selection**: Choose which widgets to enable
4. **Basic Configuration**: Set location for weather/daylight widgets

### Adding Your First Stock
1. Click the **+** button on the Stock Widget
2. Search for a stock symbol (e.g., "AAPL")
3. Select from search results
4. Stock appears in widget with live price

### Customizing Layout
1. **Drag & Drop**: Click and drag widgets to rearrange
2. **Resize**: Drag corner handles to resize widgets
3. **Show/Hide**: Right-click widget → "Hide Widget"
4. **Settings**: Click gear icon for widget-specific settings

## Core User Scenarios

### Scenario 1: Daily Market Check
**Given** I open the dashboard in the morning
**When** I view the stocks widget
**Then** I see current prices and overnight changes for my tracked stocks

**Validation Steps**:
1. Open dashboard application
2. Verify stocks widget shows at least 3 tracked symbols
3. Confirm prices are current (within 15 minutes)
4. Check color coding (green=up, red=down)

### Scenario 2: Weather Planning
**Given** I want to check today's weather
**When** I look at the weather widget
**Then** I see current conditions and today's forecast

**Validation Steps**:
1. Weather widget displays current temperature
2. Weather icon matches conditions (sunny, cloudy, rainy)
3. Today's high/low temperatures visible
4. Location shows correct city name

### Scenario 3: Sports Score Checking
**Given** my favorite team played last night
**When** I check the sports widget
**Then** I see the final score and game status

**Validation Steps**:
1. Sports widget shows recent games
2. Team names and scores are clearly visible
3. Game status (Final, Live, Scheduled) is indicated
4. Time stamps show when games occurred

### Scenario 4: Widget Customization
**Given** I want to personalize my dashboard
**When** I drag widgets and resize them
**Then** the layout persists after restarting the app

**Validation Steps**:
1. Drag a widget to new position
2. Resize a widget by dragging corners
3. Close and restart application
4. Verify widgets are in new positions and sizes

### Scenario 5: Offline Functionality
**Given** my internet connection is unavailable
**When** I open the dashboard
**Then** I see cached data with offline indicators

**Validation Steps**:
1. Disconnect from internet
2. Open dashboard application
3. Verify widgets show last known data
4. Confirm offline indicators are visible
5. Reconnect internet and verify auto-refresh

## Settings Configuration

### Dashboard Settings
- **Grid Size**: Snap-to-grid for widget positioning
- **Dark Mode**: Toggle between light and dark themes
- **Show Grid**: Visual grid overlay for alignment

### System Integration
- **Start with Windows**: Auto-launch on system startup
- **Minimize to Tray**: Hide in system tray instead of taskbar
- **Notifications**: Show toast notifications for updates

### Widget Refresh Intervals
- **Stocks**: 1-60 minutes (default: 5 minutes)
- **Sports**: 1-60 minutes (default: 15 minutes)
- **Weather**: 1-60 minutes (default: 30 minutes)
- **Quotes**: 1-60 minutes (default: 60 minutes)

## Troubleshooting

### Common Issues

#### Dashboard Won't Start
1. Check Node.js version: `node --version` (requires 18+)
2. Reinstall dependencies: `npm install`
3. Clear cache: `npm run clean`

#### Widgets Not Loading Data
1. Check internet connection
2. Verify API keys in settings
3. Check API rate limits (wait 5-10 minutes)
4. Look for error messages in widget display

#### Drag & Drop Not Working
1. Ensure widgets are not in edit mode
2. Try clicking and holding for 500ms before dragging
3. Check for conflicting browser extensions
4. Restart application

#### Layout Not Saving
1. Check file permissions in app data directory
2. Verify database file is not corrupted
3. Reset to defaults and reconfigure

### Performance Issues

#### Slow Startup
- Disable unnecessary widgets
- Reduce refresh frequencies
- Check for Windows antivirus interference

#### High Memory Usage
- Close other Electron apps
- Reduce widget sizes
- Clear old cache data

### Getting Help

#### Debug Information
To get debug info for support:
```bash
# Enable debug mode
npm run electron:debug

# Check log files
# Windows: %APPDATA%/windows-dashboard/logs/
```

#### Log Files Location
- **Windows**: `%APPDATA%/windows-dashboard/logs/`
- **Logs Include**: API calls, errors, performance metrics

#### Community Support
- GitHub Issues: Report bugs and feature requests
- Discord: Real-time community help
- Documentation: Comprehensive guides and API reference

## Advanced Usage

### Custom API Keys
For higher rate limits and premium features:
1. Alpha Vantage: Sign up at alphavantage.co
2. OpenWeatherMap: Register at openweathermap.org
3. Add keys in Settings → API Configuration

### Widget Development
The dashboard supports custom widgets:
1. Create widget component in `src/widgets/`
2. Register widget type in `src/types/WidgetTypes.ts`
3. Add configuration schema
4. Implement data fetching service

### Backup & Restore
Export your configuration:
```bash
# Backup settings and layouts
npm run backup

# Restore from backup
npm run restore backup-file.json
```

## Performance Expectations

### Target Metrics
- **Startup Time**: < 2 seconds on modern hardware
- **Memory Usage**: < 200MB baseline
- **API Response**: < 500ms for data display
- **Animation**: Smooth 60 FPS for all transitions

### Monitoring
Use built-in performance monitor:
1. Settings → Advanced → Performance Monitor
2. View real-time metrics
3. Identify bottlenecks
4. Optimize widget configurations