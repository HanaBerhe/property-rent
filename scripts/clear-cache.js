#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('\n========================================');
console.log('  Clearing Metro Bundler Cache');
console.log('========================================\n');

// Function to remove directory recursively
function removeDir(dirPath) {
  if (fs.existsSync(dirPath)) {
    fs.rmSync(dirPath, { recursive: true, force: true });
    console.log(`✓ Removed: ${dirPath}`);
    return true;
  }
  return false;
}

// Clear Metro cache
console.log('Step 1: Clearing Metro cache...');
const metroCachePath = path.join(__dirname, 'node_modules', '.cache');
if (removeDir(metroCachePath)) {
  console.log('  Metro cache cleared!\n');
} else {
  console.log('  No Metro cache found\n');
}

// Clear Expo cache
console.log('Step 2: Clearing Expo cache...');
const expoCachePath = path.join(__dirname, '.expo');
if (removeDir(expoCachePath)) {
  console.log('  Expo cache cleared!\n');
} else {
  console.log('  No Expo cache found\n');
}

// Clear temp metro files
console.log('Step 3: Clearing temp files...');
const tmpDir = process.env.TEMP || process.env.TMP || '/tmp';
try {
  const files = fs.readdirSync(tmpDir);
  let cleared = 0;
  files.forEach(file => {
    if (file.startsWith('metro-') || file.startsWith('haste-map-')) {
      try {
        const filePath = path.join(tmpDir, file);
        fs.rmSync(filePath, { recursive: true, force: true });
        cleared++;
      } catch (e) {
        // Ignore errors
      }
    }
  });
  if (cleared > 0) {
    console.log(`  Cleared ${cleared} temp files\n`);
  } else {
    console.log('  No temp files to clear\n');
  }
} catch (e) {
  console.log('  Could not access temp directory\n');
}

// Clear watchman (if available)
console.log('Step 4: Clearing watchman...');
try {
  execSync('watchman watch-del-all', { stdio: 'ignore' });
  console.log('  Watchman cleared!\n');
} catch (e) {
  console.log('  Watchman not available (optional)\n');
}

console.log('========================================');
console.log('  Cache Cleared Successfully!');
console.log('========================================\n');

console.log('Now restart your development server:\n');
console.log('  npx expo start -c');
console.log('  or');
console.log('  npm start -- --reset-cache\n');
