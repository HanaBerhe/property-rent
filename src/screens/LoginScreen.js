import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { useDispatch } from 'react-redux';
import { setUser } from '../store/slices/userSlice';
import { registerUser, loginUser } from '../api/supabase/auth.service';
import colors from '../themes/colors';
import { USER_ROLES } from '../constants/roles';

const LoginScreen = ({ navigation }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true); // Toggle between login and register
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();

  const handleAuth = async () => {
    setIsLoading(true);
    
    if (isLogin) {
      // Login validation
      if (!email || !password) {
        Alert.alert('Error', 'Please fill in all fields');
        setIsLoading(false);
        return;
      }
      
      try {
        console.log('Attempting login with:', email);
        const result = await loginUser(email, password);
        console.log('Login result:', result);
        
        if (result.success) {
          // Ensure consistent user data structure
          const userData = {
            id: result.profile.id,
            ...result.profile,
            name: result.profile.full_name,
            fullName: result.profile.full_name,
            memberSince: result.profile.created_at,
            avatar: result.profile.full_name?.charAt(0) || 'U',
          };
          
          console.log('Setting user data:', userData);
          dispatch(setUser(userData));
          
          console.log('Navigating to MainApp...');
          
          // Handle navigation differently for web vs native
          if (Platform.OS === 'web') {
            // For web, use window navigation
            Alert.alert('Success', 'Welcome back!', [
              {
                text: 'OK',
                onPress: () => {
                  // Reload to trigger navigation
                  window.location.href = '/';
                }
              }
            ]);
          } else {
            // For native, use React Navigation
            navigation.replace('MainApp');
            Alert.alert('Success', 'Welcome back!');
          }
        } else {
          console.error('Login failed:', result.error);
          Alert.alert('Login Failed', result.error || 'Invalid credentials');
        }
      } catch (error) {
        console.error('Login error:', error);
        Alert.alert('Error', 'An unexpected error occurred. Please try again.');
      }
    } else {
      // Registration validation
      if (!fullName || !email || !password || !confirmPassword) {
        Alert.alert('Error', 'Please fill in all fields');
        setIsLoading(false);
        return;
      }
      
      if (password !== confirmPassword) {
        Alert.alert('Error', 'Passwords do not match');
        setIsLoading(false);
        return;
      }
      
      try {
        console.log('Attempting registration with:', email);
        const result = await registerUser({
          email,
          password,
          phone: '+251900000000', // Default phone
          fullName,
          role: 'customer',
        });
        console.log('Registration result:', result);
        
        if (result.success) {
          // Ensure consistent user data structure
          const userData = {
            id: result.profile.id,
            ...result.profile,
            name: result.profile.full_name,
            fullName: result.profile.full_name,
            memberSince: result.profile.created_at,
            avatar: result.profile.full_name?.charAt(0) || 'U',
          };
          
          console.log('Setting user data:', userData);
          dispatch(setUser(userData));
          
          console.log('Navigating to MainApp...');
          
          // Handle navigation differently for web vs native
          if (Platform.OS === 'web') {
            // For web, use window navigation
            Alert.alert('Success', 'Account created successfully!', [
              {
                text: 'OK',
                onPress: () => {
                  // Reload to trigger navigation
                  window.location.href = '/';
                }
              }
            ]);
          } else {
            // For native, use React Navigation
            navigation.replace('MainApp');
            Alert.alert('Success', 'Account created successfully!');
          }
        } else {
          console.error('Registration failed:', result.error);
          Alert.alert('Registration Failed', result.error || 'Could not create account');
        }
      } catch (error) {
        console.error('Registration error:', error);
        Alert.alert('Error', 'An unexpected error occurred. Please try again.');
      }
    }
    
    setIsLoading(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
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
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              secureTextEntry
            />
          </View>

          {!isLogin && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Confirm Password</Text>
              <TextInput
                style={styles.input}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirm your password"
                secureTextEntry
              />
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
    flexGrow: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
    paddingTop: 40,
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