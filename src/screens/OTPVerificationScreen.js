import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { OTPService } from '../api';
import { handleError, showSuccess } from '../utils/errorHandler';
import colors from '../themes/colors';

const OTPVerificationScreen = ({ route, navigation }) => {
  const { contact, purpose = 'registration', sessionId, onVerified } = route.params;
  
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  
  const inputRefs = useRef([]);
  const shakeAnimation = useRef(new Animated.Value(0)).current;
  const fadeAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Focus first input on mount
    inputRefs.current[0]?.focus();
    
    // Fade in animation
    Animated.timing(fadeAnimation, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    // Countdown timer
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setCanResend(true);
    }
  }, [timer]);

  const handleOtpChange = (value, index) => {
    // Only allow numbers
    if (value && !/^\d+$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-verify when all digits entered
    if (index === 5 && value) {
      const otpCode = newOtp.join('');
      if (otpCode.length === 6) {
        handleVerify(otpCode);
      }
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (otpCode = null) => {
    const code = otpCode || otp.join('');
    
    if (code.length !== 6) {
      handleError('Please enter complete OTP');
      return;
    }

    setIsLoading(true);

    try {
      const result = await OTPService.verifyOTP(contact, code, purpose);

      if (result.success) {
        showSuccess('Verification successful!');
        
        // Call callback if provided
        if (onVerified) {
          onVerified(result.sessionId || sessionId);
        }
        
        // Navigate based on purpose
        if (purpose === 'registration') {
          navigation.replace('CompleteRegistration', {
            sessionId: result.sessionId || sessionId,
            contact,
          });
        } else {
          navigation.goBack();
        }
      } else {
        // Shake animation on error
        Animated.sequence([
          Animated.timing(shakeAnimation, { toValue: 10, duration: 50, useNativeDriver: true }),
          Animated.timing(shakeAnimation, { toValue: -10, duration: 50, useNativeDriver: true }),
          Animated.timing(shakeAnimation, { toValue: 10, duration: 50, useNativeDriver: true }),
          Animated.timing(shakeAnimation, { toValue: 0, duration: 50, useNativeDriver: true }),
        ]).start();
        
        handleError(result.error || 'Invalid OTP');
        setOtp(['', '', '', '', '', '']);
        inputRefs.current[0]?.focus();
      }
    } catch (error) {
      handleError(error, 'Verification failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend || isResending) return;

    setIsResending(true);

    try {
      const result = await OTPService.sendOTP(contact, purpose);

      if (result.success) {
        showSuccess('OTP sent successfully');
        setTimer(60);
        setCanResend(false);
        setOtp(['', '', '', '', '', '']);
        inputRefs.current[0]?.focus();
        
        // Show OTP in development
        if (result.otpCode) {
          console.log('Development OTP:', result.otpCode);
        }
      } else {
        handleError(result.error || 'Failed to resend OTP');
      }
    } catch (error) {
      handleError(error, 'Failed to resend OTP');
    } finally {
      setIsResending(false);
    }
  };

  const formatContact = (contact) => {
    if (contact.includes('@')) {
      const [name, domain] = contact.split('@');
      return `${name.slice(0, 2)}***@${domain}`;
    } else {
      return `${contact.slice(0, 4)}****${contact.slice(-2)}`;
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.black, colors.darkGray, colors.black]}
        style={styles.gradient}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.content}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialCommunityIcons name="arrow-left" size={28} color={colors.white} />
          </TouchableOpacity>

          <Animated.View style={[styles.mainContent, { opacity: fadeAnimation }]}>
            <View style={styles.iconContainer}>
              <MaterialCommunityIcons name="shield-check" size={80} color={colors.primary} />
            </View>

            <Text style={styles.title}>Verify Your {contact.includes('@') ? 'Email' : 'Phone'}</Text>
            <Text style={styles.subtitle}>
              We've sent a 6-digit code to{'\n'}
              <Text style={styles.contact}>{formatContact(contact)}</Text>
            </Text>

            <Animated.View
              style={[
                styles.otpContainer,
                { transform: [{ translateX: shakeAnimation }] },
              ]}
            >
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={(ref) => (inputRefs.current[index] = ref)}
                  style={[
                    styles.otpInput,
                    digit && styles.otpInputFilled,
                  ]}
                  value={digit}
                  onChangeText={(value) => handleOtpChange(value, index)}
                  onKeyPress={(e) => handleKeyPress(e, index)}
                  keyboardType="number-pad"
                  maxLength={1}
                  selectTextOnFocus
                  editable={!isLoading}
                />
              ))}
            </Animated.View>

            <TouchableOpacity
              style={[styles.verifyButton, isLoading && styles.verifyButtonDisabled]}
              onPress={() => handleVerify()}
              disabled={isLoading || otp.join('').length !== 6}
            >
              {isLoading ? (
                <ActivityIndicator color={colors.black} />
              ) : (
                <>
                  <Text style={styles.verifyButtonText}>Verify</Text>
                  <MaterialCommunityIcons name="check-circle" size={20} color={colors.black} />
                </>
              )}
            </TouchableOpacity>

            <View style={styles.resendContainer}>
              {canResend ? (
                <TouchableOpacity onPress={handleResend} disabled={isResending}>
                  <Text style={styles.resendText}>
                    {isResending ? 'Sending...' : 'Resend OTP'}
                  </Text>
                </TouchableOpacity>
              ) : (
                <Text style={styles.timerText}>
                  Resend OTP in {timer}s
                </Text>
              )}
            </View>

            <View style={styles.helpContainer}>
              <MaterialCommunityIcons name="information" size={16} color={colors.gray} />
              <Text style={styles.helpText}>
                Didn't receive the code? Check your spam folder or try resending
              </Text>
            </View>
          </Animated.View>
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
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    marginTop: Platform.OS === 'ios' ? 50 : 40,
    marginBottom: 20,
  },
  mainContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.white,
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: colors.gray,
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 24,
  },
  contact: {
    color: colors.primary,
    fontWeight: '600',
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 32,
    gap: 12,
  },
  otpInput: {
    width: 50,
    height: 60,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
    color: colors.white,
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  otpInputFilled: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(255,193,7,0.1)',
  },
  verifyButton: {
    backgroundColor: colors.primary,
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 48,
    gap: 8,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  verifyButtonDisabled: {
    opacity: 0.5,
  },
  verifyButtonText: {
    color: colors.black,
    fontSize: 18,
    fontWeight: 'bold',
  },
  resendContainer: {
    marginTop: 24,
    alignItems: 'center',
  },
  resendText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  timerText: {
    color: colors.gray,
    fontSize: 16,
  },
  helpContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 32,
    paddingHorizontal: 16,
    gap: 8,
  },
  helpText: {
    flex: 1,
    color: colors.gray,
    fontSize: 13,
    lineHeight: 18,
  },
});

export default OTPVerificationScreen;
