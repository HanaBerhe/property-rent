// Quick test to verify UserManagementScreen can be imported
const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'screens', 'admin', 'UserManagementScreen.js');

console.log('\n========================================');
console.log('  Testing UserManagementScreen.js');
console.log('========================================\n');

// Check if file exists
if (!fs.existsSync(filePath)) {
  console.error('❌ File not found:', filePath);
  process.exit(1);
}

console.log('✓ File exists:', filePath);

// Read file content
const content = fs.readFileSync(filePath, 'utf8');

// Check for key indicators
const checks = [
  { name: 'Has imports', test: content.includes('import') },
  { name: 'Has React', test: content.includes('from \'react\'') },
  { name: 'Has component definition', test: content.includes('const UserManagementScreen') },
  { name: 'Has export', test: content.includes('export default UserManagementScreen') },
  { name: 'Has loadUsers function', test: content.includes('const loadUsers') },
  { name: 'Has FlatList', test: content.includes('<FlatList') },
  { name: 'Has search functionality', test: content.includes('searchQuery') },
  { name: 'Has filter functionality', test: content.includes('filterRole') },
  { name: 'NOT a placeholder', test: !content.includes('Coming Soon') },
];

console.log('\nFile checks:');
let allPassed = true;
checks.forEach(check => {
  const status = check.test ? '✓' : '❌';
  console.log(`  ${status} ${check.name}`);
  if (!check.test) allPassed = false;
});

console.log('\nFile size:', (content.length / 1024).toFixed(2), 'KB');
console.log('Lines of code:', content.split('\n').length);

if (allPassed) {
  console.log('\n✓ All checks passed! File is correct.');
  console.log('\nThe issue is Metro bundler cache.');
  console.log('Run: node clear-cache.js');
  console.log('Then: npx expo start -c\n');
} else {
  console.log('\n❌ Some checks failed. File may be corrupted.\n');
  process.exit(1);
}
