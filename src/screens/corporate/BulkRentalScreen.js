import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Alert,
  FlatList,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { IconButton } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { format } from 'date-fns';

import { createBulkRental, checkCreditAvailability, getCorporateAccount } from '../../api/supabase/corporate.service';
import CustomButton from '../../components/ui/CustomButton';

const BulkRentalScreen = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector((state) => state.user);

  const [loading, setLoading] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState([]);
  const [corporateAccount, setCorporateAccount] = useState(null);

  // Load corporate account on mount
  React.useEffect(() => {
    loadCorporateAccount();
  }, []);

  const loadCorporateAccount = async () => {
    const result = await getCorporateAccount(userInfo.id);
    if (result.success) {
      setCorporateAccount(result.account);
    }
  };

  const addEquipment = () => {
    navigation.navigate('EquipmentBrowseScreen', {
      mode: 'bulk-select',
      onSelect: (equipment) => {
        // Navigate to date selection
        navigation.navigate('BulkRentalDateSelection', {
          equipment,
          onConfirm: (rental) => {
            setSelectedEquipment(prev => [...prev, rental]);
          },
        });
      },
    });
  };

  const removeEquipment = (index) => {
    setSelectedEquipment(prev => prev.filter((_, i) => i !== index));
  };

  const calculateTotal = () => {
    return selectedEquipment.reduce((sum, item) => sum + (item.totalAmount || 0), 0);
  };

  const handleSubmit = async () => {
    if (selectedEquipment.length === 0) {
      Alert.alert('No Equipment', 'Please add at least one equipment to your bulk rental request');
      return;
    }

    if (!corporateAccount) {
      Alert.alert('Error', 'Corporate account not found');
      return;
    }

    const totalAmount = calculateTotal();

    // Check credit availability
    const creditCheck = await checkCreditAvailability(corporateAccount.id, totalAmount);

    if (!creditCheck.isAvailable) {
      Alert.alert(
        'Insufficient Credit',
        `Your available credit (${creditCheck.availableCredit} ETB) is less than the requested amount (${totalAmount} ETB). Please contact support to increase your credit limit.`,
        [{ text: 'OK' }]
      );
      return;
    }

    setLoading(true);

    try {
      const result = await createBulkRental({
        profileId: userInfo.id,
        rentals: selectedEquipment,
        notes: 'Bulk rental request from corporate client',
      });

      if (result.success) {
        Alert.alert(
          'Success',
          `${result.bookings.length} rental requests submitted successfully! Vendors will be notified.`,
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      } else {
        throw new Error(result.error || 'Failed to create bulk rental');
      }
    } catch (error) {
      console.error('Bulk rental error:', error);
      Alert.alert('Error', error.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const renderEquipmentItem = ({ item, index }) => (
    <View style={styles.equipmentCard}>
      <View style={styles.equipmentHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.equipmentTitle}>{item.equipmentTitle}</Text>
          <Text style={styles.equipmentCategory}>{item.category}</Text>
        </View>
        <TouchableOpacity onPress={() => removeEquipment(index)}>
          <IconButton icon="close-circle" size={24} iconColor="#F44336" style={{ margin: 0 }} />
        </TouchableOpacity>
      </View>

      <View style={styles.equipmentDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Duration:</Text>
          <Text style={styles.detailValue}>
            {format(new Date(item.startDate), 'MMM dd')} - {format(new Date(item.endDate), 'MMM dd')} ({item.totalDays} days)
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Daily Rate:</Text>
          <Text style={styles.detailValue}>{item.pricePerDay} ETB</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Total:</Text>
          <Text style={[styles.detailValue, styles.totalAmount]}>{item.totalAmount} ETB</Text>
        </View>
      </View>
    </View>
  );

  const totalAmount = calculateTotal();
  const availableCredit = corporateAccount 
    ? parseFloat(corporateAccount.credit_limit) - parseFloat(corporateAccount.current_balance)
    : 0;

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
              <Text style={styles.headerTitle}>Bulk Rental Request</Text>
              <Text style={styles.headerSubtitle}>{selectedEquipment.length} items selected</Text>
            </View>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      {/* Credit Info Banner */}
      {corporateAccount && (
        <View style={styles.creditBanner}>
          <View style={styles.creditItem}>
            <Text style={styles.creditLabel}>Available Credit</Text>
            <Text style={styles.creditValue}>{availableCredit.toFixed(2)} ETB</Text>
          </View>
          <View style={styles.creditDivider} />
          <View style={styles.creditItem}>
            <Text style={styles.creditLabel}>Current Total</Text>
            <Text style={[styles.creditValue, { color: totalAmount > availableCredit ? '#F44336' : '#4CAF50' }]}>
              {totalAmount.toFixed(2)} ETB
            </Text>
          </View>
        </View>
      )}

      {/* Equipment List */}
      <FlatList
        data={selectedEquipment}
        keyExtractor={(item, index) => index.toString()}
        renderItem={renderEquipmentItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <IconButton icon="package-variant" size={64} iconColor="#CCC" />
            <Text style={styles.emptyTitle}>No Equipment Selected</Text>
            <Text style={styles.emptySubtitle}>Add equipment to your bulk rental request</Text>
          </View>
        }
        ListFooterComponent={
          selectedEquipment.length > 0 && (
            <View style={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Total Equipment:</Text>
                <Text style={styles.summaryValue}>{selectedEquipment.length}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Total Days:</Text>
                <Text style={styles.summaryValue}>
                  {selectedEquipment.reduce((sum, item) => sum + item.totalDays, 0)}
                </Text>
              </View>
              <View style={[styles.summaryRow, styles.summaryTotal]}>
                <Text style={styles.summaryTotalLabel}>Grand Total:</Text>
                <Text style={styles.summaryTotalValue}>{totalAmount.toFixed(2)} ETB</Text>
              </View>
            </View>
          )
        }
      />

      {/* Action Buttons */}
      <View style={styles.actionContainer}>
        <TouchableOpacity style={styles.addButton} onPress={addEquipment}>
          <IconButton icon="plus" size={24} iconColor="white" style={{ margin: 0 }} />
          <Text style={styles.addButtonText}>Add Equipment</Text>
        </TouchableOpacity>

        {selectedEquipment.length > 0 && (
          <CustomButton 
            title={loading ? "Submitting..." : "Submit Bulk Request"} 
            onPress={handleSubmit}
            style={styles.submitButton}
            disabled={loading || totalAmount > availableCredit}
            loading={loading}
          />
        )}
      </View>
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
  creditBanner: {
    flexDirection: 'row',
    backgroundColor: 'white',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  creditItem: {
    flex: 1,
    alignItems: 'center',
  },
  creditLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  creditValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  creditDivider: {
    width: 1,
    backgroundColor: '#E0E0E0',
    marginHorizontal: 16,
  },
  listContent: {
    padding: 16,
    paddingBottom: 160,
  },
  equipmentCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4 },
      android: { elevation: 2 },
    }),
  },
  equipmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  equipmentTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  equipmentCategory: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  equipmentDetails: {
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  totalAmount: {
    color: '#FF9800',
    fontSize: 16,
  },
  summaryCard: {
    backgroundColor: '#FFF8E0',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    borderWidth: 2,
    borderColor: '#FF9800',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  summaryTotal: {
    borderTopWidth: 2,
    borderTopColor: '#FF9800',
    paddingTop: 12,
    marginTop: 8,
    marginBottom: 0,
  },
  summaryTotalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  summaryTotalValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FF9800',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  actionContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.1, shadowRadius: 4 },
      android: { elevation: 8 },
    }),
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2196F3',
    paddingVertical: 14,
    borderRadius: 10,
    marginBottom: 12,
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 8,
  },
  submitButton: {
    marginTop: 0,
  },
});

export default BulkRentalScreen;
