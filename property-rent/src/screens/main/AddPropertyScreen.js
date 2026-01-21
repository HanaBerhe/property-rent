import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
  Image,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { IconButton } from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import colors from '../../themes/colors';
import CustomButton from '../../components/ui/CustomButton';
import { addProperty } from '../../store/slices/propertiesSlice';
import HomeButton from '../../components/ui/HomeButton';

const AddPropertyScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { userInfo } = useSelector(state => state.user);
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const [showAvailabilityDropdown, setShowAvailabilityDropdown] = useState(false);
  const [imageUri, setImageUri] = useState(null);

  const propertyTypes = [
    { label: 'Vehicle', value: 'vehicle' },
    { label: 'Agricultural Equipment', value: 'agricultural_equipment' },
    { label: 'Construction Equipment', value: 'construction_equipment' },
    { label: 'Machinery', value: 'machinery' }
  ];
  
  const availabilityOptions = [
    { label: 'Available', value: 'available' },
    { label: 'Rented', value: 'rented' },
    { label: 'Maintenance', value: 'maintenance' }
  ];

  const [propertyData, setPropertyData] = useState({
    name: '',
    type: '',
    description: '',
    price: '',
    availability: 'available',
    location: '',
  });

  const handleInputChange = (field, value) => {
    setPropertyData({
      ...propertyData,
      [field]: value,
    });
  };

  const pickImage = async () => {
    // Request permission to access media library
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Sorry, we need camera roll permissions to make this work!');
      return;
    }

    // Launch image picker with enhanced options
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
      base64: false, // We don't need base64 encoding
    });

    console.log('Image picker result:', result);

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
      Alert.alert('Success', 'Image selected successfully!');
    }
  };

  const takePhoto = async () => {
    // Request permission to access camera
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Sorry, we need camera permissions to make this work!');
      return;
    }

    // Launch camera with enhanced options
    let result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
      base64: false, // We don't need base64 encoding
    });

    console.log('Camera result:', result);

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
      Alert.alert('Success', 'Photo taken successfully!');
    }
  };

  const handleSubmit = () => {
    // Validate form
    if (!propertyData.name) {
      Alert.alert('Missing Information', 'Please enter property name');
      return;
    }
    
    if (!propertyData.type) {
      Alert.alert('Missing Information', 'Please select property type');
      return;
    }
    
    if (!propertyData.price) {
      Alert.alert('Missing Information', 'Please enter daily rate');
      return;
    }
    
    if (!propertyData.location) {
      Alert.alert('Missing Information', 'Please enter property location');
      return;
    }

    // Validate price is a number
    if (isNaN(propertyData.price)) {
      Alert.alert('Invalid Input', 'Please enter a valid number for daily rate');
      return;
    }

    // Get user's full name or email if not available
    const ownerName = userInfo?.fullName || userInfo?.name || userInfo?.email || 'Unknown User';

    // Create new property object
    const newProperty = {
      id: Date.now(), // Simple ID generation
      name: propertyData.name,
      owner: ownerName, // Use actual user's name instead of hardcoded "John Doe"
      location: propertyData.location,
      type: propertyData.type,
      price: parseFloat(propertyData.price),
      image: imageUri || 'home', // Use selected image or default icon
      featured: false,
    };

    // Dispatch action to add property
    dispatch(addProperty(newProperty));

    // Reset form
    setPropertyData({
      name: '',
      type: '',
      description: '',
      price: '',
      availability: 'available',
      location: '',
    });
    setImageUri(null);

    // Show success message and navigate to Properties page
    Alert.alert(
      'Property Added', 
      'Property added successfully! It will be reviewed by our team.',
      [
        {
          text: 'OK',
          onPress: () => navigation.navigate('Properties')
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <HomeButton />
      
      {/* Screen Header */}
      <Text style={styles.sectionTitle}>Add New Property for Rent</Text>
      
      {/* Form Container */}
      <View style={styles.formContainer}>
        {/* Property Name */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Property Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter property name"
            value={propertyData.name}
            onChangeText={(value) => handleInputChange('name', value)}
          />
        </View>
        
        {/* Property Type */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Property Type *</Text>
          <TouchableOpacity 
            style={styles.selectContainer}
            onPress={() => setShowTypeDropdown(!showTypeDropdown)}
          >
            <TextInput
              style={styles.select}
              placeholder="Select property type"
              value={propertyTypes.find(type => type.value === propertyData.type)?.label || ''}
              editable={false}
              pointerEvents="none"
            />
            <View style={styles.arrowContainer}>
              <Text style={styles.arrow}>▼</Text>
            </View>
          </TouchableOpacity>
          
          {/* Dropdown for Property Types */}
          {showTypeDropdown && (
            <View style={styles.dropdown}>
              {propertyTypes.map((type) => (
                <TouchableOpacity
                  key={type.value}
                  style={styles.dropdownItem}
                  onPress={() => {
                    handleInputChange('type', type.value);
                    setShowTypeDropdown(false);
                  }}
                >
                  <Text style={styles.dropdownItemText}>{type.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
        
        {/* Upload Area */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Upload Images</Text>
          
          {/* Display selected image if available */}
          {imageUri && (
            <View style={styles.imagePreviewContainer}>
              <Image source={{ uri: imageUri }} style={styles.imagePreview} />
              <TouchableOpacity 
                style={styles.removeImageButton}
                onPress={() => setImageUri(null)}
              >
                <Text style={styles.removeImageText}>Remove</Text>
              </TouchableOpacity>
            </View>
          )}
          
          <View style={styles.uploadArea}>
            <IconButton 
              icon="cloud-upload" 
              size={40} 
              iconColor={colors.primary} 
            />
            <Text style={styles.uploadText}>Drag & drop images here or click to browse</Text>
            
            <View style={styles.buttonRow}>
              <CustomButton 
                title="Browse Files" 
                onPress={pickImage}
                style={styles.browseButton}
              />
              <CustomButton 
                title="Take Photo" 
                onPress={takePhoto}
                style={[styles.browseButton, styles.cameraButton]}
              />
            </View>
          </View>
        </View>
        
        {/* Description */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Describe your property in detail..."
            multiline
            numberOfLines={4}
            value={propertyData.description}
            onChangeText={(value) => handleInputChange('description', value)}
          />
        </View>
        
        {/* Daily Rate and Availability */}
        <View style={styles.formRow}>
          <View style={[styles.formGroup, styles.halfWidth]}>
            <Text style={styles.label}>Daily Rate ($) *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter daily rate"
              keyboardType="numeric"
              value={propertyData.price}
              onChangeText={(value) => handleInputChange('price', value)}
            />
          </View>
          
          <View style={[styles.formGroup, styles.halfWidth]}>
            <Text style={styles.label}>Availability *</Text>
            <TouchableOpacity 
              style={styles.selectContainer}
              onPress={() => setShowAvailabilityDropdown(!showAvailabilityDropdown)}
            >
              <TextInput
                style={styles.select}
                placeholder="Select availability"
                value={availabilityOptions.find(option => option.value === propertyData.availability)?.label || ''}
                editable={false}
                pointerEvents="none"
              />
              <View style={styles.arrowContainer}>
                <Text style={styles.arrow}>▼</Text>
              </View>
            </TouchableOpacity>
            
            {/* Dropdown for Availability Options */}
            {showAvailabilityDropdown && (
              <View style={styles.dropdown}>
                {availabilityOptions.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={styles.dropdownItem}
                    onPress={() => {
                      handleInputChange('availability', option.value);
                      setShowAvailabilityDropdown(false);
                    }}
                  >
                    <Text style={styles.dropdownItemText}>{option.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        </View>
        
        {/* Location */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Location *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter property location"
            value={propertyData.location}
            onChangeText={(value) => handleInputChange('location', value)}
          />
        </View>
        
        {/* Submit Button */}
        <CustomButton 
          title="Add Property" 
          onPress={handleSubmit}
          style={styles.submitButton}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    marginTop: 70,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginVertical: 20,
    textAlign: 'center',
    marginTop: 80, // Add extra margin to account for the home button
  },
  formContainer: {
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 20,
    elevation: 5,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
    // Ensure the container can overflow for dropdowns
    overflow: 'visible',
  },
  formGroup: {
    marginBottom: 20,
    // Ensure form groups can overflow for dropdowns
    overflow: 'visible',
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: colors.white,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  selectContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    // Ensure the container can overflow for dropdowns
    overflow: 'visible',
  },
  select: {
    flex: 1,
    padding: 12,
    fontSize: 16,
    color: colors.text,
  },
  arrowContainer: {
    padding: 12,
  },
  arrow: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  dropdown: {
    position: 'absolute',
    // Position dropdown above the input field
    bottom: '100%',
    left: 0,
    right: 0,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    zIndex: 1000,
    maxHeight: 200,
    elevation: 5,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    // Add margin to separate from input field
    marginBottom: 5,
  },
  dropdownItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  dropdownItemText: {
    fontSize: 16,
    color: colors.text,
  },
  imagePreviewContainer: {
    alignItems: 'center',
    marginBottom: 15,
  },
  imagePreview: {
    width: 200,
    height: 150,
    resizeMode: 'cover',
    borderRadius: 8,
  },
  removeImageButton: {
    marginTop: 10,
    padding: 8,
    backgroundColor: colors.danger,
    borderRadius: 5,
  },
  removeImageText: {
    color: colors.white,
    fontWeight: 'bold',
  },
  uploadArea: {
    borderWidth: 2,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#f5eef8',
  },
  uploadText: {
    fontSize: 16,
    color: colors.textSecondary,
    marginVertical: 15,
    textAlign: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 10,
  },
  browseButton: {
    flex: 1,
    marginHorizontal: 5,
  },
  cameraButton: {
    backgroundColor: colors.secondary,
  },
  formRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfWidth: {
    width: '48%',
  },
  submitButton: {
    marginTop: 10,
  },
});

export default AddPropertyScreen;