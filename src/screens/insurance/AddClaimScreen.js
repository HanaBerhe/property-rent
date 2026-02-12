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
import { useNavigation, useRoute } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../themes';
import { supabase } from '../../api/supabase/client';

const AddClaimScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { policyId, equipmentId } = route.params;
  const { userInfo } = useSelector(state => state.user);
  
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    incident_date: '',
    incident_location: '',
    description: '',
    claim_amount: '',
    incident_type: 'accident',
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.description || !formData.claim_amount || !formData.incident_date) {
      Alert.alert('Validation Error', 'Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);

      const claimData = {
        policy_id: policyId,
        equipment_id: equipmentId,
        claimant_id: userInfo.id,
        claim_number: `CLM-${Date.now()}`,
        claim_date: new Date().toISOString().split('T')[0],
        ...formData,
        claim_amount: parseFloat(formData.claim_amount),
        status: 'submitted',
      };

      const { error } = await supabase
        .from('insurance_claims')
        .insert([claimData]);

      if (error) throw error;

      Alert.alert('Success', 'Insurance claim submitted successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      console.error('Submit claim error:', error);
      Alert.alert('Error', 'Failed to submit claim');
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
            <Text style={styles.headerTitle}>Submit Claim</Text>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Incident Details</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Incident Date *</Text>
            <TextInput
              style={styles.input}
              value={formData.incident_date}
              onChangeText={(value) => handleInputChange('incident_date', value)}
              placeholder="YYYY-MM-DD"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Incident Location</Text>
            <TextInput
              style={styles.input}
              value={formData.incident_location}
              onChangeText={(value) => handleInputChange('incident_location', value)}
              placeholder="Enter incident location"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Incident Type</Text>
            <View style={styles.typeSelector}>
              {['accident', 'theft', 'damage', 'breakdown'].map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[styles.typeButton, formData.incident_type === type && styles.typeButtonActive]}
                  onPress={() => handleInputChange('incident_type', type)}
                >
                  <Text style={[styles.typeText, formData.incident_type === type && styles.typeTextActive]}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Description *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.description}
              onChangeText={(value) => handleInputChange('description', value)}
              placeholder="Describe the incident in detail..."
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Claim Amount (ETB) *</Text>
            <TextInput
              style={styles.input}
              value={formData.claim_amount}
              onChangeText={(value) => handleInputChange('claim_amount', value)}
              placeholder="Enter claim amount"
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
                <MaterialCommunityIcons name="send" size={24} color="white" />
                <Text style={styles.submitButtonText}>Submit Claim</Text>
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
  header: { height: Platform.OS === 'ios' ? 100 : 80, ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1 }, android: { elevation: 4 } }) },
  headerGradient: { flex: 1, justifyContent: 'flex-end', paddingBottom: 10 },
  headerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: 'white' },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  scrollView: { flex: 1, padding: 16 },
  section: { backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 16, elevation: 2 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 16 },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, padding: 12, fontSize: 14, backgroundColor: '#FAFAFA' },
  textArea: { minHeight: 120 },
  typeSelector: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typeButton: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, backgroundColor: '#F5F5F5', borderWidth: 1, borderColor: '#E0E0E0' },
  typeButtonActive: { backgroundColor: '#FF9800', borderColor: '#FF9800' },
  typeText: { fontSize: 14, color: '#666', fontWeight: '600' },
  typeTextActive: { color: 'white' },
  submitButton: { borderRadius: 12, overflow: 'hidden', elevation: 4, marginBottom: 16 },
  submitButtonGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 16, gap: 12 },
  submitButtonText: { fontSize: 16, fontWeight: 'bold', color: 'white' },
});

export default AddClaimScreen;
