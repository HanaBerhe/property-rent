import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  RefreshControl,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../themes';
import { supabase } from '../../api/supabase/client';

const MachineryDetailsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { equipmentId } = route.params;
  const { userInfo } = useSelector(state => state.user);
  
  const [equipment, setEquipment] = useState(null);
  const [maintenanceRecords, setMaintenanceRecords] = useState([]);
  const [performanceRecords, setPerformanceRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);

      // Load equipment details
      const { data: equipmentData, error: equipmentError } = await supabase
        .from('equipment')
        .select('*')
        .eq('id', equipmentId)
        .single();

      if (equipmentError) throw equipmentError;
      setEquipment(equipmentData);

      // Load maintenance records
      const { data: maintenanceData, error: maintenanceError } = await supabase
        .from('maintenance_records')
        .select('*')
        .eq('equipment_id', equipmentId)
        .order('maintenance_date', { ascending: false })
        .limit(5);

      if (!maintenanceError) setMaintenanceRecords(maintenanceData || []);

      // Load performance records
      const { data: performanceData, error: performanceError } = await supabase
        .from('performance_records')
        .select('*')
        .eq('equipment_id', equipmentId)
        .order('record_date', { ascending: false })
        .limit(5);

      if (!performanceError) setPerformanceRecords(performanceData || []);
    } catch (error) {
      console.error('Load data error:', error);
    } finally {
      setLoading(false);
    }
  }, [equipmentId]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF9800" />
        <Text style={styles.loadingText}>Loading details...</Text>
      </View>
    );
  }

  if (!equipment) {
    return (
      <View style={styles.errorContainer}>
        <MaterialCommunityIcons name="alert-circle" size={64} color="#F44336" />
        <Text style={styles.errorText}>Equipment not found</Text>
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
            <Text style={styles.headerTitle}>Equipment Details</Text>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF9800']} />}
      >
        <View style={styles.infoCard}>
          <View style={styles.titleRow}>
            <Text style={styles.equipmentTitle}>{equipment.title}</Text>
            <View style={[styles.statusBadge, { backgroundColor: equipment.is_available ? '#4CAF50' : '#F44336' }]}>
              <Text style={styles.statusText}>{equipment.is_available ? 'AVAILABLE' : 'UNAVAILABLE'}</Text>
            </View>
          </View>
          <Text style={styles.category}>{equipment.category?.replace('_', ' ').toUpperCase()}</Text>
          
          <View style={styles.detailsGrid}>
            <View style={styles.detailItem}>
              <MaterialCommunityIcons name="tag" size={20} color="#FF9800" />
              <Text style={styles.detailLabel}>Brand</Text>
              <Text style={styles.detailValue}>{equipment.brand || 'N/A'}</Text>
            </View>
            <View style={styles.detailItem}>
              <MaterialCommunityIcons name="cog" size={20} color="#FF9800" />
              <Text style={styles.detailLabel}>Model</Text>
              <Text style={styles.detailValue}>{equipment.model || 'N/A'}</Text>
            </View>
            <View style={styles.detailItem}>
              <MaterialCommunityIcons name="calendar" size={20} color="#FF9800" />
              <Text style={styles.detailLabel}>Year</Text>
              <Text style={styles.detailValue}>{equipment.year || 'N/A'}</Text>
            </View>
            <View style={styles.detailItem}>
              <MaterialCommunityIcons name="map-marker" size={20} color="#FF9800" />
              <Text style={styles.detailLabel}>Location</Text>
              <Text style={styles.detailValue}>{equipment.city}</Text>
            </View>
          </View>

          <View style={styles.priceSection}>
            <Text style={styles.priceLabel}>Price per Day</Text>
            <Text style={styles.priceValue}>
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'ETB' }).format(equipment.price_per_day)}
            </Text>
          </View>
        </View>

        {userInfo?.role === 'vendor' && (
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate('AddMaintenance', { equipmentId })}
            >
              <MaterialCommunityIcons name="wrench" size={20} color="white" />
              <Text style={styles.actionButtonText}>Add Maintenance</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate('AddPerformance', { equipmentId })}
            >
              <MaterialCommunityIcons name="chart-line" size={20} color="white" />
              <Text style={styles.actionButtonText}>Add Performance</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Maintenance</Text>
            <Text style={styles.sectionCount}>{maintenanceRecords.length}</Text>
          </View>
          {maintenanceRecords.length > 0 ? (
            maintenanceRecords.map((record) => (
              <View key={record.id} style={styles.recordCard}>
                <View style={styles.recordHeader}>
                  <MaterialCommunityIcons name="wrench" size={20} color="#FF9800" />
                  <Text style={styles.recordType}>{record.maintenance_type?.toUpperCase()}</Text>
                  <Text style={styles.recordDate}>{new Date(record.maintenance_date).toLocaleDateString()}</Text>
                </View>
                <Text style={styles.recordDescription}>{record.description}</Text>
                {record.cost && (
                  <Text style={styles.recordCost}>
                    Cost: {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'ETB' }).format(record.cost)}
                  </Text>
                )}
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No maintenance records</Text>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Performance</Text>
            <Text style={styles.sectionCount}>{performanceRecords.length}</Text>
          </View>
          {performanceRecords.length > 0 ? (
            performanceRecords.map((record) => (
              <View key={record.id} style={styles.recordCard}>
                <View style={styles.recordHeader}>
                  <MaterialCommunityIcons name="chart-line" size={20} color="#FF9800" />
                  <Text style={styles.recordType}>PERFORMANCE</Text>
                  <Text style={styles.recordDate}>{new Date(record.record_date).toLocaleDateString()}</Text>
                </View>
                {record.hours_used && (
                  <Text style={styles.recordDetail}>Hours: {record.hours_used}h</Text>
                )}
                {record.fuel_consumed && (
                  <Text style={styles.recordDetail}>Fuel: {record.fuel_consumed}L</Text>
                )}
                {record.efficiency_rating && (
                  <View style={styles.ratingRow}>
                    <Text style={styles.recordDetail}>Efficiency:</Text>
                    {[...Array(5)].map((_, i) => (
                      <MaterialCommunityIcons
                        key={i}
                        name={i < record.efficiency_rating ? 'star' : 'star-outline'}
                        size={16}
                        color="#FF9800"
                      />
                    ))}
                  </View>
                )}
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No performance records</Text>
          )}
        </View>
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
  scrollView: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F5F5F5' },
  loadingText: { marginTop: 12, fontSize: 14, color: colors.gray },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F5F5F5' },
  errorText: { fontSize: 18, fontWeight: '600', color: '#333', marginTop: 16 },
  infoCard: { backgroundColor: 'white', margin: 16, borderRadius: 12, padding: 16, elevation: 2 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  equipmentTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', flex: 1 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, marginLeft: 8 },
  statusText: { fontSize: 10, fontWeight: 'bold', color: 'white' },
  category: { fontSize: 13, color: colors.gray, marginBottom: 16 },
  detailsGrid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16 },
  detailItem: { width: '50%', marginBottom: 16, alignItems: 'center' },
  detailLabel: { fontSize: 12, color: colors.gray, marginTop: 4 },
  detailValue: { fontSize: 14, fontWeight: '600', color: '#333', marginTop: 2 },
  priceSection: { borderTopWidth: 1, borderTopColor: '#F0F0F0', paddingTop: 16, alignItems: 'center' },
  priceLabel: { fontSize: 13, color: colors.gray, marginBottom: 4 },
  priceValue: { fontSize: 24, fontWeight: 'bold', color: '#FF9800' },
  actionButtons: { flexDirection: 'row', marginHorizontal: 16, marginBottom: 16, gap: 12 },
  actionButton: { flex: 1, flexDirection: 'row', backgroundColor: '#FF9800', paddingVertical: 12, borderRadius: 12, justifyContent: 'center', alignItems: 'center', gap: 8, elevation: 2 },
  actionButtonText: { fontSize: 14, fontWeight: '600', color: 'white' },
  section: { backgroundColor: 'white', marginHorizontal: 16, marginBottom: 16, borderRadius: 12, padding: 16, elevation: 2 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  sectionCount: { fontSize: 14, fontWeight: '600', color: '#FF9800' },
  recordCard: { backgroundColor: '#F9F9F9', borderRadius: 8, padding: 12, marginBottom: 8 },
  recordHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 8 },
  recordType: { fontSize: 12, fontWeight: '600', color: '#333', flex: 1 },
  recordDate: { fontSize: 11, color: colors.gray },
  recordDescription: { fontSize: 13, color: '#333', marginBottom: 4 },
  recordCost: { fontSize: 13, fontWeight: '600', color: '#FF9800', marginTop: 4 },
  recordDetail: { fontSize: 13, color: colors.gray, marginBottom: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  emptyText: { fontSize: 14, color: colors.gray, textAlign: 'center', paddingVertical: 16 },
});

export default MachineryDetailsScreen;
