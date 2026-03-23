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

const AddPerformanceScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { equipmentId } = route.params;
  const { userInfo } = useSelector(state => state.user);
  
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    record_date: new Date().toISOString().split('T')[0],
    hours_used: '',
    fuel_consumed: '',
    fuel_cost: '',
    distance_traveled: '',
    work_location: '',
    project_name: '',
    operator_name: '',
    efficiency_rating: 3,
    work_type: '',
    equipment_condition: 'good',
    notes: '',
  });

  const conditions = ['excellent', 'good', 'fair', 'poor'];

  const handleSubmit = async () => {
    if (!formData.hours_used) {
      Alert.alert('Error', 'Please enter hours used');
      return;
    }

    try {
      setLoading(true);

      const { error } = await supabase
        .from('performance_records')
        .insert([{
          equipment_id: equipmentId,
          vendor_id: userInfo.id,
          record_date: formData.record_date,
          hours_used: parseFloat(formData.hours_used),
          fuel_consumed: formData.fuel_consumed ? parseFloat(formData.fuel_consumed) : null,
          fuel_cost: formData.fuel_cost ? parseFloat(formData.fuel_cost) : null,
          distance_traveled: formData.distance_traveled ? parseFloat(formData.distance_traveled) : null,
          work_location: formData.work_location,
          project_name: formData.project_name,
          operator_name: formData.operator_name,
          efficiency_rating: formData.efficiency_rating,
          work_type: formData.work_type,
          equipment_condition: formData.equipment_condition,
          notes: formData.notes,
        }]);

      if (error) throw error;

      Alert.alert('Success', 'Performance record added successfully', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      console.error('Add performance error:', error);
      Alert.alert('Error', 'Failed to add performance record');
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
            <Text style={styles.headerTitle}>Add Performance</Text>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      <ScrollView style={styles.scrollView}>
        <View style={styles.formCard}>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Record Date *</Text>
            <TextInput
              style={styles.input}
              value={formData.record_date}
              onChangeText={(text) => setFormData({ ...formData, record_date: text })}
              placeholder="YYYY-MM-DD"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Hours Used *</Text>
            <TextInput
              style={styles.input}
              value={formData.hours_used}
              onChangeText={(text) => setFormData({ ...formData, hours_used: text })}
              placeholder="0.0"
              keyboardType="decimal-pad"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Fuel Consumed (Liters)</Text>
            <TextInput
              style={styles.input}
              value={formData.fuel_consumed}
              onChangeText={(text) => setFormData({ ...formData, fuel_consumed: text })}
              placeholder="0.0"
              keyboardType="decimal-pad"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Fuel Cost (ETB)</Text>
            <TextInput
              style={styles.input}
              value={formData.fuel_cost}
              onChangeText={(text) => setFormData({ ...formData, fuel_cost: text })}
              placeholder="0.00"
              keyboardType="decimal-pad"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Distance Traveled (KM)</Text>
            <TextInput
              style={styles.input}
              value={formData.distance_traveled}
              onChangeText={(text) => setFormData({ ...formData, distance_traveled: text })}
              placeholder="0.0"
              keyboardType="decimal-pad"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Work Location</Text>
            <TextInput
              style={styles.input}
              value={formData.work_location}
              onChangeText={(text) => setFormData({ ...formData, work_location: text })}
              placeholder="Site or location name"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Project Name</Text>
            <TextInput
              style={styles.input}
              value={formData.project_name}
              onChangeText={(text) => setFormData({ ...formData, project_name: text })}
              placeholder="Project name"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Operator Name</Text>
            <TextInput
              style={styles.input}
              value={formData.operator_name}
              onChangeText={(text) => setFormData({ ...formData, operator_name: text })}
              placeholder="Operator name"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Work Type</Text>
            <TextInput
              style={styles.input}
              value={formData.work_type}
              onChangeText={(text) => setFormData({ ...formData, work_type: text })}
              placeholder="e.g., excavation, hauling, lifting"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Efficiency Rating</Text>
            <View style={styles.ratingContainer}>
              {[1, 2, 3, 4, 5].map((rating) => (
                <TouchableOpacity
                  key={rating}
                  onPress={() => setFormData({ ...formData, efficiency_rating: rating })}
                >
                  <MaterialCommunityIcons
                    name={rating <= formData.efficiency_rating ? 'star' : 'star-outline'}
                    size={32}
                    color="#FF9800"
                  />
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Equipment Condition</Text>
            <View style={styles.chipContainer}>
              {conditions.map((condition) => (
                <TouchableOpacity
                  key={condition}
                  style={[styles.chip, formData.equipment_condition === condition && styles.chipSelected]}
                  onPress={() => setFormData({ ...formData, equipment_condition: condition })}
                >
                  <Text style={[styles.chipText, formData.equipment_condition === condition && styles.chipTextSelected]}>
                    {condition.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Notes</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.notes}
              onChangeText={(text) => setFormData({ ...formData, notes: text })}
              placeholder="Any additional notes or observations"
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
              <Text style={styles.submitButtonText}>Save Performance Record</Text>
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
  ratingContainer: { flexDirection: 'row', gap: 8 },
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

export default AddPerformanceScreen;
