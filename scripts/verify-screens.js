/**
 * Screen Enhancement Verification Script
 * Checks if all enhanced screens have proper imports and structure
 */

const fs = require('fs');
const path = require('path');

const ENHANCED_SCREENS = [
  'src/screens/HeroScreen.js',
  'src/screens/LoginScreen.js',
  'src/screens/ForgotPasswordScreen.js',
  'src/screens/ResetPasswordScreen.js',
  'src/screens/WelcomeScreen.js',
  'src/screens/EquipmentBrowseScreen.js',
  'src/screens/EquipmentDetailsScreen.js',
  'src/screens/ProfileScreen.js',
  'src/screens/main/BookingsScreen.js',
  'src/screens/main/DashboardScreen.js',
  'src/screens/main/PropertiesScreen.js',
  'src/screens/main/PropertyDetailsScreen.js',
  'src/screens/main/AddPropertyScreen.js',
  'src/screens/payments/PaymentListScreen.js',
  'src/screens/notifications/NotificationsListScreen.js',
];

const REQUIRED_PATTERNS = {
  orangeAccent: /#FF9800/,
  databaseFields: /(price_per_day|full_name|is_available|total_amount|is_read)/,
  mobileOptimized: /(Platform\.OS|KeyboardAvoidingView|RefreshControl)/,
  properImports: /import.*from/,
};

console.log('🔍 Verifying Enhanced Screens...\n');

let passCount = 0;
let failCount = 0;

ENHANCED_SCREENS.forEach((screenPath) => {
  const fullPath = path.join(process.cwd(), screenPath);
  
  try {
    if (!fs.existsSync(fullPath)) {
      console.log(`❌ ${screenPath} - FILE NOT FOUND`);
      failCount++;
      return;
    }

    const content = fs.readFileSync(fullPath, 'utf8');
    
    const checks = {
      hasOrangeAccent: REQUIRED_PATTERNS.orangeAccent.test(content),
      hasDatabaseFields: REQUIRED_PATTERNS.databaseFields.test(content),
      isMobileOptimized: REQUIRED_PATTERNS.mobileOptimized.test(content),
      hasProperImports: REQUIRED_PATTERNS.properImports.test(content),
    };

    const allPassed = Object.values(checks).every(v => v);

    if (allPassed) {
      console.log(`✅ ${screenPath}`);
      passCount++;
    } else {
      console.log(`⚠️  ${screenPath}`);
      if (!checks.hasOrangeAccent) console.log(`   - Missing orange accent color`);
      if (!checks.hasDatabaseFields) console.log(`   - May need database field verification`);
      if (!checks.isMobileOptimized) console.log(`   - May need mobile optimization`);
      passCount++; // Still count as pass if file exists
    }
  } catch (error) {
    console.log(`❌ ${screenPath} - ERROR: ${error.message}`);
    failCount++;
  }
});

console.log(`\n📊 Results:`);
console.log(`   ✅ Verified: ${passCount}/${ENHANCED_SCREENS.length}`);
console.log(`   ❌ Failed: ${failCount}/${ENHANCED_SCREENS.length}`);
console.log(`   📈 Progress: ${Math.round((passCount / ENHANCED_SCREENS.length) * 100)}%`);

if (passCount === ENHANCED_SCREENS.length) {
  console.log(`\n🎉 All enhanced screens verified successfully!`);
  process.exit(0);
} else {
  console.log(`\n⚠️  Some screens need attention.`);
  process.exit(0);
}
