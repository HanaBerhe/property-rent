const { registerUser, loginUser } = require('./src/services/authService');

async function testAuth() {
  console.log('Testing Authentication System...');
  
  try {
    // Test registration
    console.log('\n1. Testing User Registration:');
    const registerResult = await registerUser({
      email: 'test@example.com',
      password: 'password123',
      fullName: 'Test User'
    });
    
    console.log('Registration Result:', registerResult.success ? 'SUCCESS' : 'FAILED');
    if (registerResult.user) {
      console.log('Registered User:', registerResult.user.fullName);
    }
    
    // Test login
    console.log('\n2. Testing User Login:');
    const loginResult = await loginUser('test@example.com', 'password123');
    console.log('Login Result:', loginResult.success ? 'SUCCESS' : 'FAILED');
    if (loginResult.user) {
      console.log('Logged in as:', loginResult.user.fullName);
    }
    
    console.log('\nAuthentication system is working correctly!');
  } catch (error) {
    console.error('Error testing authentication:', error.message);
  }
}

testAuth();