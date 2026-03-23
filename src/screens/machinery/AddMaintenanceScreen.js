import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Platform,
  Alert,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation, useRoute } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../themes';
import { supabase } from '../../api/supabase/client';

const AddMaintenanceScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { equipmentId } = route.params;
  const { userInfo } = useSelector(state => state.user);
  
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    maintenance_date: new Date().toISOString().split('T')[0],
    maintenance_type: 'routine',
    description: '',
    cost: '',
    performed_by: '',
    technician_name: '',
    condition_before: 'good',
    condition_after: 'good',
    notes: '',
  });

  const maintenanceTypes = ['routine', 'repair', 'inspection', 'emergency', 'preventive'];
  const conditions = ['excellent', 'good', 'fair', 'poor'];

  const handleSubmit = async () => {
    if (!formData.description.trim()) {
      Alert.alert('Error', 'Please enter maintenance description');
      return;
    }

    try {
      setLoading(true);

      const { error } = await supabase
        .from('maintenance_records')
        .insert([{
          equipment_id: equipmentId,
          vendor_id: userInfo.id,
          maintenance_date: formData.maintenance_date,
          maintenance_type: formData.maintenance_type,
          description: formData.description,
          cost: formData.cost ? parseFloat(formData.cost) : null,
          performed_by: formData.performed_by,
          technician_name: formData.technician_name,
          condition_before: formData.condition_before,
          condition_after: formData.condition_after,
          notes: formData.notes,
          status: 'completed',
        }]);

      if (error) throw error;

      Alert.alert('Success', 'Maintenance record added successfully', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      console.error('Add maintenance error:', error);
      Alert.alert('Error', 'Failed to add maintenance record');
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
            <Text style={styles.headerTitle}>Add Maintenance</Text>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      <ScrollView style={styles.scrollView}>
        <View style={styles.formCard}>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Maintenance Date *</Text>
            <TextInput
              style={styles.input}
              value={formData.maintenance_date}
              onChangeText={(text) => setFormData({ ...formData, maintenance_date: text })}
              placeholder="YYYY-MM-DD"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Maintenance Type *</Text>
            <View style={styles.chipContainer}>
              {maintenanceTypes.map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[styles.chip, formData.maintenance_type === type && styles.chipSelected]}
                  onPress={() => setFormData({ ...formData, maintenance_type: type })}
                >
                  <Text style={[styles.chipText, formData.maintenance_type === type && styles.chipTextSelected]}>
                    {type.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Description *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.description}
              onChangeText={(text) => setFormData({ ...formData, description: text })}
              placeholder="Describe the maintenance work performed"
              multiline
              numberOfLines={4}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Cost (ETB)</Text>
            <TextInput
              style={styles.input}
              value={formData.cost}
              onChangeText={(text) => setFormData({ ...formData, cost: text })}
              placeholder="0.00"
              keyboardType="decimal-pad"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Performed By</Text>
            <TextInput
              style={styles.input}
              value={formData.performed_by}
              onChangeText={(text) => setFormData({ ...formData, performed_by: text })}
              placeholder="Company or person name"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Technician Name</Text>
            <TextInput
              style={styles.input}
              value={formData.technician_name}
              onChangeText={(text) => setFormData({ ...formData, technician_name: text })}
              placeholder="Technician name"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Condition Before</Text>
            <View style={styles.chipContainer}>
              {conditions.map((condition) => (
                <TouchableOpacity
                  key={condition}
                  style={[styles.chip, formData.condition_before === condition && styles.chipSelected]}
                  onPress={() => setFormData({ ...formData, condition_before: condition })}
                >
                  <Text style={[styles.chipText, formData.condition_before === condition && styles.chipTextSelected]}>
                    {condition.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Condition After</Text>
            <View style={styles.chipContainer}>
              {conditions.map((condition) => (
                <TouchableOpacity
                  key={condition}
                  style={[styles.chip, formData.condition_after === condition && styles.chipSelected]}
                  onPress={() => setFormData({ ...formData, condition_after: condition })}
                >
                  <Text style={[styles.chipText, formData.condition_after === condition && styles.chipTextSelected]}>
                    {condition.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Additional Notes</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.notes}
              onChangeText={(text) => setFormData({ ...formData, notes: text })}
              placeholder="Any additional notes or recommendations"
              multiline
              numberOfLines={3}
            />
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
              <MaterialCommunityIcons name="check" size={20} color="white" />
              <Text style={styles.submitButtonText}>Save Maintenance Record</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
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
  scrollView: { flex: 1 },
  formCard: { backgroundColor: 'white', margin: 16, borderRadius: 12, padding: 16, elevation: 2 },
  formGroup: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: '#333', backgroundColor: '#FAFAFA' },
  textArea: { height: 80, textAlignVertical: 'top' },
  chipContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#E0E0E0', backgroundColor: 'white' },
  chipSelected: { backgroundColor: '#FF9800', borderColor: '#FF9800' },
  chipText: { fontSize: 12, fontWeight: '600', color: colors.gray },
  chipTextSelected: { color: 'white' },
  footer: { padding: 16, backgroundColor: 'white', borderTopWidth: 1, borderTopColor: '#E0E0E0' },
  submitButton: { flexDirection: 'row', backgroundColor: '#FF9800', paddingVertical: 14, borderRadius: 12, justifyContent: 'center', alignItems: 'center', gap: 8, elevation: 2 },
  submitButtonDisabled: { opacity: 0.6 },
  submitButtonText: { fontSize: 16, fontWeight: '600', color: 'white' },
});

export default AddMaintenanceScreen;
