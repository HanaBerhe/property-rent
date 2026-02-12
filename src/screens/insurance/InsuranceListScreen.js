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

const InsuranceListScreen = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector(state => state.user);
  
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadPolicies = useCallback(async () => {
    try {
      setLoading(true);

      let query = supabase
        .from('insurance_policies')
        .select(`
          *,
          equipment:equipment_id (title, category, plate_number)
        `)
        .order('created_at', { ascending: false });

      if (userInfo?.role !== 'admin') {
        query = query.eq('vendor_id', userInfo.id);
      }

      const { data, error } = await query;
      if (error) throw error;
      setPolicies(data || []);
    } catch (error) {
      console.error('Load policies error:', error);
    } finally {
      setLoading(false);
    }
  }, [userInfo]);

  useFocusEffect(
    useCallback(() => {
      loadPolicies();
    }, [loadPolicies])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPolicies();
    setRefreshing(false);
  };

  const getStatusColor = (status) => {
    const colors = { active: '#4CAF50', expired: '#F44336', cancelled: '#9E9E9E', pending: '#FF9800' };
    return colors[status] || '#9E9E9E';
  };

  const isExpiringSoon = (expiryDate) => {
    const days = Math.ceil((new Date(expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
    return days <= 30 && days > 0;
  };

  const renderPolicyItem = ({ item }) => (
    <TouchableOpacity
      style={styles.policyCard}
      onPress={() => navigation.navigate('InsuranceDetails', { policyId: item.id })}
    >
      <View style={styles.policyHeader}>
        <View style={styles.policyInfo}>
          <Text style={styles.policyNumber}>{item.policy_number}</Text>
          <Text style={styles.provider}>{item.provider}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
        </View>
      </View>

      {item.equipment && (
        <View style={styles.equipmentInfo}>
          <MaterialCommunityIcons name="truck" size={16} color="#FF9800" />
          <Text style={styles.equipmentText}>{item.equipment.title}</Text>
        </View>
      )}

      <View style={styles.policyDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Coverage:</Text>
          <Text style={styles.detailValue}>
            {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'ETB' }).format(item.coverage_amount)}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Expiry:</Text>
          <Text style={[styles.detailValue, isExpiringSoon(item.expiry_date) && styles.expiringText]}>
            {new Date(item.expiry_date).toLocaleDateString()}
          </Text>
        </View>
      </View>

      {isExpiringSoon(item.expiry_date) && (
        <View style={styles.warningBanner}>
          <MaterialCommunityIcons name="alert" size={16} color="#FF9800" />
          <Text style={styles.warningText}>Expiring soon - Renew now</Text>
        </View>
      )}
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
            <Text style={styles.headerTitle}>Insurance Policies</Text>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      <View style={styles.statsBanner}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{policies.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{policies.filter(p => p.status === 'active').length}</Text>
          <Text style={styles.statLabel}>Active</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{policies.filter(p => isExpiringSoon(p.expiry_date)).length}</Text>
          <Text style={styles.statLabel}>Expiring</Text>
        </View>
      </View>

      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF9800" />
          <Text style={styles.loadingText}>Loading policies...</Text>
        </View>
      ) : (
        <FlatList
          data={policies}
          renderItem={renderPolicyItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF9800']} />}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="shield-check" size={64} color="#CCC" />
              <Text style={styles.emptyText}>No insurance policies found</Text>
            </View>
          }
        />
      )}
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
  statsBanner: { flexDirection: 'row', backgroundColor: 'white', marginHorizontal: 16, marginVertical: 16, borderRadius: 12, padding: 16, elevation: 2 },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  statLabel: { fontSize: 12, color: colors.gray, marginTop: 4 },
  statDivider: { width: 1, backgroundColor: '#E0E0E0', marginHorizontal: 8 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, fontSize: 14, color: colors.gray },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyText: { fontSize: 18, fontWeight: '600', color: '#333', marginTop: 16 },
  listContainer: { padding: 16 },
  policyCard: { backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 12, elevation: 2 },
  policyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  policyInfo: { flex: 1 },
  policyNumber: { fontSize: 16, fontWeight: '700', color: '#333', marginBottom: 4 },
  provider: { fontSize: 13, color: colors.gray },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 10, fontWeight: 'bold', color: 'white' },
  equipmentInfo: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 6 },
  equipmentText: { fontSize: 13, color: '#FF9800', fontWeight: '600' },
  policyDetails: { borderTopWidth: 1, borderTopColor: '#F0F0F0', paddingTop: 12 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  detailLabel: { fontSize: 13, color: colors.gray },
  detailValue: { fontSize: 13, color: '#333', fontWeight: '600' },
  expiringText: { color: '#FF9800' },
  warningBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF3E0', padding: 8, borderRadius: 8, marginTop: 8, gap: 6 },
  warningText: { fontSize: 12, color: '#FF9800', fontWeight: '600' },
});

export default InsuranceListScreen;
