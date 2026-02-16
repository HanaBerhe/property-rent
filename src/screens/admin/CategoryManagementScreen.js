import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const CategoryManagementScreen = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector((state) => state.user);

  // Equipment categories (from database enum)
  const [categories] = useState([
    { id: 'car', name: 'Car', icon: 'car', color: '#2196F3', active: true },
    { id: 'construction_machinery', name: 'Construction Machinery', icon: 'excavator', color: '#FF9800', active: true },
    { id: 'field_equipment', name: 'Field Equipment', icon: 'tractor', color: '#4CAF50', active: true },
    { id: 'truck', name: 'Truck', icon: 'truck', color: '#9C27B0', active: true },
    { id: 'other', name: 'Other', icon: 'tools', color: '#607D8B', active: true },
  ]);

  // Pricing rules
  const [pricingRules, setPricingRules] = useState([
    {
      id: 1,
      name: 'Weekly Discount',
      description: '10% off for 7+ days rental',
      type: 'percentage',
      value: 10,
      minDays: 7,
      active: true,
    },
    {
      id: 2,
      name: 'Monthly Discount',
      description: '20% off for 30+ days rental',
      type: 'percentage',
      value: 20,
      minDays: 30,
      active: true,
    },
    {
      id: 3,
      name: 'Corporate Discount',
      description: '15% off for corporate clients',
      type: 'percentage',
      value: 15,
      minDays: 1,
      active: true,
      appliesTo: 'corporate',
    },
    {
      id: 4,
      name: 'Platform Fee',
      description: '5% platform commission',
      type: 'percentage',
      value: 5,
      minDays: 1,
      active: true,
      appliesTo: 'all',
    },
  ]);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'percentage',
    value: '',
    minDays: '1',
    appliesTo: 'all',
  });

  const handleAddRule = () => {
    setEditingRule(null);
    setFormData({
      name: '',
      description: '',
      type: 'percentage',
      value: '',
      minDays: '1',
      appliesTo: 'all',
    });
    setModalVisible(true);
  };

  const handleEditRule = (rule) => {
    setEditingRule(rule);
    setFormData({
      name: rule.name,
      description: rule.description,
      type: rule.type,
      value: rule.value.toString(),
      minDays: rule.minDays.toString(),
      appliesTo: rule.appliesTo || 'all',
    });
    setModalVisible(true);
  };

  const handleSaveRule = () => {
    if (!formData.name.trim() || !formData.value) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const newRule = {
      id: editingRule ? editingRule.id : Date.now(),
      name: formData.name,
      description: formData.description,
      type: formData.type,
      value: parseFloat(formData.value),
      minDays: parseInt(formData.minDays),
      appliesTo: formData.appliesTo,
      active: true,
    };

    if (editingRule) {
      setPricingRules(pricingRules.map(r => r.id === editingRule.id ? newRule : r));
      Alert.alert('Success', 'Pricing rule updated');
    } else {
      setPricingRules([...pricingRules, newRule]);
      Alert.alert('Success', 'Pricing rule added');
    }

    setModalVisible(false);
  };

  const handleToggleRule = (ruleId) => {
    setPricingRules(pricingRules.map(r => 
      r.id === ruleId ? { ...r, active: !r.active } : r
    ));
  };

  const handleDeleteRule = (ruleId) => {
    Alert.alert(
      'Delete Rule',
      'Are you sure you want to delete this pricing rule?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setPricingRules(pricingRules.filter(r => r.id !== ruleId));
            Alert.alert('Success', 'Pricing rule deleted');
          }
        }
      ]
    );
  };

  if (userInfo?.role !== 'admin') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <LinearGradient colors={['#263238', '#37474F']} style={styles.headerGradient}>
            <View style={styles.headerContent}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <MaterialCommunityIcons name="arrow-left" size={24} color="white" />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Category Management</Text>
              <View style={{ width: 40 }} />
            </View>
          </LinearGradient>
        </View>
        <View style={styles.centerContainer}>
          <MaterialCommunityIcons name="shield-lock" size={64} color="#CCC" />
          <Text style={styles.errorText}>Admin access required</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <LinearGradient colors={['#263238', '#37474F']} style={styles.headerGradient}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <MaterialCommunityIcons name="arrow-left" size={24} color="white" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Categories & Pricing</Text>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Equipment Categories */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Equipment Categories</Text>
            <View style={styles.infoBadge}>
              <MaterialCommunityIcons name="information" size={16} color="#2196F3" />
              <Text style={styles.infoText}>Database Enum</Text>
            </View>
          </View>

          <View style={styles.categoriesGrid}>
            {categories.map((category) => (
              <View key={category.id} style={styles.categoryCard}>
                <View style={[styles.categoryIcon, { backgroundColor: category.color + '20' }]}>
                  <MaterialCommunityIcons name={category.icon} size={32} color={category.color} />
                </View>
                <Text style={styles.categoryName}>{category.name}</Text>
                <View style={[styles.statusDot, { backgroundColor: category.active ? '#4CAF50' : '#9E9E9E' }]} />
              </View>
            ))}
          </View>

          <View style={styles.noteCard}>
            <MaterialCommunityIcons name="alert-circle-outline" size={20} color="#FF9800" />
            <Text style={styles.noteText}>
              Categories are defined in the database schema. To add/remove categories, update the equipment table enum type.
            </Text>
          </View>
        </View>

        {/* Pricing Rules */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Pricing Rules</Text>
            <TouchableOpacity style={styles.addButton} onPress={handleAddRule}>
              <MaterialCommunityIcons name="plus" size={20} color="white" />
              <Text style={styles.addButtonText}>Add Rule</Text>
            </TouchableOpacity>
          </View>

          {pricingRules.map((rule) => (
            <View key={rule.id} style={styles.ruleCard}>
              <View style={styles.ruleHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.ruleName}>{rule.name}</Text>
                  <Text style={styles.ruleDescription}>{rule.description}</Text>
                </View>
                <View style={[styles.ruleValueBadge, { backgroundColor: rule.active ? '#4CAF50' : '#9E9E9E' }]}>
                  <Text style={styles.ruleValueText}>
                    {rule.type === 'percentage' ? `${rule.value}%` : `${rule.value} ETB`}
                  </Text>
                </View>
              </View>

              <View style={styles.ruleDetails}>
                <View style={styles.ruleDetailItem}>
                  <MaterialCommunityIcons name="calendar" size={16} color="#666" />
                  <Text style={styles.ruleDetailText}>Min: {rule.minDays} days</Text>
                </View>
                {rule.appliesTo && (
                  <View style={styles.ruleDetailItem}>
                    <MaterialCommunityIcons name="account-group" size={16} color="#666" />
                    <Text style={styles.ruleDetailText}>
                      {rule.appliesTo === 'all' ? 'All users' : rule.appliesTo}
                    </Text>
                  </View>
                )}
              </View>

              <View style={styles.ruleActions}>
                <TouchableOpacity
                  style={[styles.ruleActionButton, { backgroundColor: rule.active ? '#FF9800' : '#4CAF50' }]}
                  onPress={() => handleToggleRule(rule.id)}
                >
                  <MaterialCommunityIcons 
                    name={rule.active ? 'pause' : 'play'} 
                    size={16} 
                    color="white" 
                  />
                  <Text style={styles.ruleActionText}>
                    {rule.active ? 'Deactivate' : 'Activate'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.ruleActionButton, { backgroundColor: '#2196F3' }]}
                  onPress={() => handleEditRule(rule)}
                >
                  <MaterialCommunityIcons name="pencil" size={16} color="white" />
                  <Text style={styles.ruleActionText}>Edit</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.ruleActionButton, { backgroundColor: '#F44336' }]}
                  onPress={() => handleDeleteRule(rule.id)}
                >
                  <MaterialCommunityIcons name="delete" size={16} color="white" />
                  <Text style={styles.ruleActionText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Add/Edit Rule Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingRule ? 'Edit Pricing Rule' : 'Add Pricing Rule'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <MaterialCommunityIcons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <ScrollView>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Rule Name *</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="e.g. Weekly Discount"
                  value={formData.name}
                  onChangeText={(text) => setFormData({ ...formData, name: text })}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Description</Text>
                <TextInput
                  style={[styles.formInput, styles.textArea]}
                  placeholder="Describe the pricing rule"
                  multiline
                  numberOfLines={3}
                  value={formData.description}
                  onChangeText={(text) => setFormData({ ...formData, description: text })}
                />
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.formLabel}>Type *</Text>
                  <View style={styles.typeButtons}>
                    <TouchableOpacity
                      style={[
                        styles.typeButton,
                        formData.type === 'percentage' && styles.typeButtonActive
                      ]}
                      onPress={() => setFormData({ ...formData, type: 'percentage' })}
                    >
                      <Text style={[
                        styles.typeButtonText,
                        formData.type === 'percentage' && styles.typeButtonTextActive
                      ]}>%</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.typeButton,
                        formData.type === 'fixed' && styles.typeButtonActive
                      ]}
                      onPress={() => setFormData({ ...formData, type: 'fixed' })}
                    >
                      <Text style={[
                        styles.typeButtonText,
                        formData.type === 'fixed' && styles.typeButtonTextActive
                      ]}>ETB</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>Value *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="0"
                    keyboardType="numeric"
                    value={formData.value}
                    onChangeText={(text) => setFormData({ ...formData, value: text })}
                  />
                </View>
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.formLabel}>Min Days</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="1"
                    keyboardType="numeric"
                    value={formData.minDays}
                    onChangeText={(text) => setFormData({ ...formData, minDays: text })}
                  />
                </View>

                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>Applies To</Text>
                  <View style={styles.typeButtons}>
                    <TouchableOpacity
                      style={[
                        styles.typeButton,
                        formData.appliesTo === 'all' && styles.typeButtonActive
                      ]}
                      onPress={() => setFormData({ ...formData, appliesTo: 'all' })}
                    >
                      <Text style={[
                        styles.typeButtonText,
                        formData.appliesTo === 'all' && styles.typeButtonTextActive
                      ]}>All</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.typeButton,
                        formData.appliesTo === 'corporate' && styles.typeButtonActive
                      ]}
                      onPress={() => setFormData({ ...formData, appliesTo: 'corporate' })}
                    >
                      <Text style={[
                        styles.typeButtonText,
                        formData.appliesTo === 'corporate' && styles.typeButtonTextActive
                      ]}>Corp</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalCancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.modalSaveButton]}
                onPress={handleSaveRule}
              >
                <Text style={styles.modalSaveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F7F7' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  errorText: { fontSize: 16, color: '#666', marginTop: 16 },
  header: { height: Platform.OS === 'ios' ? 100 : 80, zIndex: 10, ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 2 }, android: { elevation: 4 } }) },
  headerGradient: { flex: 1, justifyContent: 'flex-end', paddingBottom: 10 },
  headerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: 'white' },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: 16 },
  section: { marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: '#333' },
  infoBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#E3F2FD', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, gap: 4 },
  infoText: { fontSize: 11, color: '#2196F3', fontWeight: '700' },
  categoriesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 16 },
  categoryCard: { width: '30%', backgroundColor: 'white', borderRadius: 12, padding: 16, alignItems: 'center', elevation: 2 },
  categoryIcon: { width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  categoryName: { fontSize: 12, fontWeight: '600', color: '#333', textAlign: 'center', marginBottom: 8 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  noteCard: { flexDirection: 'row', backgroundColor: '#FFF3E0', borderRadius: 12, padding: 16, gap: 12, borderLeftWidth: 4, borderLeftColor: '#FF9800' },
  noteText: { flex: 1, fontSize: 13, color: '#E65100', lineHeight: 20 },
  addButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#4CAF50', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, gap: 6 },
  addButtonText: { color: 'white', fontSize: 14, fontWeight: '700' },
  ruleCard: { backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 12, elevation: 2 },
  ruleHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  ruleName: { fontSize: 16, fontWeight: '700', color: '#333' },
  ruleDescription: { fontSize: 13, color: '#666', marginTop: 2 },
  ruleValueBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  ruleValueText: { color: 'white', fontSize: 14, fontWeight: '700' },
  ruleDetails: { flexDirection: 'row', gap: 16, marginBottom: 12 },
  ruleDetailItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ruleDetailText: { fontSize: 12, color: '#666' },
  ruleActions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  ruleActionButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 8, gap: 6 },
  ruleActionText: { color: 'white', fontSize: 13, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: 'white', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: '700', color: '#333' },
  formGroup: { marginBottom: 16 },
  formLabel: { fontSize: 14, fontWeight: '600', color: '#555', marginBottom: 8 },
  formInput: { borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, padding: 12, fontSize: 14, backgroundColor: '#F9F9F9' },
  textArea: { height: 80, textAlignVertical: 'top' },
  formRow: { flexDirection: 'row' },
  typeButtons: { flexDirection: 'row', gap: 8 },
  typeButton: { flex: 1, paddingVertical: 12, borderRadius: 8, backgroundColor: '#F5F5F5', alignItems: 'center', borderWidth: 2, borderColor: '#E0E0E0' },
  typeButtonActive: { backgroundColor: '#FF9800', borderColor: '#FF9800' },
  typeButtonText: { fontSize: 14, fontWeight: '700', color: '#666' },
  typeButtonTextActive: { color: 'white' },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 20 },
  modalButton: { flex: 1, paddingVertical: 14, borderRadius: 8, alignItems: 'center' },
  modalCancelButton: { backgroundColor: '#F5F5F5' },
  modalSaveButton: { backgroundColor: '#4CAF50' },
  modalCancelText: { fontSize: 16, fontWeight: '700', color: '#666' },
  modalSaveText: { fontSize: 16, fontWeight: '700', color: 'white' },
});

export default CategoryManagementScreen;
