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

const WorkingHoursReport = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector(state => state.user);
  
  const [equipmentData, setEquipmentData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({ totalHours: 0, totalEquipment: 0, avgHoursPerEquipment: 0 });

  const loadData = useCallback(async () => {
    try {
      setLoading(true);

      // Get equipment list
      let equipmentQuery = supabase.from('equipment').select('id, title, category');
      
      if (userInfo?.role === 'vendor') {
        equipmentQuery = equipmentQuery.eq('vendor_id', userInfo.id);
      }

      const { data: equipment, error: equipmentError } = await equipmentQuery;
      if (equipmentError) throw equipmentError;

      // Get performance records for each equipment
      const equipmentWithHours = await Promise.all(
        (equipment || []).map(async (eq) => {
          const { data: perfRecords } = await supabase
            .from('performance_records')
            .select('hours_used, record_date')
            .eq('equipment_id', eq.id)
            .order('record_date', { ascending: false });

          const totalHours = perfRecords?.reduce((sum, r) => sum + (parseFloat(r.hours_used) || 0), 0) || 0;
          const recordCount = perfRecords?.length || 0;
          const lastUsed = perfRecords?.[0]?.record_date || null;

          return {
            ...eq,
            totalHours: totalHours.toFixed(1),
            recordCount,
            lastUsed,
          };
        })
      );

      // Sort by total hours descending
      equipmentWithHours.sort((a, b) => parseFloat(b.totalHours) - parseFloat(a.totalHours));
      setEquipmentData(equipmentWithHours);

      // Calculate stats
      const totalHours = equipmentWithHours.reduce((sum, eq) => sum + parseFloat(eq.totalHours), 0);
      const avgHours = equipmentWithHours.length > 0 ? totalHours / equipmentWithHours.length : 0;

      setStats({
        totalHours: totalHours.toFixed(1),
        totalEquipment: equipmentWithHours.length,
        avgHoursPerEquipment: avgHours.toFixed(1),
      });
    } catch (error) {
      console.error('Load data error:', error);
    } finally {
      setLoading(false);
    }
  }, [userInfo]);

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

  const renderEquipmentItem = ({ item }) => (
    <View style={styles.equipmentCard}>
      <View style={styles.cardHeader}>
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons name="excavator" size={28} color="#FF9800" />
        </View>
        <View style={styles.equipmentInfo}>
          <Text style={styles.equipmentTitle}>{item.title}</Text>
          <Text style={styles.equipmentCategory}>{item.category?.replace('_', ' ').toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.hoursSection}>
        <View style={styles.hoursDisplay}>
          <Text style={styles.hoursValue}>{item.totalHours}</Text>
          <Text style={styles.hoursLabel}>Total Hours</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.recordsDisplay}>
          <Text style={styles.recordsValue}>{item.recordCount}</Text>
          <Text style={styles.recordsLabel}>Records</Text>
        </View>
      </View>

      {item.lastUsed && (
        <View style={styles.lastUsedRow}>
          <MaterialCommunityIcons name="calendar-clock" size={14} color={colors.gray} />
          <Text style={styles.lastUsedText}>
            Last used: {new Date(item.lastUsed).toLocaleDateString()}
          </Text>
        </View>
      )}

      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${Math.min((parseFloat(item.totalHours) / parseFloat(stats.totalHours)) * 100, 100)}%`,
            },
          ]}
        />
      </View>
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
            <Text style={styles.headerTitle}>Working Hours</Text>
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
          <MaterialCommunityIcons name="excavator" size={24} color="#FF9800" />
          <Text style={styles.statValue}>{stats.totalEquipment}</Text>
          <Text style={styles.statLabel}>Equipment</Text>
        </View>
        <View style={styles.statCard}>
          <MaterialCommunityIcons name="chart-bar" size={24} color="#4CAF50" />
          <Text style={styles.statValue}>{stats.avgHoursPerEquipment}h</Text>
          <Text style={styles.statLabel}>Avg/Equipment</Text>
        </View>
      </View>

      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF9800" />
          <Text style={styles.loadingText}>Loading working hours...</Text>
        </View>
      ) : (
        <FlatList
          data={equipmentData}
          renderItem={renderEquipmentItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF9800']} />}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="clock-outline" size={64} color="#CCC" />
              <Text style={styles.emptyText}>No working hours data found</Text>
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
  equipmentCard: { backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 12, elevation: 2 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  iconContainer: { width: 48, height: 48, borderRadius: 12, backgroundColor: '#FFF3E0', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  equipmentInfo: { flex: 1 },
  equipmentTitle: { fontSize: 15, fontWeight: '700', color: '#333', marginBottom: 4 },
  equipmentCategory: { fontSize: 11, color: colors.gray, fontWeight: '600' },
  hoursSection: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  hoursDisplay: { flex: 1, alignItems: 'center' },
  hoursValue: { fontSize: 24, fontWeight: 'bold', color: '#2196F3' },
  hoursLabel: { fontSize: 12, color: colors.gray, marginTop: 4 },
  divider: { width: 1, height: 40, backgroundColor: '#E0E0E0', marginHorizontal: 16 },
  recordsDisplay: { flex: 1, alignItems: 'center' },
  recordsValue: { fontSize: 20, fontWeight: 'bold', color: '#FF9800' },
  recordsLabel: { fontSize: 12, color: colors.gray, marginTop: 4 },
  lastUsedRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
  lastUsedText: { fontSize: 12, color: colors.gray },
  progressBar: { height: 6, backgroundColor: '#F0F0F0', borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#FF9800', borderRadius: 3 },
});

export default WorkingHoursReport;
