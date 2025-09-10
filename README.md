# NTFY Browser Extension

![NTFY Logo](icons/icon2.svg)

A browser extension that brings NTFY notifications to your desktop. Subscribe to NTFY topics and receive instant desktop notifications when messages are published.

## Features

- 🔔 **Real-time Notifications**: Receive instant desktop notifications for subscribed topics
- 🌐 **Custom Server Support**: Use your own NTFY server or the default ntfy.sh
- 📱 **Simple Interface**: Clean, dark-themed popup interface for easy topic management
- 🔄 **Auto Reconnection**: Automatically reconnects to topics if connection is lost
- ⚙️ **Settings Management**: Configure server URL and manage subscriptions
- 📋 **Topic Management**: Add/remove topics with persistent storage

## Installation

### From Source

1. Clone or download this repository
2. Open your browser's extension settings:
   - **Chrome/Edge**: Go to `chrome://extensions/` and enable "Developer mode"
   - **Firefox**: Go to `about:addons` and click the gear icon → "Debug Add-ons"
3. Click "Load unpacked" and select this directory
4. The extension should now be installed and ready to use

### From Web Store (Coming Soon)

The extension will be available on browser extension stores once published.

## Usage

1. Click the extension icon in your browser toolbar
2. Enter a topic name and click "Add" to subscribe
3. You'll receive desktop notifications when messages are published to that topic
4. Use the settings gear to configure a custom NTFY server URL

### Publishing Messages

To publish messages to your subscribed topics, you can use:

- **Web Interface**: Visit https://ntfy.sh and publish messages
- **Command Line**: `curl -d "Your message" https://ntfy.sh/YOUR_TOPIC`
- **API**: POST to `https://ntfy.sh/YOUR_TOPIC` with your message in the body
- **Mobile Apps**: Use the official NTFY mobile apps

## Configuration

### Server Settings

By default, the extension connects to `https://ntfy.sh`. To use your own NTFY server:

1. Click the settings gear in the extension popup
2. Enter your server URL (must be HTTPS, except for localhost)
3. Click "Save"
4. The extension will reconnect all topics to the new server

### Supported Server URLs

- `https://ntfy.sh` (default)
- `https://your-ntfy-server.com`
- `http://localhost:2586` (for local development)
- `http://127.0.0.1:2586` (for local development)

## Development

### Project Structure

```
├── manifest.json          # Extension manifest
├── background.js          # Background service worker
├── popup.html            # Extension popup interface
├── popup.js              # Popup functionality
├── icons/                # Extension icons
│   ├── icon.png         # PNG icon (48x48)
│   └── icon2.svg        # SVG icon (scalable)
└── README.md            # This file
```

### Building

No build process is required. The extension runs directly from the source files.

### Testing

1. Load the extension as described in the Installation section
2. Test subscribing to topics and publishing messages
3. Verify notifications appear correctly
4. Test server URL changes

## About NTFY

NTFY is a simple pub-sub notification service that allows you to send notifications to your phone or desktop via scripts, the web, or mobile apps.

- **Website**: https://ntfy.sh
- **Documentation**: https://docs.ntfy.sh
- **GitHub**: https://github.com/binwiederhier/ntfy

## Contributing

Contributions are welcome! Please feel free to submit issues and pull requests.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Privacy

This extension:
- Only connects to the configured NTFY server
- Stores topic subscriptions and server URL locally in browser storage
- Does not collect or transmit any personal data
- Requires notification permissions to show desktop alerts

## Changelog

### Version 2.0
- Complete UI redesign with dark theme
- Improved settings management
- Better error handling and user feedback
- Auto-reconnection for dropped connections
- Support for custom server URLs

---

Made with ❤️ for the NTFY community
