# LIFE SYSTEMS

An Android-first, offline-first personal systems-thinking and life-experiment platform.

## Current development build
The first functional application shell is on `develop/life-systems-v0.1`. It includes the dashboard, 20-lesson academy, recurring-situation assessment, map builder, experiment workflow, measurements, local backup/restore, theme settings, and service-worker caching.

## Run locally
Serve this folder over HTTP (for example with any static file server), then open the address in Chrome. Service workers and PWA installation require a secure context (HTTPS or localhost). Opening `index.html` directly with a `file://` URL will not enable offline installation.

## Data and privacy
- Records are stored in IndexedDB, with a localStorage fallback.
- No account, analytics, remote AI, or server-side personal-data transmission is used.
- Export a JSON backup before clearing browser data or changing devices.
- Restoring a backup replaces the current local data after confirmation.

## Core modules
- Overview dashboard
- Academy: 20 systems-thinking tools
- Life assessment
- Systems mapping studio
- Experiments and action logs
- Measurements and review history
- Settings, JSON backup/restore, CSV export

## Development
- Production/release branch: `main`
- Working branch: `develop/life-systems-v0.1`
- Verify syntax with `node --check app.js`.
- Check offline behavior and IndexedDB persistence in Chrome DevTools or a mobile browser.
