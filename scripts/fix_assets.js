const fs = require('fs');
const path = require('path');

// 1x1 Transparent PNG
const base64Png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
const buffer = Buffer.from(base64Png, 'base64');

const assetsDir = path.join(__dirname, '../src/assets');
// Ensure directory exists
if (!fs.existsSync(assetsDir)) {
    fs.mkdirSync(assetsDir, { recursive: true });
}

const filesToFix = ['icon.png', 'adaptive-icon.png', 'splash.png', 'favicon.png'];

filesToFix.forEach(file => {
    const filePath = path.join(assetsDir, file);
    try {
        // Force overwrite 0-byte or corrupted files
        fs.writeFileSync(filePath, buffer);
        console.log(`Updated ${file}`);
    } catch (err) {
        console.error(`Error updating ${file}:`, err);
    }
});
