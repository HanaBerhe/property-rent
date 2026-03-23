import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ImageBackground,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useDispatch } from 'react-redux';
import { setUser } from '../store/slices/userSlice';
import { sendPhoneOTP, verifyPhoneOTP } from '../api/supabase/auth.service';
import { validateEthiopianPhone } from '../utils/validation';
import { handleError, showSuccess } from '../utils/errorHandler';
import colors from '../themes/colors';

const PhoneLoginScreen = ({ navigation }) => {
  const [step, setStep] = useState(1); // 1: Enter Phone, 2: Enter OTP
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  
  const dispatch = useDispatch();

  // Start countdown timer
  const startResendTimer = () => {
    setResendTimer(60);
    const interval = setInterval(() => {
      setResendTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSendOTP = async () => {
    const phoneValidation = validateEthiopianPhone(phone);
    
    if (!phoneValidation.valid) {
      setError(phoneValidation.message);
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const formattedPhone = phoneValidation.formatted;
      const result = await sendPhoneOTP(formattedPhone);

      if (result.success) {
        showSuccess('OTP sent to your phone');
        setStep(2);
        startResendTimer();
      } else {
        setError(result.error || 'Failed to send OTP');
      }
    } catch (error) {
      setError(error.message || 'Failed to send OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    const otpCode = otp.join('');
    
    if (otpCode.length !== 6) {
      setError('Please enter complete OTP');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const phoneValidation = validateEthiopianPhone(phone);
      const formattedPhone = phoneValidation.formatted;
      
      const result = await verifyPhoneOTP(formattedPhone, otpCode);

      if (result.success) {
        const userData = {
          id: result.profile.id,
          ...result.profile,
          name: result.profile.full_name,
          fullName: result.profile.full_name,
        };
        dispatch(setUser(userData));
        showSuccess('Login successful!');
        navigation.replace('MainApp');
      } else {
        setError(result.error || 'Invalid OTP');
      }
    } catch (error) {
      setError(error.message || 'Verification failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (resendTimer > 0) return;
    
    setOtp(['', '', '', '', '', '']);
    await handleSendOTP();
  };

  const handleOTPChange = (value, index) => {
    if (!/^\d*$/.test(value)) return; // Only digits

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = `otp-${index + 1}`;
      // Focus next input (would need refs in production)
    }

    // Auto-submit when complete
    if (index === 5 && value) {
      const otpCode = newOtp.join('');
      if (otpCode.length === 6) {
        // Auto verify
        setTimeout(() => handleVerifyOTP(), 100);
      }
    }
  };

  const renderPhoneStep = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Phone Login</Text>
      <Text style={styles.stepSubtitle}>
        Enter your phone number to receive a verification code
      </Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Phone Number</Text>
        <View style={[styles.inputWrapper, error && styles.inputError]}>
          <MaterialCommunityIcons name="phone" size={20} color={colors.gray} />
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={(text) => {
              setPhone(text);
              setError('');
            }}
            placeholder="+251912345678"
            placeholderTextColor="rgba(255,255,255,0.4)"
            keyboardType="phone-pad"
            autoFocus
          />
        </View>
        {error && <Text style={styles.errorText}>{error}</Text>}
      </View>

      <TouchableOpacity
        style={styles.actionButton}
        onPress={handleSendOTP}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color={colors.black} />
        ) : (
          <>
            <Text style={styles.actionButtonText}>Send OTP</Text>
            <MaterialCommunityIcons name="arrow-right" size={20} color={colors.black} />
          </>
        )}
      </TouchableOpacity>

      <View style={styles.divider}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>OR</Text>
        <View style={styles.dividerLine} />
      </View>

      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={() => navigation.navigate('Login')}
      >
        <MaterialCommunityIcons name="email" size={20} color={colors.primary} />
        <Text style={styles.secondaryButtonText}>Login with Email</Text>
      </TouchableOpacity>
    </View>
  );

  const renderOTPStep = () => (
    <View style={styles.stepContainer}>
      <TouchableOpacity
        style={styles.backToPhone}
        onPress={() => {
          setStep(1);
          setOtp(['', '', '', '', '', '']);
          setError('');
        }}
      >
        <MaterialCommunityIcons name="arrow-left" size={20} color={colors.primary} />
        <Text style={styles.backToPhoneText}>Change Number</Text>
      </TouchableOpacity>

      <Text style={styles.stepTitle}>Enter Verification Code</Text>
      <Text style={styles.stepSubtitle}>
        We sent a 6-digit code to{'\n'}
        <Text style={styles.phoneHighlight}>{phone}</Text>
      </Text>

      <View style={styles.otpContainer}>
        {otp.map((digit, index) => (
          <TextInput
            key={index}
            style={[styles.otpInput, digit && styles.otpInputFilled]}
            value={digit}
            onChangeText={(value) => handleOTPChange(value, index)}
            keyboardType="number-pad"
            maxLength={1}
            selectTextOnFocus
          />
        ))}
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}

      <TouchableOpacity
        style={styles.actionButton}
        onPress={handleVerifyOTP}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color={colors.black} />
        ) : (
          <>
            <Text style={styles.actionButtonText}>Verify</Text>
            <MaterialCommunityIcons name="check" size={20} color={colors.black} />
          </>
        )}
      </TouchableOpacity>

      <View style={styles.resendContainer}>
        {resendTimer > 0 ? (
          <Text style={styles.resendTimer}>
            Resend code in {resendTimer}s
          </Text>
        ) : (
          <TouchableOpacity onPress={handleResendOTP}>
            <Text style={styles.resendLink}>Resend Code</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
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
          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={{ flex: 1 }}
          >
            <View style={styles.content}>
              <TouchableOpacity 
                style={styles.backButton}
                onPress={() => navigation.goBack()}
              >
                <MaterialCommunityIcons name="arrow-left" size={28} color={colors.white} />
              </TouchableOpacity>

              <View style={styles.headerContainer}>
                <View style={styles.logoAndTitle}>
                  <MaterialCommunityIcons name="excavator" size={40} color={colors.primary} />
                  <Text style={styles.brandName}>Ethioz Rent</Text>
                </View>
              </View>

              <View style={styles.formContainer}>
                {step === 1 ? renderPhoneStep() : renderOTPStep()}
              </View>
            </View>
          </KeyboardAvoidingView>
        </LinearGradient>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.black },
  backgroundImage: { flex: 1, width: '100%', height: '100%' },
  gradient: { flex: 1, width: '100%' },
  content: { flex: 1, paddingHorizontal: 24, paddingTop: Platform.OS === 'ios' ? 50 : 40 },
  backButton: { width: 40, height: 40, justifyContent: 'center', marginBottom: 20 },
  headerContainer: { marginBottom: 40 },
  logoAndTitle: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  brandName: { fontSize: 24, color: colors.white, fontWeight: 'bold', marginLeft: 12, letterSpacing: 1 },
  formContainer: { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 24, padding: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  stepContainer: { marginBottom: 20 },
  stepTitle: { fontSize: 24, fontWeight: 'bold', color: colors.white, marginBottom: 8 },
  stepSubtitle: { fontSize: 14, color: 'rgba(255,255,255,0.7)', marginBottom: 32, lineHeight: 20 },
  phoneHighlight: { color: colors.primary, fontWeight: 'bold' },
  inputGroup: { marginBottom: 20 },
  label: { color: 'rgba(255,255,255,0.8)', marginBottom: 8, fontSize: 14, fontWeight: '600' },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 12, height: 56, paddingHorizontal: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  inputError: { borderColor: colors.danger, borderWidth: 1 },
  input: { flex: 1, color: colors.white, marginLeft: 12, fontSize: 16, height: '100%' },
  errorText: { color: '#FF6B6B', fontSize: 12, marginTop: 6 },
  actionButton: { backgroundColor: colors.primary, height: 56, borderRadius: 16, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 10, shadowColor: colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 8 },
  actionButtonText: { color: colors.black, fontSize: 18, fontWeight: 'bold', marginRight: 8 },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 24 },
  dividerLine: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.2)' },
  dividerText: { marginHorizontal: 16, color: 'rgba(255,255,255,0.5)', fontSize: 14 },
  secondaryButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.1)', height: 56, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  secondaryButtonText: { color: colors.primary, fontSize: 16, fontWeight: '600', marginLeft: 8 },
  backToPhone: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  backToPhoneText: { color: colors.primary, fontSize: 14, fontWeight: '600', marginLeft: 4 },
  otpContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  otpInput: { width: 48, height: 56, borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.3)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', textAlign: 'center', fontSize: 24, fontWeight: 'bold', color: colors.white },
  otpInputFilled: { borderColor: colors.primary, backgroundColor: 'rgba(255,152,0,0.1)' },
  resendContainer: { alignItems: 'center', marginTop: 16 },
  resendTimer: { color: 'rgba(255,255,255,0.5)', fontSize: 14 },
  resendLink: { color: colors.primary, fontSize: 14, fontWeight: 'bold' },
});

export default PhoneLoginScreen;
