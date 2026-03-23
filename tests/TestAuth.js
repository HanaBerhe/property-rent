const { registerUser, loginUser, getCurrentUser } = require('./src/services/authService');

async function testAuth() {
  console.log('Testing Authentication Service');
  
  // Test registration
  console.log('\n--- Testing Registration ---');
  const registerResult = await registerUser({
    email: 'test@example.com',
    password: 'password123',
    fullName: 'Test User'
  });
  
  console.log('Registration Result:', registerResult);
  
  // Test login
  console.log('\n--- Testing Login ---');
  const loginResult = await loginUser('test@example.com', 'password123');
  console.log('Login Result:', loginResult);
  
  // Test invalid login
  console.log('\n--- Testing Invalid Login ---');
  const invalidLoginResult = await loginUser('test@example.com', 'wrongpassword');
  console.log('Invalid Login Result:', invalidLoginResult);
  
  // Test duplicate registration
  console.log('\n--- Testing Duplicate Registration ---');
  const duplicateRegisterResult = await registerUser({
    email: 'test@example.com',
    password: 'anotherpassword',
    fullName: 'Another User'
  });
  console.log('Duplicate Registration Result:', duplicateRegisterResult);
}

testAuth().catch(console.error);