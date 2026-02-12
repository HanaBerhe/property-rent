import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  RefreshControl,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../themes';
import { supabase } from '../../api/supabase/client';

const ContractListScreen = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector(state => state.user);
  
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadContracts = useCallback(async () => {
    try {
      setLoading(true);

      let query = supabase
        .from('contracts')
        .select(`
          *,
          equipment:equipment_id (title, category),
          lessee:lessee_id (full_name, email),
          lessor:lessor_id (full_name, email, business_name)
        `)
        .order('created_at', { ascending: false });

      // Filter by user role
      if (userInfo?.role !== 'admin') {
        query = query.or(`lessee_id.eq.${userInfo.id},lessor_id.eq.${userInfo.id}`);
      }

      const { data, error } = await query;
      if (error) throw error;
      setContracts(data || []);
    } catch (error) {
      console.error('Load contracts error:', error);
    } finally {
      setLoading(false);
    }
  }, [userInfo]);

  useFocusEffect(
    useCallback(() => {
      loadContracts();
    }, [loadContracts])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadContracts();
    setRefreshing(false);
  };

  const getStatusColor = (status) => {
    const colors = {
      draft: '#9E9E9E',
      pending_signature: '#2196F3',
      signed: '#FF9800',
      active: '#4CAF50',
      completed: '#9C27B0',
      terminated: '#F44336',
    };
    return colors[status] || '#9E9E9E';
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'ETB' }).format(amount || 0);
  };

  const renderContractItem = ({ item }) => (
    <TouchableOpacity
      style={styles.contractCard}
      onPress={() => navigation.navigate('ContractDetails', { contractId: item.id })}
    >
      <View style={styles.contractHeader}>
        <View style={styles.contractInfo}>
          <Text style={styles.contractTitle}>{item.machinery_type || 'Equipment Contract'}</Text>
          <Text style={styles.contractNumber}>#{item.contract_number || item.id.substring(0, 8)}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status.replace('_', ' ').toUpperCase()}</Text>
        </View>
      </View>

      {item.equipment && (
        <View style={styles.equipmentInfo}>
          <MaterialCommunityIcons name="truck" size={16} color="#FF9800" />
          <Text style={styles.equipmentText}>{item.equipment.title}</Text>
        </View>
      )}

      <View style={styles.contractDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Lessee:</Text>
          <Text style={styles.detailValue}>{item.lessee?.full_name}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Lessor:</Text>
          <Text style={styles.detailValue}>{item.lessor?.business_name || item.lessor?.full_name}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Period:</Text>
          <Text style={styles.detailValue}>
            {new Date(item.start_date).toLocaleDateString()} - {new Date(item.end_date).toLocaleDateString()}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Amount:</Text>
          <Text style={[styles.detailValue, styles.amountText]}>{formatCurrency(item.total_amount)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <LinearGradient colors={['#263238', '#37474F']} style={styles.headerGradient}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <MaterialCommunityIcons name="arrow-left" size={24} color="white" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Contracts</Text>
            {userInfo?.role === 'vendor' && (
              <TouchableOpacity
                onPress={() => navigation.navigate('CreateContract')}
                style={styles.addButton}
              >
                <MaterialCommunityIcons name="plus" size={24} color="white" />
              </TouchableOpacity>
            )}
            {userInfo?.role !== 'vendor' && <View style={{ width: 40 }} />}
          </View>
        </LinearGradient>
      </View>

      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF9800" />
          <Text style={styles.loadingText}>Loading contracts...</Text>
        </View>
      ) : (
        <FlatList
          data={contracts}
          renderItem={renderContractItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF9800']} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="file-document-outline" size={64} color="#CCC" />
              <Text style={styles.emptyText}>No contracts found</Text>
            </View>
          }
        />
      )}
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
  addButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, fontSize: 14, color: colors.gray },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyText: { fontSize: 18, fontWeight: '600', color: '#333', marginTop: 16 },
  listContainer: { padding: 16 },
  contractCard: { backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 12, elevation: 2 },
  contractHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  contractInfo: { flex: 1 },
  contractTitle: { fontSize: 16, fontWeight: '700', color: '#333', marginBottom: 4 },
  contractNumber: { fontSize: 12, color: colors.gray },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, marginLeft: 8 },
  statusText: { fontSize: 10, fontWeight: 'bold', color: 'white' },
  equipmentInfo: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 6 },
  equipmentText: { fontSize: 13, color: '#FF9800', fontWeight: '600' },
  contractDetails: { borderTopWidth: 1, borderTopColor: '#F0F0F0', paddingTop: 12 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  detailLabel: { fontSize: 13, color: colors.gray },
  detailValue: { fontSize: 13, color: '#333', fontWeight: '600', textAlign: 'right', flex: 1, marginLeft: 8 },
  amountText: { color: '#FF9800', fontWeight: 'bold' },
});

export default ContractListScreen;
