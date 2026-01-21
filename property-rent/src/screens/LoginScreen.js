import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { useDispatch } from 'react-redux';
import { setUser } from '../store/slices/userSlice';
import { registerUser, loginUser } from '../services/authService';
import colors from '../themes/colors';
import { USER_ROLES } from '../utils/roleUtils';

const LoginScreen = ({ navigation }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true); // Toggle between login and register
  const [isLoading, setIsLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false); // Add this state
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false); // Add this state
  const dispatch = useDispatch();

  const handleAuth = async () => {
    setIsLoading(true);
    console.log('handleAuth called, isLogin:', isLogin);
    
    if (isLogin) {
      // Login validation
      if (!email || !password) {
        Alert.alert('Error', 'Please fill in all fields');
        setIsLoading(false);
        return;
      }
      
      // Removed 6-digit numeric password validation
      // Any password is now acceptable
      
      try {
        console.log('Attempting login with email:', email, 'password:', password);
        const result = await loginUser(email, password);
        console.log('Login result:', result);
        if (result.success) {
          // Ensure consistent user data structure
          const userData = {
            ...result.user,
            name: result.user.fullName, // Add name alias for compatibility
          };
          dispatch(setUser(userData));
          navigation.navigate('MainApp');
        } else {
          // Handle specific error messages
          if (result.error.includes('Account does not exist')) {
            Alert.alert(
              'Account Not Found', 
              result.error,
              [
                {
                  text: 'Cancel',
                  style: 'cancel'
                },
                {
                  text: 'Sign Up',
                  onPress: () => setIsLogin(false)
                }
              ]
            );
          } else if (result.error.includes('Incorrect email or password')) {
            Alert.alert('Login Failed', result.error);
          } else {
            Alert.alert('Login Failed', result.error);
          }
        }
      } catch (error) {
        console.log('Login error:', error);
        Alert.alert('Error', 'An unexpected error occurred. Please try again.');
      } finally {
        // Always reset loading state
        setIsLoading(false);
      }
    } else {
      // Registration validation
      console.log('Registration form submitted');
      console.log('Registration attempt with:', { fullName, email, password, confirmPassword });
      
      if (!fullName || !email || !password || !confirmPassword) {
        console.log('Registration validation failed: missing fields');
        Alert.alert('Error', 'Please fill in all fields');
        setIsLoading(false);
        return;
      }
      
      // Removed 6-digit numeric password validation
      // Any password is now acceptable
      
      if (password !== confirmPassword) {
        console.log('Registration validation failed: passwords do not match');
        Alert.alert('Error', 'Passwords do not match');
        setIsLoading(false);
        return;
      }
      
      console.log('Registration validation passed, calling registerUser');
      try {
        // For simplicity, all new users are registered as Lessees
        const result = await registerUser({ email, password, fullName, role: USER_ROLES.LESSEE });
        console.log('Registration result:', result);
        if (result.success) {
          console.log('Registration successful');
          // Show success message and switch back to login form
          // Don't automatically log in - let user login manually
          Alert.alert(
            'Registration Successful', 
            'You have successfully signed up! Your account has been created. The form has been cleared for another registration.',
            [
              {
                text: 'OK',
                onPress: () => {
                  // Switch to login form
                  setIsLogin(true);
                  // Clear form fields
                  setFullName('');
                  setEmail('');
                  setPassword('');
                  setConfirmPassword('');
                }
              }
            ]
          );
        } else {
          console.log('Registration failed:', result.error);
          Alert.alert('Registration Failed', result.error);
        }
      } catch (error) {
        console.log('Registration error:', error);
        Alert.alert('Error', 'An unexpected error occurred. Please try again.');
      } finally {
        // Always reset loading state
        setIsLoading(false);
        // Clear form fields after registration attempt (success or failure)
        if (!isLogin) {
          setFullName('');
          setEmail('');
          setPassword('');
          setConfirmPassword('');
        }
      }
    }
  };

  return (
    <ScrollView 
      style={styles.container}
      keyboardShouldPersistTaps="handled"
      scrollEnabled={true}
      showsVerticalScrollIndicator={true}
      bounces={true}
      overScrollMode="always"
      automaticallyAdjustKeyboardInsets={true}
    >
      <View style={styles.content}>
        <Text style={styles.title}>{isLogin ? 'Welcome Back' : 'Create Account'}</Text>
        <Text style={styles.subtitle}>
          {isLogin ? 'Sign in to continue' : 'Sign up to get started'}
        </Text>

        <View style={styles.form}>
          {!isLogin && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Full Name</Text>
              <TextInput
                style={styles.input}
                value={fullName}
                onChangeText={setFullName}
                placeholder="Enter your full name"
                autoCapitalize="words"
              />
            </View>
          )}

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                value={password}
                onChangeText={setPassword}
                placeholder="Enter your password"
                secureTextEntry={!passwordVisible}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setPasswordVisible(!passwordVisible)}
              >
                <Text style={styles.eyeText}>{passwordVisible ? '👁️' : '🔒'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {!isLogin && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Confirm Password</Text>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Confirm your password"
                  secureTextEntry={!confirmPasswordVisible}
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setConfirmPasswordVisible(!confirmPasswordVisible)}
                >
                  <Text style={styles.eyeText}>{confirmPasswordVisible ? '👁️' : '🔒'}</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Submit Button - Made more prominent */}
          <TouchableOpacity
            style={[styles.button, styles.primaryButton]}
            onPress={handleAuth}
            activeOpacity={0.8}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>
              {isLoading ? 'PROCESSING...' : (isLogin ? 'SIGN IN' : 'CREATE ACCOUNT')}
            </Text>
          </TouchableOpacity>

          {/* Additional visual indicator */}
          <View style={styles.buttonIndicator}>
            <Text style={styles.buttonIndicatorText}>
              ↑ {isLogin ? 'Click to Sign In' : 'Click to Create Account'} ↑
            </Text>
          </View>

          <TouchableOpacity
            style={styles.toggleContainer}
            onPress={() => {
              setIsLogin(!isLogin);
              // Reset form when toggling
              setFullName('');
              setEmail('');
              setPassword('');
              setConfirmPassword('');
            }}
          >
            <Text style={styles.toggleText}>
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <Text style={styles.toggleLink}>
                {isLogin ? 'Sign Up' : 'Sign In'}
              </Text>
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.guestButton}
          onPress={() => {
            const guestData = {
              id: 0,
              name: 'Guest User',
              fullName: 'Guest User', // Add fullName for consistency
              email: 'guest@example.com',
              role: 'Guest',
              memberSince: 'Today',
              avatar: 'G',
            };
            dispatch(setUser(guestData));
            navigation.navigate('MainApp');
          }}
        >
          <Text style={styles.guestText}>Continue as Guest</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingVertical: 40,
  },
  content: {
    padding: 20,
    paddingTop: 40,
    paddingBottom: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 30,
  },
  form: {
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 20,
    elevation: 5,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    backgroundColor: '#fafafa',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    backgroundColor: '#fafafa',
  },
  passwordInput: {
    flex: 1,
    padding: 15,
    fontSize: 16,
  },
  eyeIcon: {
    padding: 10,
  },
  eyeText: {
    fontSize: 20,
  },
  button: {
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginVertical: 10,
  },
  primaryButton: {
    backgroundColor: colors.primary,
  },
  buttonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
  buttonIndicator: {
    alignItems: 'center',
    marginVertical: 10,
  },
  buttonIndicatorText: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  toggleContainer: {
    padding: 15,
    alignItems: 'center',
  },
  toggleText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  toggleLink: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  guestButton: {
    backgroundColor: colors.white,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    elevation: 3,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  guestText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default LoginScreen;