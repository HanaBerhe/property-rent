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

const AdminDisputesScreen = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector(state => state.user);
  
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadDisputes = useCallback(async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('disputes')
        .select(`
          *,
          raised_by_profile:raised_by (full_name, email, role),
          against_user_profile:against_user (full_name, email, role),
          booking:booking_id (
            id,
            equipment:equipment_id (title)
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDisputes(data || []);
    } catch (error) {
      console.error('Load disputes error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadDisputes();
    }, [loadDisputes])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDisputes();
    setRefreshing(false);
  };

  const getStatusColor = (status) => {
    const colors = { open: '#2196F3', in_progress: '#FF9800', resolved: '#4CAF50' };
    return colors[status] || '#9E9E9E';
  };

  const renderDisputeItem = ({ item }) => (
    <TouchableOpacity
      style={styles.disputeCard}
      onPress={() => navigation.navigate('DisputeDetails', { disputeId: item.id })}
    >
      <View style={styles.disputeHeader}>
        <View style={[styles.statusDot, { backgroundColor: getStatusColor(item.status) }]} />
        <View style={styles.disputeInfo}>
          <Text style={styles.disputeTitle} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.disputeCategory}>{item.category || 'General'}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
        </View>
      </View>
      <Text style={styles.disputeDescription} numberOfLines={2}>{item.description}</Text>
      <View style={styles.disputeFooter}>
        <Text style={styles.footerText}>
          {item.raised_by_profile?.full_name} vs {item.against_user_profile?.full_name}
        </Text>
        <Text style={styles.footerDate}>
          {new Date(item.created_at).toLocaleDateString()}
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (userInfo?.role !== 'admin') {
    return (
      <View style={styles.centerContainer}>
        <MaterialCommunityIcons name="shield-lock" size={64} color="#CCC" />
        <Text style={styles.errorText}>Admin access required</Text>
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
            <Text style={styles.headerTitle}>Admin Disputes</Text>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      <View style={styles.statsBanner}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{disputes.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {disputes.filter(d => d.status === 'open' || d.status === 'in_progress').length}
          </Text>
          <Text style={styles.statLabel}>Active</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {disputes.filter(d => d.status === 'resolved').length}
          </Text>
          <Text style={styles.statLabel}>Resolved</Text>
        </View>
      </View>

      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF9800" />
          <Text style={styles.loadingText}>Loading disputes...</Text>
        </View>
      ) : (
        <FlatList
          data={disputes}
          renderItem={renderDisputeItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF9800']} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="gavel" size={64} color="#CCC" />
              <Text style={styles.emptyText}>No disputes found</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  errorText: { fontSize: 16, color: colors.gray, marginTop: 16 },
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
  statsBanner: {
    flexDirection: 'row',
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginVertical: 16,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  statLabel: { fontSize: 12, color: colors.gray, marginTop: 4 },
  statDivider: { width: 1, backgroundColor: '#E0E0E0', marginHorizontal: 8 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, fontSize: 14, color: colors.gray },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyText: { fontSize: 18, fontWeight: '600', color: '#333', marginTop: 16 },
  listContainer: { padding: 16 },
  disputeCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
  },
  disputeHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  statusDot: { width: 12, height: 12, borderRadius: 6, marginRight: 12 },
  disputeInfo: { flex: 1 },
  disputeTitle: { fontSize: 16, fontWeight: '700', color: '#333' },
  disputeCategory: { fontSize: 12, color: colors.gray },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 10, fontWeight: 'bold', color: 'white' },
  disputeDescription: { fontSize: 14, color: '#666', marginBottom: 12 },
  disputeFooter: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 12, borderTopWidth: 1, borderTopColor: '#F0F0F0' },
  footerText: { fontSize: 13, color: colors.gray },
  footerDate: { fontSize: 13, color: colors.gray },
});

export default AdminDisputesScreen;
