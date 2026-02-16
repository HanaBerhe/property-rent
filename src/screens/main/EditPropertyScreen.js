import React, { useState, useEffect } from 'react';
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
  Switch,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { IconButton } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';

import { updateEquipment, deleteEquipment } from '../../api/supabase/equipment.service';
import colors from '../../themes/colors';
import CustomButton from '../../components/ui/CustomButton';

const EditPropertyScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { equipment } = route.params;

  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [formData, setFormData] = useState({
    title: equipment.title || '',
    description: equipment.description || '',
    pricePerDay: equipment.price_per_day?.toString() || '',
    pricePerWeek: equipment.price_per_week?.toString() || '',
    pricePerMonth: equipment.price_per_month?.toString() || '',
    securityDeposit: equipment.security_deposit?.toString() || '',
    brand: equipment.brand || '',
    model: equipment.model || '',
    year: equipment.year?.toString() || '',
    condition: equipment.condition || 'good',
    withDriver: equipment.with_driver || false,
    driverCostPerDay: equipment.driver_cost_per_day?.toString() || '',
    isAvailable: equipment.is_available !== undefined ? equipment.is_available : true,
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    // Validation
    if (!formData.title.trim()) {
      Alert.alert('Missing Field', 'Please enter a title');
      return;
    }

    if (!formData.pricePerDay || parseFloat(formData.pricePerDay) <= 0) {
      Alert.alert('Invalid Price', 'Please enter a valid daily rate');
      return;
    }

    if (formData.withDriver && (!formData.driverCostPerDay || parseFloat(formData.driverCostPerDay) <= 0)) {
      Alert.alert('Missing Field', 'Please enter driver cost per day');
      return;
    }

    setLoading(true);

    try {
      const updates = {
        title: formData.title.trim(),
        description: formData.description.trim() || null,
        price_per_day: parseFloat(formData.pricePerDay),
        price_per_week: formData.pricePerWeek ? parseFloat(formData.pricePerWeek) : null,
        price_per_month: formData.pricePerMonth ? parseFloat(formData.pricePerMonth) : null,
        security_deposit: formData.securityDeposit ? parseFloat(formData.securityDeposit) : 0,
        brand: formData.brand.trim() || null,
        model: formData.model.trim() || null,
        year: formData.year ? parseInt(formData.year) : null,
        condition: formData.condition,
        with_driver: formData.withDriver,
        driver_cost_per_day: formData.withDriver && formData.driverCostPerDay 
          ? parseFloat(formData.driverCostPerDay) 
          : 0,
        is_available: formData.isAvailable,
      };

      const result = await updateEquipment(equipment.id, updates);

      if (result.success) {
        Alert.alert('Success', 'Equipment updated successfully', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      } else {
        throw new Error(result.error || 'Failed to update equipment');
      }
    } catch (error) {
      console.error('Update error:', error);
      Alert.alert('Error', error.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Equipment',
      'Are you sure you want to delete this equipment? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            const result = await deleteEquipment(equipment.id);

            if (result.success) {
              Alert.alert('Deleted', 'Equipment deleted successfully', [
                { text: 'OK', onPress: () => navigation.navigate('PropertiesTab') }
              ]);
            } else {
              Alert.alert('Error', result.error || 'Failed to delete equipment');
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  const handlePause = async () => {
    const newStatus = !formData.isAvailable;
    setFormData(prev => ({ ...prev, isAvailable: newStatus }));
    
    const result = await updateEquipment(equipment.id, { is_available: newStatus });
    
    if (result.success) {
      Alert.alert(
        'Success',
        `Equipment ${newStatus ? 'activated' : 'paused'} successfully`
      );
    } else {
      // Revert on error
      setFormData(prev => ({ ...prev, isAvailable: !newStatus }));
      Alert.alert('Error', result.error || 'Failed to update status');
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <LinearGradient
          colors={['#263238', '#37474F']}
          style={styles.headerGradient}
        >
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <IconButton icon="arrow-left" size={24} iconColor="white" />
            </TouchableOpacity>
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>Edit Equipment</Text>
              <Text style={styles.headerSubtitle}>Update listing details</Text>
            </View>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.formCard}>
          
          {/* Availability Toggle */}
          <View style={styles.availabilitySection}>
            <View style={styles.availabilityHeader}>
              <View>
                <Text style={styles.availabilityTitle}>
                  {formData.isAvailable ? 'Available for Rent' : 'Paused'}
                </Text>
                <Text style={styles.availabilitySubtitle}>
                  {formData.isAvailable 
                    ? 'Customers can book this equipment' 
                    : 'Hidden from search results'}
                </Text>
              </View>
              <Switch
                value={formData.isAvailable}
                onValueChange={handlePause}
                trackColor={{ false: '#ccc', true: '#FF9800' }}
                thumbColor={formData.isAvailable ? '#FFF' : '#f4f3f4'}
              />
            </View>
          </View>

          <View style={styles.sectionSeparator} />

          {/* Basic Information */}
          <Text style={styles.sectionHeader}>Basic Information</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Title <Text style={{ color: '#F44336' }}>*</Text></Text>
            <TextInput
              style={styles.input}
              placeholder="Equipment title"
              value={formData.title}
              onChangeText={(value) => handleInputChange('title', value)}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Describe your equipment..."
              multiline
              numberOfLines={4}
              value={formData.description}
              onChangeText={(value) => handleInputChange('description', value)}
            />
          </View>

          {/* Pricing */}
          <View style={styles.sectionSeparator} />
          <Text style={styles.sectionHeader}>Pricing</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Daily Rate (ETB) <Text style={{ color: '#F44336' }}>*</Text></Text>
            <TextInput
              style={styles.input}
              placeholder="0.00"
              keyboardType="numeric"
              value={formData.pricePerDay}
              onChangeText={(value) => handleInputChange('pricePerDay', value)}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Weekly Rate (ETB)</Text>
            <TextInput
              style={styles.input}
              placeholder="0.00"
              keyboardType="numeric"
              value={formData.pricePerWeek}
              onChangeText={(value) => handleInputChange('pricePerWeek', value)}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Monthly Rate (ETB)</Text>
            <TextInput
              style={styles.input}
              placeholder="0.00"
              keyboardType="numeric"
              value={formData.pricePerMonth}
              onChangeText={(value) => handleInputChange('pricePerMonth', value)}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Security Deposit (ETB)</Text>
            <TextInput
              style={styles.input}
              placeholder="0.00"
              keyboardType="numeric"
              value={formData.securityDeposit}
              onChangeText={(value) => handleInputChange('securityDeposit', value)}
            />
          </View>

          {/* Specifications */}
          <View style={styles.sectionSeparator} />
          <Text style={styles.sectionHeader}>Specifications</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Brand</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Caterpillar"
              value={formData.brand}
              onChangeText={(value) => handleInputChange('brand', value)}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Model</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 320D"
              value={formData.model}
              onChangeText={(value) => handleInputChange('model', value)}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Year</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 2023"
              keyboardType="numeric"
              maxLength={4}
              value={formData.year}
              onChangeText={(value) => handleInputChange('year', value)}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Condition</Text>
            <View style={styles.conditionContainer}>
              {['excellent', 'good', 'fair'].map((cond) => (
                <TouchableOpacity
                  key={cond}
                  style={[
                    styles.conditionChip,
                    formData.condition === cond && styles.conditionChipActive
                  ]}
                  onPress={() => handleInputChange('condition', cond)}
                >
                  <Text style={[
                    styles.conditionText,
                    formData.condition === cond && styles.conditionTextActive
                  ]}>
                    {cond.charAt(0).toUpperCase() + cond.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Driver Option */}
          <View style={styles.sectionSeparator} />
          <Text style={styles.sectionHeader}>Driver / Operator</Text>

          <TouchableOpacity
            style={[styles.driverToggle, formData.withDriver && styles.driverToggleActive]}
            onPress={() => handleInputChange('withDriver', !formData.withDriver)}
          >
            <View style={styles.driverToggleContent}>
              <IconButton 
                icon={formData.withDriver ? 'checkbox-marked' : 'checkbox-blank-outline'} 
                size={24} 
                iconColor={formData.withDriver ? '#FF9800' : '#999'}
                style={{ margin: 0 }}
              />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.driverToggleTitle}>Include Driver/Operator</Text>
                <Text style={styles.driverToggleSubtitle}>Offer with professional operator</Text>
              </View>
            </View>
          </TouchableOpacity>

          {formData.withDriver && (
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Driver Cost Per Day (ETB) <Text style={{ color: '#F44336' }}>*</Text></Text>
              <TextInput
                style={styles.input}
                placeholder="0.00"
                keyboardType="numeric"
                value={formData.driverCostPerDay}
                onChangeText={(value) => handleInputChange('driverCostPerDay', value)}
              />
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.sectionSeparator} />

          <CustomButton 
            title={loading ? "Saving Changes..." : "Save Changes"} 
            onPress={handleSave}
            style={styles.saveButton}
            disabled={loading || deleting}
            loading={loading}
          />

          <TouchableOpacity
            style={styles.deleteButton}
            onPress={handleDelete}
            disabled={loading || deleting}
          >
            {deleting ? (
              <ActivityIndicator size="small" color="#F44336" />
            ) : (
              <>
                <IconButton icon="delete" size={20} iconColor="#F44336" style={{ margin: 0 }} />
                <Text style={styles.deleteButtonText}>Delete Equipment</Text>
              </>
            )}
          </TouchableOpacity>

        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F7F7',
  },
  header: {
    height: Platform.OS === 'ios' ? 100 : 80,
    zIndex: 10,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 2 },
      android: { elevation: 4 },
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
  headerTextContainer: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  headerSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 16,
  },
  formCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5 },
      android: { elevation: 2 },
    }),
  },
  availabilitySection: {
    marginBottom: 20,
  },
  availabilityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  availabilityTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  availabilitySubtitle: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  sectionSeparator: {
    height: 1,
    backgroundColor: '#EEEEEE',
    marginVertical: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#EEEEEE',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    backgroundColor: '#F9F9F9',
    color: '#333',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  conditionContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  conditionChip: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#F5F5F5',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    alignItems: 'center',
  },
  conditionChipActive: {
    backgroundColor: '#FFF8E0',
    borderColor: '#FF9800',
  },
  conditionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  conditionTextActive: {
    color: '#FF9800',
  },
  driverToggle: {
    backgroundColor: '#F9F9F9',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    marginBottom: 16,
  },
  driverToggleActive: {
    backgroundColor: '#FFF8E0',
    borderColor: '#FF9800',
  },
  driverToggleContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  driverToggleTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  driverToggleSubtitle: {
    fontSize: 13,
    color: '#666',
  },
  saveButton: {
    marginTop: 10,
    marginBottom: 12,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#F44336',
    backgroundColor: 'white',
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F44336',
    marginLeft: 8,
  },
});

export default EditPropertyScreen;
