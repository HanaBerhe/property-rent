import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Image,
  Platform,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { setUser } from '../store/slices/userSlice';
import { updateProfile } from '../api/supabase/auth.service';
import { uploadImage } from '../services/imageUpload.service';
import { validateEthiopianPhone, validateTIN, validateBusinessName } from '../utils/validation';
import { colors, spacing } from '../themes';
import { handleError, showSuccess } from '../utils/errorHandler';

const EditProfileScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { userInfo } = useSelector(state => state.user);

  const [fullName, setFullName] = useState(userInfo?.full_name || '');
  const [phone, setPhone] = useState(userInfo?.phone || '');
  const [businessName, setBusinessName] = useState(userInfo?.business_name || '');
  const [tinNumber, setTinNumber] = useState(userInfo?.tin_number || '');
  const [city, setCity] = useState(userInfo?.city || '');
  const [region, setRegion] = useState(userInfo?.region || '');
  const [address, setAddress] = useState(userInfo?.address || '');
  const [avatarUri, setAvatarUri] = useState(userInfo?.avatar_url || null);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [errors, setErrors] = useState({});

  const isVendor = userInfo?.role === 'vendor';
  const isCorporate = userInfo?.role === 'corporate';

  useEffect(() => {
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    if (Platform.OS !== 'web') {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please grant camera roll permissions to upload photos');
      }
    }
  };

  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled && result.assets[0]) {
        setIsUploadingImage(true);
        
        const uploadResult = await uploadImage(result.assets[0].uri, 'avatars', userInfo.id);
        
        if (uploadResult.success) {
          setAvatarUri(uploadResult.url);
          showSuccess('Photo uploaded successfully');
        } else {
          handleError('Failed to upload photo');
        }
        
        setIsUploadingImage(false);
      }
    } catch (error) {
      setIsUploadingImage(false);
      handleError(error, 'Failed to pick image');
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    if (phone) {
      const phoneValidation = validateEthiopianPhone(phone);
      if (!phoneValidation.valid) {
        newErrors.phone = phoneValidation.message;
      }
    }

    if (isVendor || isCorporate) {
      if (businessName) {
        const businessValidation = validateBusinessName(businessName);
        if (!businessValidation.valid) {
          newErrors.businessName = businessValidation.message;
        }
      }

      if (tinNumber) {
        const tinValidation = validateTIN(tinNumber);
        if (!tinValidation.valid) {
          newErrors.tinNumber = tinValidation.message;
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const phoneValidation = validateEthiopianPhone(phone);
      const formattedPhone = phoneValidation.valid ? phoneValidation.formatted : phone;

      const updates = {
        full_name: fullName.trim(),
        phone: formattedPhone,
        city: city.trim() || null,
        region: region.trim() || null,
        address: address.trim() || null,
        avatar_url: avatarUri,
      };

      if (isVendor || isCorporate) {
        updates.business_name = businessName.trim() || null;
        updates.tin_number = tinNumber.trim() || null;
      }

      const result = await updateProfile(userInfo.id, updates);

      if (result.success) {
        const updatedUser = {
          ...userInfo,
          ...result.profile,
          name: result.profile.full_name,
          fullName: result.profile.full_name,
        };
        dispatch(setUser(updatedUser));
        showSuccess('Profile updated successfully');
        navigation.goBack();
      } else {
        handleError(result.error || 'Failed to update profile');
      }
    } catch (error) {
      handleError(error, 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <LinearGradient
          colors={['#263238', '#37474F']}
          style={styles.headerGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <MaterialCommunityIcons name="arrow-left" size={24} color="white" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Edit Profile</Text>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Avatar Section */}
        <View style={styles.avatarSection}>
          <TouchableOpacity onPress={handlePickImage} disabled={isUploadingImage}>
            <View style={styles.avatarContainer}>
              {avatarUri ? (
                <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarText}>
                    {fullName.charAt(0).toUpperCase() || 'U'}
                  </Text>
                </View>
              )}
              <View style={styles.cameraIcon}>
                {isUploadingImage ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <MaterialCommunityIcons name="camera" size={20} color="white" />
                )}
              </View>
            </View>
          </TouchableOpacity>
          <Text style={styles.avatarHint}>Tap to change photo</Text>
        </View>

        {/* Personal Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name *</Text>
            <View style={[styles.inputWrapper, errors.fullName && styles.inputError]}>
              <MaterialCommunityIcons name="account" size={20} color={colors.gray} />
              <TextInput
                style={styles.input}
                value={fullName}
                onChangeText={(text) => {
                  setFullName(text);
                  setErrors({ ...errors, fullName: '' });
                }}
                placeholder="Your full name"
                placeholderTextColor={colors.gray}
              />
            </View>
            {errors.fullName && <Text style={styles.errorText}>{errors.fullName}</Text>}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <View style={styles.inputWrapperDisabled}>
              <MaterialCommunityIcons name="email" size={20} color={colors.gray} />
              <TextInput
                style={[styles.input, styles.inputDisabled]}
                value={userInfo?.email || ''}
                editable={false}
                placeholderTextColor={colors.gray}
              />
              <MaterialCommunityIcons name="lock" size={16} color={colors.gray} />
            </View>
            <Text style={styles.hintText}>Email cannot be changed</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone Number</Text>
            <View style={[styles.inputWrapper, errors.phone && styles.inputError]}>
              <MaterialCommunityIcons name="phone" size={20} color={colors.gray} />
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={(text) => {
                  setPhone(text);
                  setErrors({ ...errors, phone: '' });
                }}
                placeholder="+251912345678"
                placeholderTextColor={colors.gray}
                keyboardType="phone-pad"
              />
            </View>
            {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}
          </View>
        </View>

        {/* Business Information (for vendors and corporate) */}
        {(isVendor || isCorporate) && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Business Information</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Business Name</Text>
              <View style={[styles.inputWrapper, errors.businessName && styles.inputError]}>
                <MaterialCommunityIcons name="store" size={20} color={colors.gray} />
                <TextInput
                  style={styles.input}
                  value={businessName}
                  onChangeText={(text) => {
                    setBusinessName(text);
                    setErrors({ ...errors, businessName: '' });
                  }}
                  placeholder="Your business name"
                  placeholderTextColor={colors.gray}
                />
              </View>
              {errors.businessName && <Text style={styles.errorText}>{errors.businessName}</Text>}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>TIN Number</Text>
              <View style={[styles.inputWrapper, errors.tinNumber && styles.inputError]}>
                <MaterialCommunityIcons name="card-account-details" size={20} color={colors.gray} />
                <TextInput
                  style={styles.input}
                  value={tinNumber}
                  onChangeText={(text) => {
                    setTinNumber(text);
                    setErrors({ ...errors, tinNumber: '' });
                  }}
                  placeholder="10-digit TIN"
                  placeholderTextColor={colors.gray}
                  keyboardType="number-pad"
                  maxLength={10}
                />
              </View>
              {errors.tinNumber && <Text style={styles.errorText}>{errors.tinNumber}</Text>}
            </View>
          </View>
        )}

        {/* Location Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>City</Text>
            <View style={styles.inputWrapper}>
              <MaterialCommunityIcons name="city" size={20} color={colors.gray} />
              <TextInput
                style={styles.input}
                value={city}
                onChangeText={setCity}
                placeholder="Addis Ababa"
                placeholderTextColor={colors.gray}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Region</Text>
            <View style={styles.inputWrapper}>
              <MaterialCommunityIcons name="map" size={20} color={colors.gray} />
              <TextInput
                style={styles.input}
                value={region}
                onChangeText={setRegion}
                placeholder="Addis Ababa"
                placeholderTextColor={colors.gray}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Address</Text>
            <View style={styles.inputWrapper}>
              <MaterialCommunityIcons name="map-marker" size={20} color={colors.gray} />
              <TextInput
                style={styles.input}
                value={address}
                onChangeText={setAddress}
                placeholder="Street address"
                placeholderTextColor={colors.gray}
                multiline
              />
            </View>
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
              <MaterialCommunityIcons name="check" size={20} color="white" />
              <Text style={styles.saveButtonText}>Save Changes</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    height: Platform.OS === 'ios' ? 100 : 80,
    zIndex: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 4,
      },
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
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    padding: spacing.lg,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatarImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: 'white',
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#FF9800',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: 'white',
  },
  avatarText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: 'white',
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FF9800',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'white',
  },
  avatarHint: {
    marginTop: 12,
    fontSize: 14,
    color: colors.gray,
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: spacing.lg,
    marginBottom: spacing.md,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.dark,
    marginBottom: spacing.md,
  },
  inputGroup: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.dark,
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 50,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  inputWrapperDisabled: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 50,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  inputError: {
    borderColor: colors.danger,
    borderWidth: 2,
  },
  input: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: colors.dark,
  },
  inputDisabled: {
    color: colors.gray,
  },
  errorText: {
    color: colors.danger,
    fontSize: 12,
    marginTop: 4,
  },
  hintText: {
    fontSize: 12,
    color: colors.gray,
    marginTop: 4,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF9800',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    elevation: 4,
    shadowColor: '#FF9800',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
    marginLeft: 8,
  },
});

export default EditProfileScreen;
