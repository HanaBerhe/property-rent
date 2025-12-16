import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { IconButton } from 'react-native-paper';
import colors from '../../themes/colors';
import { addContract } from '../../store/slices/contractsSlice';
import { isLessor } from '../../utils/roleUtils';

const CreateContractScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { userInfo } = useSelector(state => state.user);

  // Form state
  const [formData, setFormData] = useState({
    lesseeCompanyName: '',
    lessorCompanyName: userInfo?.companyName || '',
    lesseeRepName: '',
    lessorRepName: userInfo?.fullName || '',
    machineryType: '',
    plateNumber: '',
    engineNumber: '',
    insuranceStatus: 'Active',
    replacementMachinery: '',
    totalContractAmount: '',
    monthlyPaymentTerms: 'Monthly',
    withholdingTaxPercent: '3',
    performanceSheetPaymentBasis: 'Hours Used',
    startDate: '',
    endDate: '',
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = () => {
    // Validation
    const requiredFields = [
      'lesseeCompanyName', 'lesseeRepName', 'machineryType', 
      'plateNumber', 'engineNumber', 'totalContractAmount',
      'startDate', 'endDate'
    ];

    const emptyFields = requiredFields.filter(field => !formData[field]);
    
    if (emptyFields.length > 0) {
      Alert.alert('Validation Error', `Please fill in all required fields: ${emptyFields.join(', ')}`);
      return;
    }

    // Convert numeric fields
    const contractData = {
      ...formData,
      id: Date.now(), // Simple ID generation
      totalContractAmount: parseFloat(formData.totalContractAmount),
      withholdingTaxPercent: parseFloat(formData.withholdingTaxPercent),
      dateOfAgreement: new Date().toISOString().split('T')[0],
      status: 'pending_signature',
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
    };

    dispatch(addContract(contractData));
    Alert.alert('Success', 'Contract created successfully!', [
      { text: 'OK', onPress: () => navigation.goBack() }
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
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
        <Text style={styles.headerTitle}>Create New Contract</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Form */}
      <View style={styles.form}>
        {/* Parties Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Parties Information</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Lessee Company Name *</Text>
            <TextInput
              style={styles.input}
              value={formData.lesseeCompanyName}
              onChangeText={(value) => handleInputChange('lesseeCompanyName', value)}
              placeholder="Enter lessee company name"
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Lessor Company Name</Text>
            <TextInput
              style={styles.input}
              value={formData.lessorCompanyName}
              onChangeText={(value) => handleInputChange('lessorCompanyName', value)}
              placeholder="Enter lessor company name"
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Lessee Representative *</Text>
            <TextInput
              style={styles.input}
              value={formData.lesseeRepName}
              onChangeText={(value) => handleInputChange('lesseeRepName', value)}
              placeholder="Enter lessee representative name"
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Lessor Representative</Text>
            <TextInput
              style={styles.input}
              value={formData.lessorRepName}
              onChangeText={(value) => handleInputChange('lessorRepName', value)}
              placeholder="Enter lessor representative name"
            />
          </View>
        </View>

        {/* Machinery Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Machinery Information</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Machinery Type *</Text>
            <TextInput
              style={styles.input}
              value={formData.machineryType}
              onChangeText={(value) => handleInputChange('machineryType', value)}
              placeholder="Enter machinery type"
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Plate Number *</Text>
            <TextInput
              style={styles.input}
              value={formData.plateNumber}
              onChangeText={(value) => handleInputChange('plateNumber', value)}
              placeholder="Enter plate number"
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Engine Number *</Text>
            <TextInput
              style={styles.input}
              value={formData.engineNumber}
              onChangeText={(value) => handleInputChange('engineNumber', value)}
              placeholder="Enter engine number"
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Insurance Status</Text>
            <TextInput
              style={styles.input}
              value={formData.insuranceStatus}
              onChangeText={(value) => handleInputChange('insuranceStatus', value)}
              placeholder="Enter insurance status"
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Replacement Machinery</Text>
            <TextInput
              style={styles.input}
              value={formData.replacementMachinery}
              onChangeText={(value) => handleInputChange('replacementMachinery', value)}
              placeholder="Enter replacement machinery details"
            />
          </View>
        </View>

        {/* Financial Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Financial Details</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Total Contract Amount (ETB) *</Text>
            <TextInput
              style={styles.input}
              value={formData.totalContractAmount}
              onChangeText={(value) => handleInputChange('totalContractAmount', value)}
              placeholder="Enter total contract amount"
              keyboardType="numeric"
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Monthly Payment Terms</Text>
            <TextInput
              style={styles.input}
              value={formData.monthlyPaymentTerms}
              onChangeText={(value) => handleInputChange('monthlyPaymentTerms', value)}
              placeholder="Enter payment terms"
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Withholding Tax (%)</Text>
            <TextInput
              style={styles.input}
              value={formData.withholdingTaxPercent}
              onChangeText={(value) => handleInputChange('withholdingTaxPercent', value)}
              placeholder="Enter withholding tax percentage"
              keyboardType="numeric"
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Performance Sheet Basis</Text>
            <TextInput
              style={styles.input}
              value={formData.performanceSheetPaymentBasis}
              onChangeText={(value) => handleInputChange('performanceSheetPaymentBasis', value)}
              placeholder="Enter performance sheet basis"
            />
          </View>
        </View>

        {/* Contract Period */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contract Period</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Start Date *</Text>
            <TextInput
              style={styles.input}
              value={formData.startDate}
              onChangeText={(value) => handleInputChange('startDate', value)}
              placeholder="YYYY-MM-DD"
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>End Date *</Text>
            <TextInput
              style={styles.input}
              value={formData.endDate}
              onChangeText={(value) => handleInputChange('endDate', value)}
              placeholder="YYYY-MM-DD"
            />
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity 
          style={styles.submitButton}
          onPress={handleSubmit}
        >
          <Text style={styles.submitButtonText}>Create Contract</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: colors.primary,
  },
  backButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.white,
  },
  placeholder: {
    width: 40,
  },
  form: {
    padding: 20,
  },
  section: {
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
    elevation: 2,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 15,
  },
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fafafa',
  },
  submitButton: {
    backgroundColor: colors.primary,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginVertical: 20,
  },
  submitButtonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default CreateContractScreen;