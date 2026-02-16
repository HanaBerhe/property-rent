import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { IconButton } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import * as DocumentPicker from 'expo-document-picker';

import { createCorporateAccount } from '../../api/supabase/corporate.service';
import { uploadImage } from '../../services/imageUpload.service';
import CustomButton from '../../components/ui/CustomButton';

const CorporateRegistrationScreen = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector((state) => state.user);

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    companyName: '',
    companyTin: '',
    companyAddress: '',
    companyPhone: '',
    companyEmail: '',
    registrationDocument: null,
    tinDocument: null,
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const pickDocument = async (field) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });

      if (result.type === 'success') {
        setFormData(prev => ({ ...prev, [field]: result }));
      }
    } catch (error) {
      console.error('Document picker error:', error);
      Alert.alert('Error', 'Failed to pick document');
    }
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.companyName.trim()) {
      Alert.alert('Missing Field', 'Please enter company name');
      return;
    }

    if (!formData.companyTin.trim()) {
      Alert.alert('Missing Field', 'Please enter TIN number');
      return;
    }

    if (!formData.companyEmail.trim()) {
      Alert.alert('Missing Field', 'Please enter company email');
      return;
    }

    if (!formData.companyPhone.trim()) {
      Alert.alert('Missing Field', 'Please enter company phone');
      return;
    }

    if (!formData.registrationDocument) {
      Alert.alert('Missing Document', 'Please upload company registration document');
      return;
    }

    if (!formData.tinDocument) {
      Alert.alert('Missing Document', 'Please upload TIN certificate');
      return;
    }

    setLoading(true);

    try {
      // Upload documents
      const regDocResult = await uploadImage(
        formData.registrationDocument.uri,
        'corporate-documents',
        `${userInfo.id}/registration`
      );

      const tinDocResult = await uploadImage(
        formData.tinDocument.uri,
        'corporate-documents',
        `${userInfo.id}/tin`
      );

      if (!regDocResult.success || !tinDocResult.success) {
        throw new Error('Failed to upload documents');
      }

      // Create corporate account
      const result = await createCorporateAccount({
        profileId: userInfo.id,
        companyName: formData.companyName.trim(),
        companyTin: formData.companyTin.trim(),
        companyAddress: formData.companyAddress.trim(),
        companyPhone: formData.companyPhone.trim(),
        companyEmail: formData.companyEmail.trim(),
        creditLimit: 0, // Will be set by admin
        billingCycle: 'monthly',
        paymentTerms: 30,
      });

      if (result.success) {
        Alert.alert(
          'Success',
          'Corporate account registration submitted! Our team will review and verify your account within 24-48 hours.',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      } else {
        throw new Error(result.error || 'Failed to create corporate account');
      }
    } catch (error) {
      console.error('Registration error:', error);
      Alert.alert('Error', error.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <LinearGradient
          colors={['#263238', '#37474F']}
          style={styles.headerGradient}
        >
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <IconButton icon="arrow-left" size={24} iconColor="white" />
            </TouchableOpacity>
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>Corporate Registration</Text>
              <Text style={styles.headerSubtitle}>B2B Account Setup</Text>
            </View>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.formCard}>
          
          {/* Info Banner */}
          <View style={styles.infoBanner}>
            <IconButton icon="information" size={24} iconColor="#2196F3" style={{ margin: 0 }} />
            <View style={{ flex: 1, marginLeft: 8 }}>
              <Text style={styles.infoTitle}>Corporate Account Benefits</Text>
              <Text style={styles.infoText}>
                • Bulk rental discounts{'\n'}
                • Credit facility{'\n'}
                • Monthly invoicing{'\n'}
                • Dedicated support
              </Text>
            </View>
          </View>

          {/* Company Information */}
          <Text style={styles.sectionHeader}>Company Information</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Company Name <Text style={{ color: '#F44336' }}>*</Text></Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. ABC Construction Ltd"
              value={formData.companyName}
              onChangeText={(value) => handleInputChange('companyName', value)}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>TIN Number <Text style={{ color: '#F44336' }}>*</Text></Text>
            <TextInput
              style={styles.input}
              placeholder="Tax Identification Number"
              value={formData.companyTin}
              onChangeText={(value) => handleInputChange('companyTin', value)}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Company Address</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Full company address"
              multiline
              numberOfLines={3}
              value={formData.companyAddress}
              onChangeText={(value) => handleInputChange('companyAddress', value)}
            />
          </View>

          {/* Contact Information */}
          <View style={styles.sectionSeparator} />
          <Text style={styles.sectionHeader}>Contact Information</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Company Email <Text style={{ color: '#F44336' }}>*</Text></Text>
            <TextInput
              style={styles.input}
              placeholder="company@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={formData.companyEmail}
              onChangeText={(value) => handleInputChange('companyEmail', value)}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Company Phone <Text style={{ color: '#F44336' }}>*</Text></Text>
            <TextInput
              style={styles.input}
              placeholder="+251 XXX XXX XXX"
              keyboardType="phone-pad"
              value={formData.companyPhone}
              onChangeText={(value) => handleInputChange('companyPhone', value)}
            />
          </View>

          {/* Documents */}
          <View style={styles.sectionSeparator} />
          <Text style={styles.sectionHeader}>Required Documents</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Company Registration <Text style={{ color: '#F44336' }}>*</Text></Text>
            <TouchableOpacity
              style={styles.documentButton}
              onPress={() => pickDocument('registrationDocument')}
            >
              <IconButton icon="file-document" size={24} iconColor="#FF9800" style={{ margin: 0 }} />
              <View style={{ flex: 1, marginLeft: 8 }}>
                <Text style={styles.documentButtonText}>
                  {formData.registrationDocument 
                    ? formData.registrationDocument.name 
                    : 'Upload Registration Document'}
                </Text>
                <Text style={styles.documentButtonSubtext}>PDF or Image</Text>
              </View>
              <IconButton icon="upload" size={20} iconColor="#666" style={{ margin: 0 }} />
            </TouchableOpacity>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>TIN Certificate <Text style={{ color: '#F44336' }}>*</Text></Text>
            <TouchableOpacity
              style={styles.documentButton}
              onPress={() => pickDocument('tinDocument')}
            >
              <IconButton icon="file-document" size={24} iconColor="#FF9800" style={{ margin: 0 }} />
              <View style={{ flex: 1, marginLeft: 8 }}>
                <Text style={styles.documentButtonText}>
                  {formData.tinDocument 
                    ? formData.tinDocument.name 
                    : 'Upload TIN Certificate'}
                </Text>
                <Text style={styles.documentButtonSubtext}>PDF or Image</Text>
              </View>
              <IconButton icon="upload" size={20} iconColor="#666" style={{ margin: 0 }} />
            </TouchableOpacity>
          </View>

          {/* Terms */}
          <View style={styles.termsContainer}>
            <IconButton icon="shield-check" size={20} iconColor="#4CAF50" style={{ margin: 0 }} />
            <Text style={styles.termsText}>
              By submitting, you agree to our corporate terms and conditions. Your account will be reviewed within 24-48 hours.
            </Text>
          </View>

          {/* Submit Button */}
          <CustomButton 
            title={loading ? "Submitting..." : "Submit Application"} 
            onPress={handleSubmit}
            style={styles.submitButton}
            disabled={loading}
            loading={loading}
          />

        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F7F7',
  },
  header: {
    height: Platform.OS === 'ios' ? 100 : 80,
    zIndex: 10,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 2 },
      android: { elevation: 4 },
    }),
  },
  headerGradient: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 10,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  headerTextContainer: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  headerSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 16,
  },
  formCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5 },
      android: { elevation: 2 },
    }),
  },
  infoBanner: {
    flexDirection: 'row',
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1976D2',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 13,
    color: '#1565C0',
    lineHeight: 20,
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 16,
  },
  sectionSeparator: {
    height: 1,
    backgroundColor: '#EEEEEE',
    marginVertical: 24,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#EEEEEE',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    backgroundColor: '#F9F9F9',
    color: '#333',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  documentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9F9F9',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 16,
  },
  documentButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  documentButtonSubtext: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F1F8E9',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
    marginBottom: 24,
  },
  termsText: {
    flex: 1,
    fontSize: 12,
    color: '#558B2F',
    lineHeight: 18,
    marginLeft: 8,
  },
  submitButton: {
    marginTop: 8,
  },
});

export default CorporateRegistrationScreen;
