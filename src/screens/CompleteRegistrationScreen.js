import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useDispatch } from 'react-redux';
import { setUser } from '../store/slices/userSlice';
import { OTPService } from '../api';
import { handleError, showSuccess } from '../utils/errorHandler';
import { validatePasswordStrength } from '../utils/passwordValidator';
import colors from '../themes/colors';

const CompleteRegistrationScreen = ({ route, navigation }) => {
  const { sessionId, contact } = route.params;
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [sessionData, setSessionData] = useState(null);
  
  const fadeAnimation = new Animated.Value(0);
  const dispatch = useDispatch();

  useEffect(() => {
    loadSessionData();
    
    Animated.timing(fadeAnimation, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  const loadSessionData = async () => {
    try {
      const result = await OTPService.getRegistrationSession(sessionId);
      if (result.success) {
        setSessionData(result.session);
      } else {
        handleError('Session expired. Please start registration again.');
        navigation.navigate('Register');
      }
    } catch (error) {
      handleError(error, 'Failed to load session');
      navigation.navigate('Register');
    }
  };

  const validateForm = () => {
    const newErrors = {};

    const passwordStrength = validatePasswordStrength(password);
    if (!passwordStrength.isValid) {
      newErrors.password = 'Password must be at least 8 characters with uppercase, lowercase, and number';
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleComplete = async () => {
    if (!validateForm()) return;

    setIsLoading(true);

    try {
      const result = await OTPService.completeRegistration(sessionId, password);

      if (result.success) {
        const userData = {
          id: result.profile.id,
          ...result.profile,
          name: result.profile.full_name,
          fullName: result.profile.full_name,
        };
        
        dispatch(setUser(userData));
        showSuccess('Welcome to Ethioz Rent!');
        
        // Navigate to main app
        navigation.reset({
          index: 0,
          routes: [{ name: 'MainApp' }],
        });
      } else {
        handleError(result.error || 'Registration failed');
      }
    } catch (error) {
      handleError(error, 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  if (!sessionData) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  const passwordStrength = validatePasswordStrength(password);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.black, colors.darkGray, colors.black]}
        style={styles.gradient}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <MaterialCommunityIcons name="arrow-left" size={28} color={colors.white} />
            </TouchableOpacity>

            <Animated.View style={[styles.content, { opacity: fadeAnimation }]}>
              <View style={styles.header}>
                <MaterialCommunityIcons name="account-check" size={60} color={colors.primary} />
                <Text style={styles.title}>Almost There!</Text>
                <Text style={styles.subtitle}>
                  Create a secure password for your account
                </Text>
              </View>

              <View style={styles.infoCard}>
                <View style={styles.infoRow}>
                  <MaterialCommunityIcons name="account" size={20} color={colors.primary} />
                  <Text style={styles.infoText}>{sessionData.full_name}</Text>
                </View>
                <View style={styles.infoRow}>
                  <MaterialCommunityIcons 
                    name={contact.includes('@') ? 'email' : 'phone'} 
                    size={20} 
                    color={colors.primary} 
                  />
                  <Text style={styles.infoText}>{contact}</Text>
                </View>
                <View style={styles.infoRow}>
                  <MaterialCommunityIcons name="shield-check" size={20} color={colors.success} />
                  <Text style={[styles.infoText, { color: colors.success }]}>Verified</Text>
                </View>
              </View>

              <View style={styles.form}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Password *</Text>
                  <View style={[styles.inputWrapper, errors.password && styles.inputError]}>
                    <MaterialCommunityIcons name="lock" size={20} color={colors.gray} />
                    <TextInput
                      style={styles.input}
                      value={password}
                      onChangeText={(text) => {
                        setPassword(text);
                        setErrors({ ...errors, password: '' });
                      }}
                      placeholder="Create a strong password"
                      placeholderTextColor="rgba(255,255,255,0.4)"
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                    />
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                      <MaterialCommunityIcons
                        name={showPassword ? 'eye-off' : 'eye'}
                        size={20}
                        color={colors.gray}
                      />
                    </TouchableOpacity>
                  </View>
                  {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
                  
                  {password.length > 0 && (
                    <View style={styles.strengthContainer}>
                      <View style={styles.strengthBar}>
                        <View
                          style={[
                            styles.strengthFill,
                            {
                              width: `${passwordStrength.percentage}%`,
                              backgroundColor: passwordStrength.color,
                            },
                          ]}
                        />
                      </View>
                      <Text style={[styles.strengthText, { color: passwordStrength.color }]}>
                        {passwordStrength.label}
                      </Text>
                    </View>
                  )}
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Confirm Password *</Text>
                  <View style={[styles.inputWrapper, errors.confirmPassword && styles.inputError]}>
                    <MaterialCommunityIcons name="lock-check" size={20} color={colors.gray} />
                    <TextInput
                      style={styles.input}
                      value={confirmPassword}
                      onChangeText={(text) => {
                        setConfirmPassword(text);
                        setErrors({ ...errors, confirmPassword: '' });
                      }}
                      placeholder="Re-enter your password"
                      placeholderTextColor="rgba(255,255,255,0.4)"
                      secureTextEntry={!showConfirmPassword}
                      autoCapitalize="none"
                    />
                    <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                      <MaterialCommunityIcons
                        name={showConfirmPassword ? 'eye-off' : 'eye'}
                        size={20}
                        color={colors.gray}
                      />
                    </TouchableOpacity>
                  </View>
                  {errors.confirmPassword && (
                    <Text style={styles.errorText}>{errors.confirmPassword}</Text>
                  )}
                </View>

                <View style={styles.requirementsCard}>
                  <Text style={styles.requirementsTitle}>Password Requirements:</Text>
                  <View style={styles.requirement}>
                    <MaterialCommunityIcons
                      name={password.length >= 8 ? 'check-circle' : 'circle-outline'}
                      size={16}
                      color={password.length >= 8 ? colors.success : colors.gray}
                    />
                    <Text style={styles.requirementText}>At least 8 characters</Text>
                  </View>
                  <View style={styles.requirement}>
                    <MaterialCommunityIcons
                      name={/[A-Z]/.test(password) ? 'check-circle' : 'circle-outline'}
                      size={16}
                      color={/[A-Z]/.test(password) ? colors.success : colors.gray}
                    />
                    <Text style={styles.requirementText}>One uppercase letter</Text>
                  </View>
                  <View style={styles.requirement}>
                    <MaterialCommunityIcons
                      name={/[a-z]/.test(password) ? 'check-circle' : 'circle-outline'}
                      size={16}
                      color={/[a-z]/.test(password) ? colors.success : colors.gray}
                    />
                    <Text style={styles.requirementText}>One lowercase letter</Text>
                  </View>
                  <View style={styles.requirement}>
                    <MaterialCommunityIcons
                      name={/[0-9]/.test(password) ? 'check-circle' : 'circle-outline'}
                      size={16}
                      color={/[0-9]/.test(password) ? colors.success : colors.gray}
                    />
                    <Text style={styles.requirementText}>One number</Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={[styles.completeButton, isLoading && styles.completeButtonDisabled]}
                  onPress={handleComplete}
                  disabled={isLoading || !password || !confirmPassword}
                >
                  {isLoading ? (
                    <ActivityIndicator color={colors.black} />
                  ) : (
                    <>
                      <Text style={styles.completeButtonText}>Complete Registration</Text>
                      <MaterialCommunityIcons name="check-circle" size={20} color={colors.black} />
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.black,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  gradient: {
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
    marginTop: Platform.OS === 'ios' ? 50 : 40,
    marginBottom: 20,
  },
  content: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.white,
    marginTop: 16,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.gray,
    textAlign: 'center',
  },
  infoCard: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  infoText: {
    color: colors.white,
    fontSize: 16,
  },
  form: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16,
    padding: 20,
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
  strengthContainer: {
    marginTop: 8,
  },
  strengthBar: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 4,
  },
  strengthFill: {
    height: '100%',
    borderRadius: 2,
  },
  strengthText: {
    fontSize: 12,
    fontWeight: '600',
  },
  requirementsCard: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  requirementsTitle: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  requirement: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  requirementText: {
    color: colors.gray,
    fontSize: 13,
  },
  completeButton: {
    backgroundColor: colors.primary,
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  completeButtonDisabled: {
    opacity: 0.5,
  },
  completeButtonText: {
    color: colors.black,
    fontSize: 18,
    fontWeight: 'bold',
  },
  loadingText: {
    color: colors.white,
    marginTop: 16,
    fontSize: 16,
  },
});

export default CompleteRegistrationScreen;
