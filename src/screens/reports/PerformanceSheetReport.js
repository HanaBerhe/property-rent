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

const PerformanceSheetReport = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector(state => state.user);
  
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({ totalHours: 0, totalFuel: 0, avgEfficiency: 0, totalRecords: 0 });

  const loadRecords = useCallback(async () => {
    try {
      setLoading(true);

      let query = supabase
        .from('performance_records')
        .select(`
          *,
          equipment:equipment_id (title, category)
        `)
        .order('record_date', { ascending: false });

      if (userInfo?.role === 'vendor') {
        query = query.eq('vendor_id', userInfo.id);
      }

      const { data, error } = await query;
      if (error) throw error;

      setRecords(data || []);

      // Calculate stats
      const totalHours = data?.reduce((sum, r) => sum + (parseFloat(r.hours_used) || 0), 0) || 0;
      const totalFuel = data?.reduce((sum, r) => sum + (parseFloat(r.fuel_consumed) || 0), 0) || 0;
      const avgEfficiency = data?.length > 0
        ? data.reduce((sum, r) => sum + (r.efficiency_rating || 0), 0) / data.length
        : 0;

      setStats({
        totalHours: totalHours.toFixed(1),
        totalFuel: totalFuel.toFixed(1),
        avgEfficiency: avgEfficiency.toFixed(1),
        totalRecords: data?.length || 0,
      });
    } catch (error) {
      console.error('Load records error:', error);
    } finally {
      setLoading(false);
    }
  }, [userInfo]);

  useFocusEffect(
    useCallback(() => {
      loadRecords();
    }, [loadRecords])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadRecords();
    setRefreshing(false);
  };

  const renderRecordItem = ({ item }) => (
    <View style={styles.recordCard}>
      <View style={styles.recordHeader}>
        <View style={styles.recordInfo}>
          <Text style={styles.equipmentTitle}>{item.equipment?.title || 'N/A'}</Text>
          <Text style={styles.recordDate}>{new Date(item.record_date).toLocaleDateString()}</Text>
        </View>
        <View style={styles.ratingContainer}>
          {[...Array(5)].map((_, i) => (
            <MaterialCommunityIcons
              key={i}
              name={i < (item.efficiency_rating || 0) ? 'star' : 'star-outline'}
              size={14}
              color="#FF9800"
            />
          ))}
        </View>
      </View>

      <View style={styles.metricsGrid}>
        <View style={styles.metricItem}>
          <MaterialCommunityIcons name="clock-outline" size={20} color="#2196F3" />
          <Text style={styles.metricValue}>{item.hours_used || 0}h</Text>
          <Text style={styles.metricLabel}>Hours</Text>
        </View>
        <View style={styles.metricItem}>
          <MaterialCommunityIcons name="gas-station" size={20} color="#4CAF50" />
          <Text style={styles.metricValue}>{item.fuel_consumed || 0}L</Text>
          <Text style={styles.metricLabel}>Fuel</Text>
        </View>
        <View style={styles.metricItem}>
          <MaterialCommunityIcons name="map-marker-distance" size={20} color="#FF9800" />
          <Text style={styles.metricValue}>{item.distance_traveled || 0}km</Text>
          <Text style={styles.metricLabel}>Distance</Text>
        </View>
      </View>

      {item.work_location && (
        <View style={styles.locationRow}>
          <MaterialCommunityIcons name="map-marker" size={14} color={colors.gray} />
          <Text style={styles.locationText}>{item.work_location}</Text>
        </View>
      )}

      {item.operator_name && (
        <View style={styles.operatorRow}>
          <MaterialCommunityIcons name="account" size={14} color={colors.gray} />
          <Text style={styles.operatorText}>Operator: {item.operator_name}</Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <LinearGradient colors={['#263238', '#37474F']} style={styles.headerGradient}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <MaterialCommunityIcons name="arrow-left" size={24} color="white" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Performance Sheet</Text>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <MaterialCommunityIcons name="clock-outline" size={24} color="#2196F3" />
          <Text style={styles.statValue}>{stats.totalHours}h</Text>
          <Text style={styles.statLabel}>Total Hours</Text>
        </View>
        <View style={styles.statCard}>
          <MaterialCommunityIcons name="gas-station" size={24} color="#4CAF50" />
          <Text style={styles.statValue}>{stats.totalFuel}L</Text>
          <Text style={styles.statLabel}>Total Fuel</Text>
        </View>
        <View style={styles.statCard}>
          <MaterialCommunityIcons name="star" size={24} color="#FF9800" />
          <Text style={styles.statValue}>{stats.avgEfficiency}</Text>
          <Text style={styles.statLabel}>Avg Rating</Text>
        </View>
      </View>

      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF9800" />
          <Text style={styles.loadingText}>Loading performance data...</Text>
        </View>
      ) : (
        <FlatList
          data={records}
          renderItem={renderRecordItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF9800']} />}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="chart-line" size={64} color="#CCC" />
              <Text style={styles.emptyText}>No performance records found</Text>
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
  statsContainer: { flexDirection: 'row', padding: 16, gap: 12 },
  statCard: { flex: 1, backgroundColor: 'white', borderRadius: 12, padding: 12, alignItems: 'center', elevation: 2 },
  statValue: { fontSize: 18, fontWeight: 'bold', color: '#333', marginTop: 8 },
  statLabel: { fontSize: 11, color: colors.gray, marginTop: 4, textAlign: 'center' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, fontSize: 14, color: colors.gray },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyText: { fontSize: 18, fontWeight: '600', color: '#333', marginTop: 16 },
  listContainer: { padding: 16 },
  recordCard: { backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 12, elevation: 2 },
  recordHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  recordInfo: { flex: 1 },
  equipmentTitle: { fontSize: 15, fontWeight: '700', color: '#333', marginBottom: 4 },
  recordDate: { fontSize: 12, color: colors.gray },
  ratingContainer: { flexDirection: 'row', gap: 2 },
  metricsGrid: { flexDirection: 'row', marginBottom: 12, gap: 12 },
  metricItem: { flex: 1, alignItems: 'center', backgroundColor: '#F9F9F9', borderRadius: 8, padding: 8 },
  metricValue: { fontSize: 16, fontWeight: 'bold', color: '#333', marginTop: 4 },
  metricLabel: { fontSize: 11, color: colors.gray, marginTop: 2 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  locationText: { fontSize: 13, color: colors.gray },
  operatorRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  operatorText: { fontSize: 13, color: colors.gray },
});

export default PerformanceSheetReport;
