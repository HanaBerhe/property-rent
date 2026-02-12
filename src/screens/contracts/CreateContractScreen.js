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
  ActivityIndicator,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../themes';
import { supabase } from '../../api/supabase/client';

const CreateContractScreen = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector(state => state.user);
  
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    lessee_company_name: '',
    machinery_type: '',
    plate_number: '',
    engine_number: '',
    start_date: '',
    end_date: '',
    total_amount: '',
    payment_terms: 'Monthly',
    withholding_tax_percent: '3',
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    // Validation
    const requiredFields = ['lessee_company_name', 'machinery_type', 'start_date', 'end_date', 'total_amount'];
    const emptyFields = requiredFields.filter(field => !formData[field]);
    
    if (emptyFields.length > 0) {
      Alert.alert('Validation Error', 'Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);

      const contractData = {
        lessor_id: userInfo.id,
        lessee_id: userInfo.id, // In real app, select from users
        equipment_id: null, // In real app, select from equipment
        ...formData,
        total_amount: parseFloat(formData.total_amount),
        withholding_tax_percent: parseFloat(formData.withholding_tax_percent),
        status: 'draft',
        contract_number: `CNT-${Date.now()}`,
      };

      const { error } = await supabase
        .from('contracts')
        .insert([contractData]);

      if (error) throw error;

      Alert.alert('Success', 'Contract created successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      console.error('Create contract error:', error);
      Alert.alert('Error', 'Failed to create contract');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <LinearGradient colors={['#263238', '#37474F']} style={styles.headerGradient}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <MaterialCommunityIcons name="arrow-left" size={24} color="white" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Create Contract</Text>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contract Details</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Lessee Company Name *</Text>
            <TextInput
              style={styles.input}
              value={formData.lessee_company_name}
              onChangeText={(value) => handleInputChange('lessee_company_name', value)}
              placeholder="Enter lessee company name"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Machinery Type *</Text>
            <TextInput
              style={styles.input}
              value={formData.machinery_type}
              onChangeText={(value) => handleInputChange('machinery_type', value)}
              placeholder="Enter machinery type"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Plate Number</Text>
            <TextInput
              style={styles.input}
              value={formData.plate_number}
              onChangeText={(value) => handleInputChange('plate_number', value)}
              placeholder="Enter plate number"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Engine Number</Text>
            <TextInput
              style={styles.input}
              value={formData.engine_number}
              onChangeText={(value) => handleInputChange('engine_number', value)}
              placeholder="Enter engine number"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contract Period</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Start Date *</Text>
            <TextInput
              style={styles.input}
              value={formData.start_date}
              onChangeText={(value) => handleInputChange('start_date', value)}
              placeholder="YYYY-MM-DD"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>End Date *</Text>
            <TextInput
              style={styles.input}
              value={formData.end_date}
              onChangeText={(value) => handleInputChange('end_date', value)}
              placeholder="YYYY-MM-DD"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Financial Details</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Total Amount (ETB) *</Text>
            <TextInput
              style={styles.input}
              value={formData.total_amount}
              onChangeText={(value) => handleInputChange('total_amount', value)}
              placeholder="Enter total amount"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Payment Terms</Text>
            <TextInput
              style={styles.input}
              value={formData.payment_terms}
              onChangeText={(value) => handleInputChange('payment_terms', value)}
              placeholder="Enter payment terms"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Withholding Tax (%)</Text>
            <TextInput
              style={styles.input}
              value={formData.withholding_tax_percent}
              onChangeText={(value) => handleInputChange('withholding_tax_percent', value)}
              placeholder="Enter tax percentage"
              keyboardType="numeric"
            />
          </View>
        </View>

        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSubmit}
          disabled={loading}
        >
          <LinearGradient colors={['#FF9800', '#F57C00']} style={styles.submitButtonGradient}>
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <MaterialCommunityIcons name="check" size={24} color="white" />
                <Text style={styles.submitButtonText}>Create Contract</Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  header: {
    height: Platform.OS === 'ios' ? 100 : 80,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1 },
      android: { elevation: 4 },
    }),
  },
  headerGradient: { flex: 1, justifyContent: 'flex-end', paddingBottom: 10 },
  headerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: 'white' },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  scrollView: { flex: 1, padding: 16 },
  section: { backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 16, elevation: 2 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 16 },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    backgroundColor: '#FAFAFA',
  },
  submitButton: { borderRadius: 12, overflow: 'hidden', elevation: 4, marginBottom: 16 },
  submitButtonGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 16, gap: 12 },
  submitButtonText: { fontSize: 16, fontWeight: 'bold', color: 'white' },
});

export default CreateContractScreen;
