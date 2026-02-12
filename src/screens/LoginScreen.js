import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useDispatch } from 'react-redux';
import { setUser } from '../store/slices/userSlice';
import { AuthService } from '../api';
import { handleError, showSuccess } from '../utils/errorHandler';

const LoginScreen = ({ navigation }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  
  const [errors, setErrors] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  
  const dispatch = useDispatch();

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) return 'Email is required';
    if (!emailRegex.test(email)) return 'Invalid email';
    return '';
  };

  const validatePassword = (password) => {
    if (!password) return 'Password is required';
    if (password.length < 6) return 'Min 6 characters';
    return '';
  };

  const validateFullName = (name) => {
    if (!name) return 'Name is required';
    if (name.length < 2) return 'Name too short';
    return '';
  };

  const validateConfirmPassword = (password, confirmPassword) => {
    if (!confirmPassword) return 'Confirm password';
    if (password !== confirmPassword) return 'Passwords do not match';
    return '';
  };

  const handleFullNameChange = (text) => {
    setFullName(text);
    if (errors.fullName) setErrors({ ...errors, fullName: '' });
  };

  const handleEmailChange = (text) => {
    setEmail(text);
    if (errors.email) setErrors({ ...errors, email: '' });
  };

  const handlePasswordChange = (text) => {
    setPassword(text);
    if (errors.password) setErrors({ ...errors, password: '' });
  };

  const handleConfirmPasswordChange = (text) => {
    setConfirmPassword(text);
    if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: '' });
  };

  const handleAuth = async () => {
    const newErrors = {
      fullName: !isLogin ? validateFullName(fullName) : '',
      email: validateEmail(email),
      password: validatePassword(password),
      confirmPassword: !isLogin ? validateConfirmPassword(password, confirmPassword) : '',
    };

    setErrors(newErrors);
    const hasErrors = Object.values(newErrors).some(error => error !== '');
    if (hasErrors) return;

    setIsLoading(true);
    
    try {
      if (isLogin) {
        const result = await AuthService.loginUser(email, password);
        if (result.success) {
          const userData = {
            id: result.profile.id,
            ...result.profile,
            name: result.profile.full_name,
            fullName: result.profile.full_name,
          };
          dispatch(setUser(userData));
          showSuccess('Welcome back!');
          navigation.replace('MainApp');
        } else {
          setErrors({ ...errors, email: result.error || 'Invalid credentials' });
          handleError(result.error || 'Invalid credentials');
        }
      } else {
        const result = await AuthService.registerUser({
          email,
          password,
          phone: '+251900000000',
          fullName,
          role: 'customer',
        });
        if (result.success) {
          const userData = {
            id: result.profile.id,
            ...result.profile,
            name: result.profile.full_name,
            fullName: result.profile.full_name,
          };
          dispatch(setUser(userData));
          showSuccess('Account created!');
          navigation.replace('MainApp');
        } else {
          setErrors({ ...errors, email: result.error || 'Could not create account' });
          handleError(result.error || 'Could not create account');
        }
      }
    } catch (error) {
      setErrors({ ...errors, email: error.message || 'An error occurred' });
      handleError(error, error.message || 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.backIcon}>←</Text>
            </TouchableOpacity>
            <Text style={styles.title}>
              {isLogin ? 'Welcome Back' : 'Create Account'}
            </Text>
            <Text style={styles.subtitle}>
              {isLogin ? 'Sign in to continue' : 'Join Ethioz Rent today'}
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {!isLogin && (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Full Name</Text>
                <TextInput
                  style={[styles.input, errors.fullName && styles.inputError]}
                  value={fullName}
                  onChangeText={handleFullNameChange}
                  placeholder="John Doe"
                  placeholderTextColor="#999"
                  autoCapitalize="words"
                  editable={!isLoading}
                />
                {errors.fullName ? <Text style={styles.errorText}>{errors.fullName}</Text> : null}
              </View>
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={[styles.input, errors.email && styles.inputError]}
                value={email}
                onChangeText={handleEmailChange}
                placeholder="you@example.com"
                placeholderTextColor="#999"
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!isLoading}
              />
              {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>
              <TextInput
                style={[styles.input, errors.password && styles.inputError]}
                value={password}
                onChangeText={handlePasswordChange}
                placeholder="••••••••"
                placeholderTextColor="#999"
                secureTextEntry
                editable={!isLoading}
              />
              {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}
            </View>

            {!isLogin && (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Confirm Password</Text>
                <TextInput
                  style={[styles.input, errors.confirmPassword && styles.inputError]}
                  value={confirmPassword}
                  onChangeText={handleConfirmPasswordChange}
                  placeholder="••••••••"
                  placeholderTextColor="#999"
                  secureTextEntry
                  editable={!isLoading}
                />
                {errors.confirmPassword ? <Text style={styles.errorText}>{errors.confirmPassword}</Text> : null}
              </View>
            )}

            {/* Primary CTA */}
            <TouchableOpacity
              style={[styles.primaryButton, isLoading && styles.buttonDisabled]}
              onPress={handleAuth}
              activeOpacity={0.85}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#0A0A0A" />
              ) : (
                <Text style={styles.primaryButtonText}>
                  {isLogin ? 'Sign In' : 'Create Account'}
                </Text>
              )}
            </TouchableOpacity>

            {/* Toggle Auth Mode */}
            <TouchableOpacity
              style={styles.toggleContainer}
              onPress={() => {
                setIsLogin(!isLogin);
                setFullName('');
                setEmail('');
                setPassword('');
                setConfirmPassword('');
                setErrors({ fullName: '', email: '', password: '', confirmPassword: '' });
              }}
              disabled={isLoading}
            >
              <Text style={styles.toggleText}>
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <Text style={styles.toggleLink}>
                  {isLogin ? 'Sign Up' : 'Sign In'}
                </Text>
              </Text>
            </TouchableOpacity>
          </View>

          {/* Guest Access */}
          <TouchableOpacity
            style={styles.guestButton}
            onPress={() => navigation.navigate('MainApp')}
            disabled={isLoading}
          >
            <Text style={styles.guestText}>Continue as Guest</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 30,
  },

  // Header
  header: {
    paddingTop: Platform.OS === 'android' ? 20 : 60,
    marginBottom: 32,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    marginBottom: 16,
  },
  backIcon: {
    fontSize: 28,
    color: '#0A0A0A',
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#0A0A0A',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    fontWeight: '400',
  },

  // Form
  form: {
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0A0A0A',
    marginBottom: 8,
  },
  input: {
    height: 52,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    backgroundColor: '#FAFAFA',
    color: '#0A0A0A',
  },
  inputError: {
    borderColor: '#FF3B30',
    backgroundColor: '#FFF5F5',
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 13,
    marginTop: 6,
    fontWeight: '500',
  },

  // Buttons
  primaryButton: {
    backgroundColor: '#FF9800',
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#FF9800',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    color: '#0A0A0A',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  toggleContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  toggleText: {
    fontSize: 15,
    color: '#666',
    fontWeight: '400',
  },
  toggleLink: {
    color: '#FF9800',
    fontWeight: '600',
  },
  guestButton: {
    backgroundColor: 'transparent',
    height: 52,
    borderRadius: 26,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  guestText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default LoginScreen;
