import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { IconButton } from 'react-native-paper';
import colors from '../../themes/colors';
import CustomButton from '../../components/ui/CustomButton';

const RentalFormScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { property } = route.params || {};

  const [rentalData, setRentalData] = useState({
    name: '',
    phone: '',
    email: '',
    startDate: '',
    endDate: '',
    purpose: '',
    specialRequests: '',
  });

  const handleInputChange = (field, value) => {
    setRentalData({
      ...rentalData,
      [field]: value,
    });
  };

  const handleRentSubmit = () => {
    // Validate required fields
    if (!rentalData.name || !rentalData.phone || !rentalData.email || !rentalData.startDate || !rentalData.endDate) {
      Alert.alert('Validation Error', 'Please fill in all required fields.');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(rentalData.email)) {
      Alert.alert('Validation Error', 'Please enter a valid email address.');
      return;
    }

    // Validate phone number format (simple validation)
    const phoneRegex = /^[0-9+\-\s()]{10,}$/;
    if (!phoneRegex.test(rentalData.phone)) {
      Alert.alert('Validation Error', 'Please enter a valid phone number.');
      return;
    }

    // Validate dates
    const start = new Date(rentalData.startDate);
    const end = new Date(rentalData.endDate);
    if (start >= end) {
      Alert.alert('Validation Error', 'End date must be after start date.');
      return;
    }

    // Calculate rental period and total cost
    const timeDiff = end.getTime() - start.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    const totalCost = daysDiff * property.price;

    // Show confirmation alert
    Alert.alert(
      'Confirm Rental Request',
      `You are requesting to rent "${property.name}" from ${rentalData.startDate} to ${rentalData.endDate} (${daysDiff} days)

Total Cost: $${totalCost.toFixed(2)}

Do you want to proceed?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Confirm',
          onPress: () => {
            // Here you would typically make an API call to submit the rental request
            console.log('Rental request submitted:', {
              property: property,
              renter: rentalData,
              startDate: rentalData.startDate,
              endDate: rentalData.endDate,
              totalCost: totalCost,
            });

            Alert.alert(
              'Rental Request Submitted',
              `Your rental request for "${property.name}" has been submitted successfully. The owner will contact you shortly.`,
              [
                {
                  text: 'OK',
                  onPress: () => navigation.goBack(), // Navigate back to property details
                }
              ]
            );
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* Back Button */}
      <TouchableOpacity 
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <IconButton 
          icon="arrow-left" 
          size={24} 
          iconColor={colors.white} 
        />
      </TouchableOpacity>
      
      {/* Screen Header */}
      <Text style={styles.header}>Rental Request for {property?.name}</Text>
      
      {/* Rental Form */}
      <View style={styles.formContainer}>
        {/* Renter Information */}
        <Text style={styles.sectionTitle}>Your Information</Text>
        
        <View style={styles.formGroup}>
          <Text style={styles.label}>Full Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your full name"
            value={rentalData.name}
            onChangeText={(value) => handleInputChange('name', value)}
          />
        </View>
        
        <View style={styles.formGroup}>
          <Text style={styles.label}>Phone Number *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your phone number"
            keyboardType="phone-pad"
            value={rentalData.phone}
            onChangeText={(value) => handleInputChange('phone', value)}
          />
        </View>
        
        <View style={styles.formGroup}>
          <Text style={styles.label}>Email Address *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your email address"
            keyboardType="email-address"
            autoCapitalize="none"
            value={rentalData.email}
            onChangeText={(value) => handleInputChange('email', value)}
          />
        </View>
        
        {/* Rental Period */}
        <Text style={styles.sectionTitle}>Rental Period</Text>
        
        <View style={styles.formRow}>
          <View style={[styles.formGroup, styles.halfWidth]}>
            <Text style={styles.label}>Start Date *</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              value={rentalData.startDate}
              onChangeText={(value) => handleInputChange('startDate', value)}
              placeholderTextColor={colors.textSecondary}
            />
          </View>
          
          <View style={[styles.formGroup, styles.halfWidth]}>
            <Text style={styles.label}>End Date *</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              value={rentalData.endDate}
              onChangeText={(value) => handleInputChange('endDate', value)}
              placeholderTextColor={colors.textSecondary}
            />
          </View>
        </View>
        
        {/* Additional Information */}
        <Text style={styles.sectionTitle}>Additional Information</Text>
        
        <View style={styles.formGroup}>
          <Text style={styles.label}>Purpose of Rental</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Describe the purpose of renting this property"
            multiline
            numberOfLines={3}
            value={rentalData.purpose}
            onChangeText={(value) => handleInputChange('purpose', value)}
          />
        </View>
        
        <View style={styles.formGroup}>
          <Text style={styles.label}>Special Requests</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Any special requests or requirements"
            multiline
            numberOfLines={3}
            value={rentalData.specialRequests}
            onChangeText={(value) => handleInputChange('specialRequests', value)}
          />
        </View>
        
        {/* Submit Button */}
        <CustomButton 
          title="Submit Rental Request" 
          onPress={handleRentSubmit}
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
  },
  backButton: {
    position: 'absolute',
    top: 40,
    left: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 20,
    zIndex: 100,
  },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
    padding: 20,
    paddingTop: 80,
    textAlign: 'center',
  },
  formContainer: {
    padding: 20,
    backgroundColor: colors.white,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -30,
    elevation: 10,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: 20,
    marginBottom: 15,
  },
  formGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.inputBackground,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  formRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfWidth: {
    width: '48%',
  },
  submitButton: {
    backgroundColor: colors.primary,
    marginTop: 30,
    marginBottom: 20,
  },
});

export default RentalFormScreen;