import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform,
  RefreshControl,
  Image,
  TextInput,
  Modal,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { format } from 'date-fns';

import { getPendingEquipment, verifyEquipment, rejectEquipment } from '../../api/supabase/admin.service';

const EquipmentVerificationScreen = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector(state => state.user);
  
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  const loadEquipment = useCallback(async () => {
    try {
      setLoading(true);
      const result = await getPendingEquipment();

      if (result.success) {
        setEquipment(result.equipment || []);
      } else {
        Alert.alert('Error', result.error);
      }
    } catch (error) {
      console.error('Load equipment error:', error);
      Alert.alert('Error', 'Failed to load equipment');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadEquipment();
    }, [loadEquipment])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEquipment();
    setRefreshing(false);
  };

  const handleVerify = async (equipmentItem) => {
    Alert.alert(
      'Verify Equipment',
      `Approve "${equipmentItem.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Verify',
          onPress: async () => {
            try {
              const result = await verifyEquipment(equipmentItem.id, userInfo.id, 'Verified by admin');
              if (result.success) {
                Alert.alert('Success', 'Equipment verified successfully');
                loadEquipment();
              } else {
                Alert.alert('Error', result.error);
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to verify equipment');
            }
          }
        }
      ]
    );
  };

  const handleReject = (equipmentItem) => {
    setSelectedEquipment(equipmentItem);
    setRejectModalVisible(true);
  };

  const submitRejection = async () => {
    if (!rejectReason.trim()) {
      Alert.alert('Error', 'Please provide a reason for rejection');
      return;
    }

    try {
      const result = await rejectEquipment(selectedEquipment.id, rejectReason);
      if (result.success) {
        Alert.alert('Success', 'Equipment rejected');
        setRejectModalVisible(false);
        setRejectReason('');
        setSelectedEquipment(null);
        loadEquipment();
      } else {
        Alert.alert('Error', result.error);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to reject equipment');
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      car: '#2196F3',
      construction_machinery: '#FF9800',
      field_equipment: '#4CAF50',
      truck: '#9C27B0',
      other: '#607D8B',
    };
    return colors[category] || '#9E9E9E';
  };

  const renderEquipmentItem = ({ item }) => {
    const images = item.images ? (Array.isArray(item.images) ? item.images : JSON.parse(item.images)) : [];
    const firstImage = images[0];

    return (
      <View style={styles.equipmentCard}>
        <View style={styles.equipmentHeader}>
          {firstImage ? (
            <Image source={{ uri: firstImage }} style={styles.equipmentImage} />
          ) : (
            <View style={[styles.equipmentImagePlaceholder, { backgroundColor: getCategoryColor(item.category) + '20' }]}>
              <MaterialCommunityIcons 
                name="image-off" 
                size={32} 
                color={getCategoryColor(item.category)} 
              />
            </View>
          )}
          
          <View style={styles.equipmentInfo}>
            <Text style={styles.equipmentTitle} numberOfLines={2}>{item.title}</Text>
            <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(item.category) + '20' }]}>
              <Text style={[styles.categoryText, { color: getCategoryColor(item.category) }]}>
                {item.category?.replace('_', ' ').toUpperCase()}
              </Text>
            </View>
            <Text style={styles.equipmentPrice}>{item.price_per_day} ETB/day</Text>
          </View>
        </View>

        <View style={styles.vendorInfo}>
          <MaterialCommunityIcons name="account" size={16} color="#666" />
          <Text style={styles.vendorName}>
            {item.vendor?.business_name || item.vendor?.full_name || 'Unknown Vendor'}
          </Text>
        </View>

        {item.vendor?.phone && (
          <View style={styles.vendorInfo}>
            <MaterialCommunityIcons name="phone" size={16} color="#666" />
            <Text style={styles.vendorContact}>{item.vendor.phone}</Text>
          </View>
        )}

        <View style={styles.equipmentDetails}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Location:</Text>
            <Text style={styles.detailValue}>{item.location || 'Not specified'}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Model:</Text>
            <Text style={styles.detailValue}>{item.model || 'Not specified'}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Year:</Text>
            <Text style={styles.detailValue}>{item.year || 'Not specified'}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Submitted:</Text>
            <Text style={styles.detailValue}>
              {format(new Date(item.created_at), 'MMM dd, yyyy')}
            </Text>
          </View>
        </View>

        {item.description && (
          <View style={styles.descriptionContainer}>
            <Text style={styles.descriptionLabel}>Description:</Text>
            <Text style={styles.descriptionText} numberOfLines={3}>{item.description}</Text>
          </View>
        )}

        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionButton, styles.verifyButton]}
            onPress={() => handleVerify(item)}
          >
            <MaterialCommunityIcons name="check-circle" size={20} color="white" />
            <Text style={styles.actionButtonText}>Verify</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.rejectButton]}
            onPress={() => handleReject(item)}
          >
            <MaterialCommunityIcons name="close-circle" size={20} color="white" />
            <Text style={styles.actionButtonText}>Reject</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.viewButton]}
            onPress={() => navigation.navigate('PropertiesTab', {
              screen: 'PropertyDetails',
              params: { equipment: item }
            })}
          >
            <MaterialCommunityIcons name="eye" size={20} color="white" />
            <Text style={styles.actionButtonText}>View</Text>
          </TouchableOpacity>
        </View>
      </View>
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
              <Text style={styles.headerTitle}>Equipment Verification</Text>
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
      <View style={styles.header}>
        <LinearGradient colors={['#263238', '#37474F']} style={styles.headerGradient}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <MaterialCommunityIcons name="arrow-left" size={24} color="white" />
            </TouchableOpacity>
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>Equipment Verification</Text>
              <Text style={styles.headerSubtitle}>{equipment.length} pending</Text>
            </View>
            <TouchableOpacity onPress={onRefresh} style={styles.refreshButton}>
              <MaterialCommunityIcons name="refresh" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </View>

      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF9800" />
          <Text style={styles.loadingText}>Loading equipment...</Text>
        </View>
      ) : equipment.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="check-all" size={64} color="#4CAF50" />
          <Text style={styles.emptyTitle}>All Caught Up!</Text>
          <Text style={styles.emptySubtitle}>No equipment pending verification</Text>
        </View>
      ) : (
        <FlatList
          data={equipment}
          renderItem={renderEquipmentItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh} 
              colors={['#FF9800']} 
              tintColor="#FF9800" 
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Reject Modal */}
      <Modal
        visible={rejectModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setRejectModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Reject Equipment</Text>
              <TouchableOpacity onPress={() => setRejectModalVisible(false)}>
                <MaterialCommunityIcons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSubtitle}>
              Provide a reason for rejecting "{selectedEquipment?.title}"
            </Text>

            <TextInput
              style={styles.reasonInput}
              placeholder="Enter rejection reason..."
              multiline
              numberOfLines={4}
              value={rejectReason}
              onChangeText={setRejectReason}
              textAlignVertical="top"
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalCancelButton]}
                onPress={() => {
                  setRejectModalVisible(false);
                  setRejectReason('');
                }}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.modalSubmitButton]}
                onPress={submitRejection}
              >
                <Text style={styles.modalSubmitText}>Submit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  errorText: { fontSize: 16, color: '#666', marginTop: 16 },
  header: { height: Platform.OS === 'ios' ? 100 : 80, zIndex: 10, ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 2 }, android: { elevation: 4 } }) },
  headerGradient: { flex: 1, justifyContent: 'flex-end', paddingBottom: 10 },
  headerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10 },
  headerTextContainer: { alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: 'white' },
  headerSubtitle: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  refreshButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  loadingText: { marginTop: 12, fontSize: 14, color: '#666' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', marginTop: 16 },
  emptySubtitle: { fontSize: 14, color: '#666', marginTop: 8, textAlign: 'center' },
  listContainer: { padding: 16, paddingBottom: 30 },
  equipmentCard: { backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 16, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4 },
  equipmentHeader: { flexDirection: 'row', marginBottom: 12 },
  equipmentImage: { width: 80, height: 80, borderRadius: 8, marginRight: 12 },
  equipmentImagePlaceholder: { width: 80, height: 80, borderRadius: 8, marginRight: 12, justifyContent: 'center', alignItems: 'center' },
  equipmentInfo: { flex: 1 },
  equipmentTitle: { fontSize: 16, fontWeight: '700', color: '#333', marginBottom: 6 },
  categoryBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, alignSelf: 'flex-start', marginBottom: 6 },
  categoryText: { fontSize: 10, fontWeight: '700' },
  equipmentPrice: { fontSize: 16, fontWeight: '700', color: '#FF9800' },
  vendorInfo: { flexDirection: 'row', alignItems: 'center', marginBottom: 6, gap: 6 },
  vendorName: { fontSize: 13, color: '#666', fontWeight: '600' },
  vendorContact: { fontSize: 13, color: '#666' },
  equipmentDetails: { borderTopWidth: 1, borderTopColor: '#F0F0F0', paddingTop: 12, marginTop: 12 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  detailLabel: { fontSize: 13, color: '#666' },
  detailValue: { fontSize: 13, fontWeight: '600', color: '#333' },
  descriptionContainer: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#F0F0F0' },
  descriptionLabel: { fontSize: 13, fontWeight: '700', color: '#333', marginBottom: 6 },
  descriptionText: { fontSize: 13, color: '#666', lineHeight: 20 },
  actionButtons: { flexDirection: 'row', marginTop: 16, gap: 8 },
  actionButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 8, gap: 6 },
  verifyButton: { backgroundColor: '#4CAF50' },
  rejectButton: { backgroundColor: '#F44336' },
  viewButton: { backgroundColor: '#2196F3' },
  actionButtonText: { color: 'white', fontSize: 13, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: 'white', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '80%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 20, fontWeight: '700', color: '#333' },
  modalSubtitle: { fontSize: 14, color: '#666', marginBottom: 16 },
  reasonInput: { borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, padding: 12, fontSize: 14, minHeight: 100, marginBottom: 20 },
  modalActions: { flexDirection: 'row', gap: 12 },
  modalButton: { flex: 1, paddingVertical: 14, borderRadius: 8, alignItems: 'center' },
  modalCancelButton: { backgroundColor: '#F5F5F5' },
  modalSubmitButton: { backgroundColor: '#F44336' },
  modalCancelText: { fontSize: 16, fontWeight: '700', color: '#666' },
  modalSubmitText: { fontSize: 16, fontWeight: '700', color: 'white' },
});

export default EquipmentVerificationScreen;
