import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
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

  const handleSubmit = () => {
    // Validate form
    if (!propertyData.name || !propertyData.type || !propertyData.price || !propertyData.location) {
      alert('Please fill in all required fields');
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

    // Show success message and navigate back
    alert('Property added successfully! It will be reviewed by our team.');
    navigation.goBack();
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
          <View style={styles.selectContainer}>
            <TextInput
              style={styles.select}
              placeholder="Select property type"
              value={propertyData.type}
              onChangeText={(value) => handleInputChange('type', value)}
            />
          </View>
        </View>
        
        {/* Upload Area */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Upload Images</Text>
          <View 
            style={styles.uploadArea}
            onPress={() => alert('In a real app, this would open a file picker for image uploads.')}
          >
            <IconButton 
              icon="cloud-upload" 
              size={40} 
              iconColor={colors.primary} 
            />
            <Text style={styles.uploadText}>Drag & drop images here or click to browse</Text>
            <CustomButton 
              title="Browse Files" 
              onPress={() => alert('In a real app, this would open a file picker for image uploads.')}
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
            <View style={styles.selectContainer}>
              <TextInput
                style={styles.select}
                placeholder="Select availability"
                value={propertyData.availability}
                onChangeText={(value) => handleInputChange('availability', value)}
              />
            </View>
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
  },
  formGroup: {
    marginBottom: 20,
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
  },
  select: {
    padding: 12,
    fontSize: 16,
    color: colors.text,
  },
  uploadArea: {
    borderWidth: 2,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    borderRadius: 10,
    padding: 30,
    alignItems: 'center',
    backgroundColor: '#f5eef8',
  },
  uploadText: {
    fontSize: 16,
    color: colors.textSecondary,
    marginVertical: 15,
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