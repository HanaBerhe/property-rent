import React, { useState, useEffect } from 'react';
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
  ImageBackground,
  Dimensions,
  Animated
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useDispatch } from 'react-redux';
import { setUser } from '../store/slices/userSlice';
import { AuthService } from '../api';
import { handleError, showSuccess } from '../utils/errorHandler';
import colors from '../themes/colors';

const { width, height } = Dimensions.get('window');

const LoginScreen = ({ navigation }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  
  const [errors, setErrors] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  
  const dispatch = useDispatch();

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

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
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      <ImageBackground 
        source={require('../assets/bull.jpg')} 
        style={styles.backgroundImage}
        resizeMode="cover"
        blurRadius={Platform.OS === 'ios' ? 8 : 4}
      >
        <LinearGradient
          colors={['rgba(0,0,0,0.6)', 'rgba(0,0,0,0.8)', colors.black]}
          locations={[0, 0.4, 0.9]}
          style={styles.gradient}
        >
          <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView 
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              style={{ flex: 1 }}
            >
              <ScrollView 
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                {/* Back Button */}
                <TouchableOpacity 
                  style={styles.backButton}
                  onPress={() => navigation.navigate('Hero')}
                >
                  <MaterialCommunityIcons name="arrow-left" size={28} color={colors.white} />
                </TouchableOpacity>

                {/* Header Content */}
                <View style={styles.headerContainer}>
                   <View style={styles.logoAndTitle}>
                      <MaterialCommunityIcons name="excavator" size={40} color={colors.primary} />
                      <Text style={styles.brandName}>Ethioz Rent</Text>
                   </View>
                   
                   <Text style={styles.pageTitle}>
                     {isLogin ? 'Welcome Back.' : 'Get Started.'}
                   </Text>
                   <Text style={styles.pageSubtitle}>
                     {isLogin ? 'Enter your details to sign in.' : 'Create an account to begin renting.'}
                   </Text>
                </View>

                {/* Form Container */}
                <Animated.View style={[styles.formContainer, { opacity: fadeAnim }]}>
                  
                  {!isLogin && (
                    <View style={styles.inputGroup}>
                      <Text style={styles.label}>Full Name</Text>
                      <View style={[styles.inputWrapper, errors.fullName && styles.inputError]}>
                        <MaterialCommunityIcons name="account" size={20} color={colors.gray} />
                        <TextInput
                          style={styles.input}
                          value={fullName}
                          onChangeText={handleFullNameChange}
                          placeholder="Your Name"
                          placeholderTextColor="rgba(255,255,255,0.4)"
                          autoCapitalize="words"
                          editable={!isLoading}
                        />
                      </View>
                      {errors.fullName ? <Text style={styles.errorText}>{errors.fullName}</Text> : null}
                    </View>
                  )}

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Email</Text>
                    <View style={[styles.inputWrapper, errors.email && styles.inputError]}>
                      <MaterialCommunityIcons name="email" size={20} color={colors.gray} />
                      <TextInput
                        style={styles.input}
                        value={email}
                        onChangeText={handleEmailChange}
                        placeholder="you@email.com"
                        placeholderTextColor="rgba(255,255,255,0.4)"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        editable={!isLoading}
                      />
                    </View>
                    {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Password</Text>
                    <View style={[styles.inputWrapper, errors.password && styles.inputError]}>
                      <MaterialCommunityIcons name="lock" size={20} color={colors.gray} />
                      <TextInput
                        style={styles.input}
                        value={password}
                        onChangeText={handlePasswordChange}
                        placeholder="••••••••"
                        placeholderTextColor="rgba(255,255,255,0.4)"
                        secureTextEntry={!showPassword}
                        editable={!isLoading}
                      />
                      <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                        <MaterialCommunityIcons 
                          name={showPassword ? "eye-off" : "eye"} 
                          size={20} 
                          color={colors.gray} 
                        />
                      </TouchableOpacity>
                    </View>
                    {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}
                  </View>

                  {!isLogin && (
                    <View style={styles.inputGroup}>
                      <Text style={styles.label}>Confirm Password</Text>
                      <View style={[styles.inputWrapper, errors.confirmPassword && styles.inputError]}>
                        <MaterialCommunityIcons name="lock-check" size={20} color={colors.gray} />
                        <TextInput
                          style={styles.input}
                          value={confirmPassword}
                          onChangeText={handleConfirmPasswordChange}
                          placeholder="••••••••"
                          placeholderTextColor="rgba(255,255,255,0.4)"
                          secureTextEntry
                          editable={!isLoading}
                        />
                      </View>
                      {errors.confirmPassword ? <Text style={styles.errorText}>{errors.confirmPassword}</Text> : null}
                    </View>
                  )}

                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={handleAuth}
                    disabled={isLoading}
                    activeOpacity={0.8}
                  >
                    {isLoading ? (
                      <ActivityIndicator color={colors.black} />
                    ) : (
                      <Text style={styles.actionButtonText}>
                        {isLogin ? 'Sign In' : 'Create Account'}
                      </Text>
                    )}
                    <MaterialCommunityIcons name="arrow-right" size={20} color={colors.black} style={{marginLeft: 8}} />
                  </TouchableOpacity>

                  <View style={styles.footer}>
                     <Text style={styles.footerText}>
                       {isLogin ? "Don't have an account?" : "Already have an account?"}
                     </Text>
                     <TouchableOpacity onPress={() => { setIsLogin(!isLogin); setErrors({}); }}>
                        <Text style={styles.footerLink}>
                          {isLogin ? 'Sign Up' : 'Log In'}
                        </Text>
                     </TouchableOpacity>
                  </View>

                  <TouchableOpacity onPress={() => navigation.navigate('MainApp')}>
                    <Text style={styles.guestLink}>Continue as Guest</Text>
                  </TouchableOpacity>

                </Animated.View>

              </ScrollView>
            </KeyboardAvoidingView>
          </SafeAreaView>
        </LinearGradient>
      </ImageBackground>
    </View>
  );
};

// Simplified SafeAreaView
const SafeAreaView = ({ style, children }) => (
  <View style={[style, { paddingTop: Platform.OS === 'android' ? 40 : 0 }]}>
    {children}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.black,
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  gradient: {
    flex: 1,
    width: '100%',
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    marginBottom: 20,
    marginTop: Platform.OS === 'ios' ? 10 : 20,
  },
  headerContainer: {
    marginBottom: 40,
  },
  logoAndTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  brandName: {
    fontSize: 24,
    color: colors.white,
    fontWeight: 'bold',
    marginLeft: 12,
    letterSpacing: 1,
  },
  pageTitle: {
    fontSize: 36,
    fontWeight: '800',
    color: colors.white,
    marginBottom: 8,
  },
  pageSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '400',
  },
  formContainer: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 8,
    fontSize: 14,
    fontWeight: '600',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 12,
    height: 56,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  inputError: {
    borderColor: colors.danger,
    borderWidth: 1,
  },
  input: {
    flex: 1,
    color: colors.white,
    marginLeft: 12,
    fontSize: 16,
    height: '100%',
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 12,
    marginTop: 6,
  },
  actionButton: {
    backgroundColor: colors.primary,
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  actionButtonText: {
    color: colors.black,
    fontSize: 18,
    fontWeight: 'Bold',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 16,
  },
  footerText: {
    color: 'rgba(255,255,255,0.6)',
    marginRight: 6,
  },
  footerLink: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  guestLink: {
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
    textDecorationLine: 'underline',
    fontSize: 14,
  },
});

export default LoginScreen;
