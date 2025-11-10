# PWA Setup Guide

## Overview
This application is now a fully functional Progressive Web App (PWA) with offline capabilities, installable features, and optimized performance.

## Features Implemented

### 1. Web App Manifest (`manifest.json`)
- App name and short name
- Theme colors matching the design
- Icon definitions for all sizes (72x72 to 512x512)
- Standalone display mode
- Portrait orientation

### 2. Service Worker (`service-worker.js`)
- Offline caching strategy
- Cache-first approach for static assets
- Network fallback for dynamic content
- Automatic cache updates

### 3. Install Prompt
- Custom install banner
- User-friendly installation flow
- Dismissible prompt
- Shows on supported browsers

### 4. Icons
All required icon sizes are defined:
- 72x72, 96x96, 128x128, 144x144
- 152x152, 192x192, 384x384, 512x512

To generate icons, open `icons/generate-icons.html` in browser.

## Installation

### For Users
1. Open the app in Chrome/Edge/Safari
2. Look for install prompt at bottom of screen
3. Click "Install" button
4. App will be added to home screen

### Manual Install
- **Chrome/Edge**: Click ⋮ menu → "Install AirTravel"
- **Safari iOS**: Share → "Add to Home Screen"
- **Android**: Chrome menu → "Add to Home Screen"

## Offline Functionality

The app will work offline for:
- Viewing cached pages
- Accessing previous data
- Using all UI components

Note: Database operations require internet connection.

## Testing PWA

### Chrome DevTools
1. Open DevTools (F12)
2. Go to "Application" tab
3. Check "Manifest" section
4. Test "Service Workers"
5. Verify "Cache Storage"

### Lighthouse Audit
1. Open DevTools
2. Go to "Lighthouse" tab
3. Select "Progressive Web App"
4. Click "Generate report"

## Browser Support

✅ Chrome/Edge (Desktop & Mobile)
✅ Safari (iOS 11.3+)
✅ Firefox (Desktop & Mobile)
✅ Samsung Internet
✅ Opera

## Deployment Notes

When deploying to Vercel:
- All PWA files are automatically served
- Service worker works out of the box
- HTTPS is enabled by default (required for PWA)
- Manifest is served with correct MIME type

## Troubleshooting

### Install prompt not showing
- Clear browser cache
- Check if already installed
- Verify HTTPS connection
- Wait 30 seconds after page load

### Service worker not registering
- Check browser console for errors
- Verify service-worker.js is accessible
- Clear all site data and reload

### Icons not displaying
- Generate icons using the provided tool
- Place in `/icons/` directory
- Verify paths in manifest.json

## Future Enhancements

- Push notifications
- Background sync
- Periodic sync
- Share target API
- File handling API