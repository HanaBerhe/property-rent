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
} from 'react-native';
import { useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { IconButton } from 'react-native-paper';
import colors from '../../themes/colors';
import CustomButton from '../../components/ui/CustomButton';
import { addProperty } from '../../store/slices/propertiesSlice';
import HomeButton from '../../components/ui/HomeButton';

const AddPropertyScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const [showAvailabilityDropdown, setShowAvailabilityDropdown] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState('');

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

  const handleFileSelection = () => {
    // Simulate file selection
    Alert.prompt(
      'Select Image File',
      'Enter the name of the image file you would like to select (e.g., my_property.jpg):',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Select',
          onPress: (fileName) => {
            if (fileName) {
              setSelectedFileName(fileName);
              Alert.alert('File Selected', `You have selected: ${fileName}`);
            } else {
              Alert.alert('No File Selected', 'Please enter a file name.');
            }
          },
        },
      ],
      'plain-text'
    );
  };

  const handleSubmit = () => {
    // Validate form
    if (!propertyData.name || !propertyData.type || !propertyData.price || !propertyData.location) {
      Alert.alert('Missing Information', 'Please fill in all required fields');
      return;
    }

    // Create new property object
    const newProperty = {
      id: Date.now(), // Simple ID generation
      name: propertyData.name,
      owner: 'John Doe', // Would come from user data in real app
      location: propertyData.location,
      type: propertyData.type,
      price: parseFloat(propertyData.price),
      image: 'home', // Default image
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
    setSelectedFileName('');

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
          <View style={styles.uploadArea}>
            <IconButton 
              icon="cloud-upload" 
              size={40} 
              iconColor={colors.primary} 
            />
            <Text style={styles.uploadText}>Drag & drop images here or click to browse</Text>
            
            {/* Display selected file name if available */}
            {selectedFileName ? (
              <View style={styles.fileInfoContainer}>
                <Text style={styles.selectedFileText}>Selected: {selectedFileName}</Text>
                <TouchableOpacity 
                  style={styles.removeFileButton}
                  onPress={() => setSelectedFileName('')}
                >
                  <Text style={styles.removeFileText}>Remove</Text>
                </TouchableOpacity>
              </View>
            ) : null}
            
            <Text style={styles.noteText}>Note: Actual image upload will be implemented in the full version</Text>
            <CustomButton 
              title="Browse Files" 
              onPress={handleFileSelection}
              style={styles.browseButton}
            />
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
  fileInfoContainer: {
    alignItems: 'center',
    marginBottom: 10,
    padding: 10,
    backgroundColor: '#f0f0f0', // Using a light gray instead of undefined lightBackground
    borderRadius: 5,
    width: '100%',
  },
  selectedFileText: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 5,
  },
  removeFileButton: {
    padding: 5,
    backgroundColor: colors.danger,
    borderRadius: 3,
  },
  removeFileText: {
    color: colors.white,
    fontSize: 12,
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
  noteText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontStyle: 'italic',
    marginBottom: 15,
    textAlign: 'center',
  },
  browseButton: {
    minWidth: 120,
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