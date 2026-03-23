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
  TextInput,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../themes';
import { supabase } from '../../api/supabase/client';

const MachineryListScreen = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector(state => state.user);
  
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const loadEquipment = useCallback(async () => {
    try {
      setLoading(true);

      let query = supabase
        .from('equipment')
        .select('*')
        .order('created_at', { ascending: false });

      if (userInfo?.role === 'vendor') {
        query = query.eq('vendor_id', userInfo.id);
      }

      const { data, error } = await query;
      if (error) throw error;
      setEquipment(data || []);
    } catch (error) {
      console.error('Load equipment error:', error);
    } finally {
      setLoading(false);
    }
  }, [userInfo]);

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

  const filteredEquipment = equipment.filter(item =>
    item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.category?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getCategoryIcon = (category) => {
    const icons = {
      car: 'car',
      construction_machinery: 'excavator',
      field_equipment: 'tractor',
      truck: 'truck',
      other: 'tools',
    };
    return icons[category] || 'tools';
  };

  const renderEquipmentItem = ({ item }) => (
    <TouchableOpacity
      style={styles.equipmentCard}
      onPress={() => navigation.navigate('MachineryDetails', { equipmentId: item.id })}
    >
      <View style={styles.cardHeader}>
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons name={getCategoryIcon(item.category)} size={32} color="#FF9800" />
        </View>
        <View style={styles.equipmentInfo}>
          <Text style={styles.equipmentTitle}>{item.title}</Text>
          <Text style={styles.equipmentCategory}>{item.category?.replace('_', ' ').toUpperCase()}</Text>
        </View>
        <View style={[styles.statusDot, { backgroundColor: item.is_available ? '#4CAF50' : '#F44336' }]} />
      </View>

      <View style={styles.equipmentDetails}>
        {item.brand && (
          <View style={styles.detailRow}>
            <MaterialCommunityIcons name="tag" size={14} color={colors.gray} />
            <Text style={styles.detailText}>{item.brand} {item.model}</Text>
          </View>
        )}
        {item.year && (
          <View style={styles.detailRow}>
            <MaterialCommunityIcons name="calendar" size={14} color={colors.gray} />
            <Text style={styles.detailText}>{item.year}</Text>
          </View>
        )}
        <View style={styles.detailRow}>
          <MaterialCommunityIcons name="map-marker" size={14} color={colors.gray} />
          <Text style={styles.detailText}>{item.city}</Text>
        </View>
      </View>

      <View style={styles.cardFooter}>
        <View style={styles.priceContainer}>
          <Text style={styles.priceLabel}>Price/Day</Text>
          <Text style={styles.priceValue}>
            {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'ETB' }).format(item.price_per_day)}
          </Text>
        </View>
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <MaterialCommunityIcons name="calendar-check" size={16} color="#FF9800" />
            <Text style={styles.statText}>{item.total_bookings || 0}</Text>
          </View>
          <View style={styles.statItem}>
            <MaterialCommunityIcons name="star" size={16} color="#FF9800" />
            <Text style={styles.statText}>{item.average_rating?.toFixed(1) || '0.0'}</Text>
          </View>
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
            <Text style={styles.headerTitle}>Machinery List</Text>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      <View style={styles.searchContainer}>
        <MaterialCommunityIcons name="magnify" size={20} color={colors.gray} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search equipment..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor={colors.gray}
        />
      </View>

      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF9800" />
          <Text style={styles.loadingText}>Loading equipment...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredEquipment}
          renderItem={renderEquipmentItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF9800']} />}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="excavator" size={64} color="#CCC" />
              <Text style={styles.emptyText}>No equipment found</Text>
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
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', marginHorizontal: 16, marginVertical: 12, borderRadius: 12, paddingHorizontal: 12, elevation: 2 },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, height: 44, fontSize: 14, color: '#333' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, fontSize: 14, color: colors.gray },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyText: { fontSize: 18, fontWeight: '600', color: '#333', marginTop: 16 },
  listContainer: { padding: 16 },
  equipmentCard: { backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 12, elevation: 2 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  iconContainer: { width: 56, height: 56, borderRadius: 12, backgroundColor: '#FFF3E0', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  equipmentInfo: { flex: 1 },
  equipmentTitle: { fontSize: 16, fontWeight: '700', color: '#333', marginBottom: 4 },
  equipmentCategory: { fontSize: 11, color: colors.gray, fontWeight: '600' },
  statusDot: { width: 12, height: 12, borderRadius: 6 },
  equipmentDetails: { marginBottom: 12, gap: 6 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  detailText: { fontSize: 13, color: colors.gray },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#F0F0F0', paddingTop: 12 },
  priceContainer: {},
  priceLabel: { fontSize: 11, color: colors.gray, marginBottom: 2 },
  priceValue: { fontSize: 16, fontWeight: 'bold', color: '#FF9800' },
  statsContainer: { flexDirection: 'row', gap: 12 },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statText: { fontSize: 13, color: '#333', fontWeight: '600' },
});

export default MachineryListScreen;
