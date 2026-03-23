import { useState } from 'react';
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
  ImageBackground,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { OTPService } from '../api';
import { handleError, showSuccess } from '../utils/errorHandler';
import { validateEmail, validateEthiopianPhone, validateFullName, validateTIN, validateBusinessName } from '../utils/validation';
import colors from '../themes/colors';

const RegisterScreenNew = ({ navigation }) => {
  const [step, setStep] = useState(1); // 1: Role, 2: Contact, 3: Personal Info, 4: Business Info
  const [role, setRole] = useState('customer');
  const [contactMethod, setContactMethod] = useState('phone');
  const [contact, setContact] = useState('');
  const [fullName, setFullName] = useState('');
  const [city, setCity] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [tinNumber, setTinNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [errors, setErrors] = useState({});

  const roles = [
    { id: 'customer', label: 'Customer', icon: 'account', description: 'Rent equipment for your projects', color: '#2196F3' },
    { id: 'vendor', label: 'Vendor', icon: 'store', description: 'List and rent out your equipment', color: '#FF9800' },
    { id: 'corporate', label: 'Corporate', icon: 'office-building', description: 'Bulk rentals for organizations', color: '#9C27B0' },
  ];

  const validateStep1 = () => role !== '';

  const validateStep2 = () => {
    const newErrors = {};
    if (contactMethod === 'email') {
      const emailValidation = validateEmail(contact);
      if (!emailValidation.valid) newErrors.contact = emailValidation.message;
    } else {
      const phoneValidation = validateEthiopianPhone(contact);
      if (!phoneValidation.valid) newErrors.contact = phoneValidation.message;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep3 = () => {
    const newErrors = {};
    const nameValidation = validateFullName(fullName);
    if (!nameValidation.valid) newErrors.fullName = nameValidation.message;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep4 = () => {
    if (role === 'customer') return true;
    const newErrors = {};
    if (role === 'vendor' || role === 'corporate') {
      const businessValidation = validateBusinessName(businessName);
      if (!businessValidation.valid) newErrors.businessName = businessValidation.message;
      if (tinNumber) {
        const tinValidation = validateTIN(tinNumber);
        if (!tinValidation.valid) newErrors.tinNumber = tinValidation.message;
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const checkAvailability = async (contactValue) => {
    if (!contactValue) return;
    setIsCheckingAvailability(true);
    try {
      const result = await OTPService.checkContactAvailability(contactValue);
      if (!result.available) {
        setErrors({ ...errors, contact: result.message });
      }
    } catch (error) {
      console.error('Availability check error:', error);
    } finally {
      setIsCheckingAvailability(false);
    }
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    } else if (step === 2 && validateStep2()) {
      setStep(3);
    } else if (step === 3 && validateStep3()) {
      if (role === 'customer') {
        handleSendOTP();
      } else {
        setStep(4);
      }
    }
  };

  const handleSendOTP = async () => {
    if (step === 4 && !validateStep4()) return;
    setIsLoading(true);

    try {
      const sessionResult = await OTPService.createRegistrationSession({
        contact,
        fullName,
        role,
        additionalData: {
          businessName: role !== 'customer' ? businessName : null,
          tinNumber: role !== 'customer' ? tinNumber : null,
          city,
          companyName: role === 'corporate' ? businessName : null,
        },
      });

      if (!sessionResult.success) {
        handleError(sessionResult.error || 'Failed to create session');
        return;
      }

      const otpResult = await OTPService.sendOTP(contact, 'registration');

      if (otpResult.success) {
        showSuccess('OTP sent successfully!');
        if (otpResult.otpCode) {
          console.log('Development OTP:', otpResult.otpCode);
          alert(`Development OTP: ${otpResult.otpCode}`);
        }
        navigation.navigate('OTPVerification', {
          contact,
          purpose: 'registration',
          sessionId: sessionResult.session.id,
        });
      } else {
        handleError(otpResult.error || 'Failed to send OTP');
      }
    } catch (error) {
      handleError(error, 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Choose Your Account Type</Text>
      <Text style={styles.stepSubtitle}>Select how you'll use Ethioz Rent</Text>

      {roles.map((roleOption) => (
        <TouchableOpacity
          key={roleOption.id}
          style={[
            styles.roleCard,
            role === roleOption.id && styles.roleCardSelected,
            { borderColor: roleOption.color },
          ]}
          onPress={() => setRole(roleOption.id)}
        >
          <View style={[styles.roleIcon, { backgroundColor: roleOption.color + '20' }]}>
            <MaterialCommunityIcons name={roleOption.icon} size={32} color={roleOption.color} />
          </View>
          <View style={styles.roleInfo}>
            <Text style={styles.roleLabel}>{roleOption.label}</Text>
            <Text style={styles.roleDescription}>{roleOption.description}</Text>
          </View>
          {role === roleOption.id && (
            <MaterialCommunityIcons name="check-circle" size={24} color={roleOption.color} />
          )}
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Contact Information</Text>
      <Text style={styles.stepSubtitle}>How should we reach you?</Text>

      <View style={styles.contactMethodContainer}>
        <TouchableOpacity
          style={[styles.contactMethodButton, contactMethod === 'phone' && styles.contactMethodButtonActive]}
          onPress={() => { setContactMethod('phone'); setContact(''); setErrors({}); }}
        >
          <MaterialCommunityIcons name="phone" size={24} color={contactMethod === 'phone' ? colors.primary : colors.gray} />
          <Text style={[styles.contactMethodText, contactMethod === 'phone' && styles.contactMethodTextActive]}>Phone</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.contactMethodButton, contactMethod === 'email' && styles.contactMethodButtonActive]}
          onPress={() => { setContactMethod('email'); setContact(''); setErrors({}); }}
        >
          <MaterialCommunityIcons name="email" size={24} color={contactMethod === 'email' ? colors.primary : colors.gray} />
          <Text style={[styles.contactMethodText, contactMethod === 'email' && styles.contactMethodTextActive]}>Email</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>{contactMethod === 'phone' ? 'Phone Number' : 'Email Address'} *</Text>
        <View style={[styles.inputWrapper, errors.contact && styles.inputError]}>
          <MaterialCommunityIcons name={contactMethod === 'phone' ? 'phone' : 'email'} size={20} color={colors.gray} />
          <TextInput
            style={styles.input}
            value={contact}
            onChangeText={(text) => { setContact(text); setErrors({ ...errors, contact: '' }); }}
            onBlur={() => checkAvailability(contact)}
            placeholder={contactMethod === 'phone' ? '+251912345678' : 'your@email.com'}
            placeholderTextColor="rgba(255,255,255,0.4)"
            keyboardType={contactMethod === 'phone' ? 'phone-pad' : 'email-address'}
            autoCapitalize="none"
          />
          {isCheckingAvailability && <ActivityIndicator size="small" color={colors.primary} />}
        </View>
        {errors.contact && <Text style={styles.errorText}>{errors.contact}</Text>}
        <Text style={styles.helperText}>We'll send a verification code to this {contactMethod}</Text>
      </View>
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Personal Information</Text>
      <Text style={styles.stepSubtitle}>Tell us about yourself</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Full Name *</Text>
        <View style={[styles.inputWrapper, errors.fullName && styles.inputError]}>
          <MaterialCommunityIcons name="account" size={20} color={colors.gray} />
          <TextInput
            style={styles.input}
            value={fullName}
            onChangeText={(text) => { setFullName(text); setErrors({ ...errors, fullName: '' }); }}
            placeholder="Your full name"
            placeholderTextColor="rgba(255,255,255,0.4)"
            autoCapitalize="words"
          />
        </View>
        {errors.fullName && <Text style={styles.errorText}>{errors.fullName}</Text>}
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>City (Optional)</Text>
        <View style={styles.inputWrapper}>
          <MaterialCommunityIcons name="map-marker" size={20} color={colors.gray} />
          <TextInput
            style={styles.input}
            value={city}
            onChangeText={setCity}
            placeholder="Addis Ababa"
            placeholderTextColor="rgba(255,255,255,0.4)"
          />
        </View>
      </View>
    </View>
  );

  const renderStep4 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Business Information</Text>
      <Text style={styles.stepSubtitle}>Additional details for {role === 'vendor' ? 'vendors' : 'corporate accounts'}</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Business Name *</Text>
        <View style={[styles.inputWrapper, errors.businessName && styles.inputError]}>
          <MaterialCommunityIcons name="store" size={20} color={colors.gray} />
          <TextInput
            style={styles.input}
            value={businessName}
            onChangeText={(text) => { setBusinessName(text); setErrors({ ...errors, businessName: '' }); }}
            placeholder="Your business name"
            placeholderTextColor="rgba(255,255,255,0.4)"
          />
        </View>
        {errors.businessName && <Text style={styles.errorText}>{errors.businessName}</Text>}
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>TIN Number (Optional)</Text>
        <View style={[styles.inputWrapper, errors.tinNumber && styles.inputError]}>
          <MaterialCommunityIcons name="card-account-details" size={20} color={colors.gray} />
          <TextInput
            style={styles.input}
            value={tinNumber}
            onChangeText={(text) => { setTinNumber(text); setErrors({ ...errors, tinNumber: '' }); }}
            placeholder="10-digit TIN"
            placeholderTextColor="rgba(255,255,255,0.4)"
            keyboardType="number-pad"
            maxLength={10}
          />
        </View>
        {errors.tinNumber && <Text style={styles.errorText}>{errors.tinNumber}</Text>}
      </View>
    </View>
  );

  const maxSteps = role === 'customer' ? 3 : 4;
  const isLastStep = step === maxSteps;

  return (
    <View style={styles.container}>
      <ImageBackground source={require('../assets/bull.jpg')} style={styles.backgroundImage} resizeMode="cover" blurRadius={Platform.OS === 'ios' ? 8 : 4}>
        <LinearGradient colors={['rgba(0,0,0,0.6)', 'rgba(0,0,0,0.8)', colors.black]} locations={[0, 0.4, 0.9]} style={styles.gradient}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }} keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}>
            <ScrollView 
              contentContainerStyle={styles.scrollContent} 
              keyboardShouldPersistTaps="handled" 
              showsVerticalScrollIndicator={false}
              bounces={true}
              scrollEnabled={true}
            >
              <TouchableOpacity style={styles.backButton} onPress={() => step === 1 ? navigation.goBack() : setStep(step - 1)}>
                <MaterialCommunityIcons name="arrow-left" size={28} color={colors.white} />
              </TouchableOpacity>

              <View style={styles.headerContainer}>
                <View style={styles.logoAndTitle}>
                  <MaterialCommunityIcons name="excavator" size={40} color={colors.primary} />
                  <Text style={styles.brandName}>Ethioz Rent</Text>
                </View>
                <Text style={styles.pageTitle}>Create Account</Text>
                <Text style={styles.pageSubtitle}>Step {step} of {maxSteps}</Text>
              </View>

              <View style={styles.formContainer}>
                {step === 1 && renderStep1()}
                {step === 2 && renderStep2()}
                {step === 3 && renderStep3()}
                {step === 4 && renderStep4()}

                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={isLastStep ? handleSendOTP : handleNext}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <ActivityIndicator color={colors.black} />
                  ) : (
                    <>
                      <Text style={styles.actionButtonText}>{isLastStep ? 'Send OTP' : 'Next'}</Text>
                      <MaterialCommunityIcons name="arrow-right" size={20} color={colors.black} />
                    </>
                  )}
                </TouchableOpacity>

                <View style={styles.footer}>
                  <Text style={styles.footerText}>Already have an account?</Text>
                  <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                    <Text style={styles.footerLink}>Sign In</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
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
  scrollContent: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 40, minHeight: '100%' },
  backButton: { width: 40, height: 40, justifyContent: 'center', marginBottom: 20, marginTop: Platform.OS === 'ios' ? 50 : 40 },
  headerContainer: { marginBottom: 32 },
  logoAndTitle: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  brandName: { fontSize: 24, color: colors.white, fontWeight: 'bold', marginLeft: 12, letterSpacing: 1 },
  pageTitle: { fontSize: 36, fontWeight: '800', color: colors.white, marginBottom: 8 },
  pageSubtitle: { fontSize: 16, color: 'rgba(255,255,255,0.7)', fontWeight: '400' },
  formContainer: { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 24, padding: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  stepContainer: { marginBottom: 20 },
  stepTitle: { fontSize: 20, fontWeight: 'bold', color: colors.white, marginBottom: 8 },
  stepSubtitle: { fontSize: 14, color: 'rgba(255,255,255,0.6)', marginBottom: 20 },
  roleCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 2, borderColor: 'rgba(255,255,255,0.1)' },
  roleCardSelected: { borderWidth: 2, backgroundColor: 'rgba(255,255,255,0.1)' },
  roleIcon: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  roleInfo: { flex: 1 },
  roleLabel: { fontSize: 18, fontWeight: 'bold', color: colors.white, marginBottom: 4 },
  roleDescription: { fontSize: 13, color: 'rgba(255,255,255,0.6)' },
  contactMethodContainer: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  contactMethodButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', gap: 8 },
  contactMethodButtonActive: { borderColor: colors.primary, backgroundColor: 'rgba(255,193,7,0.1)' },
  contactMethodText: { color: colors.gray, fontSize: 16, fontWeight: '600' },
  contactMethodTextActive: { color: colors.primary },
  inputGroup: { marginBottom: 20 },
  label: { color: 'rgba(255,255,255,0.8)', marginBottom: 8, fontSize: 14, fontWeight: '600' },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 12, height: 56, paddingHorizontal: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  inputError: { borderColor: colors.danger, borderWidth: 1 },
  input: { flex: 1, color: colors.white, marginLeft: 12, fontSize: 16, height: '100%' },
  errorText: { color: '#FF6B6B', fontSize: 12, marginTop: 6 },
  helperText: { color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 6 },
  actionButton: { backgroundColor: colors.primary, height: 56, borderRadius: 16, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 10, shadowColor: colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 8 },
  actionButtonText: { color: colors.black, fontSize: 18, fontWeight: 'bold', marginRight: 8 },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 24 },
  footerText: { color: 'rgba(255,255,255,0.6)', marginRight: 6 },
  footerLink: { color: colors.primary, fontWeight: 'bold' },
});

export default RegisterScreenNew;
