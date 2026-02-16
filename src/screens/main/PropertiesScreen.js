import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  Image,
  Platform,
  Alert,
  Switch,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { useVendorEquipment } from '../../hooks/useEquipment';
import { toggleEquipmentAvailability } from '../../api/supabase/equipment.service';
import { colors, typography, spacing } from '../../themes';
import PropertyCard from '../../components/ui/PropertyCard';

const PropertiesScreen = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector((state) => state.user);
  
  // Fetch vendor's own equipment using proper database connection
  const { data: properties, loading, error, refetch } = useVendorEquipment(userInfo?.id);

  const [refreshing, setRefreshing] = useState(false);
  const [togglingAvailability, setTogglingAvailability] = useState({});

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleToggleAvailability = async (equipmentId, currentStatus) => {
    const newStatus = !currentStatus;
    
    setTogglingAvailability(prev => ({ ...prev, [equipmentId]: true }));
    
    const result = await toggleEquipmentAvailability(equipmentId, newStatus);
    
    if (result.success) {
      Alert.alert(
        'Success',
        `Equipment marked as ${newStatus ? 'available' : 'unavailable'}`,
        [{ text: 'OK' }]
      );
      await refetch(); // Refresh the list
    } else {
      Alert.alert('Error', result.error || 'Failed to update availability');
    }
    
    setTogglingAvailability(prev => ({ ...prev, [equipmentId]: false }));
  };

  const handleAddProperty = () => {
    navigation.navigate('AddPropertyTab', { screen: 'AddProperty' });
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconContainer}>
        <MaterialCommunityIcons name="clipboard-text-outline" size={64} color="#CCC" />
      </View>
      <Text style={styles.emptyTitle}>No Properties Listed</Text>
      <Text style={styles.emptySubtitle}>You haven't listed any equipment yet.</Text>
      <TouchableOpacity style={styles.addButton} onPress={handleAddProperty}>
        <Text style={styles.addButtonText}>Add Your First Property</Text>
      </TouchableOpacity>
    </View>
  );

  const renderGuestState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconContainer}>
        <MaterialCommunityIcons name="lock-outline" size={64} color="#CCC" />
      </View>
      <Text style={styles.emptyTitle}>Sign In Required</Text>
      <Text style={styles.emptySubtitle}>Please log in to manage your inventory.</Text>
      <TouchableOpacity 
        style={styles.addButton} 
        onPress={() => navigation.navigate('Login')}
      >
        <Text style={styles.addButtonText}>Sign In</Text>
      </TouchableOpacity>
    </View>
  );

  if (!userInfo) {
    return (
        <View style={styles.container}>
             {/* Header */}
            <View style={styles.header}>
                <LinearGradient
                    colors={['#263238', '#37474F']}
                    style={styles.headerGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                >
                    <View style={styles.headerContent}>
                        <Text style={styles.headerTitle}>My Properties</Text>
                    </View>
                </LinearGradient>
            </View>
            {renderGuestState()}
        </View>
    );
  }

  return (
    <View style={styles.container}>
      
      {/* Header */}
      <View style={styles.header}>
        <LinearGradient
            colors={['#263238', '#37474F']}
            style={styles.headerGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
        >
            <View style={styles.headerContent}>
                <View>
                    <Text style={styles.headerTitle}>My Properties</Text>
                    <Text style={styles.headerSubtitle}>
                      {properties?.length || 0} {properties?.length === 1 ? 'listing' : 'listings'}
                    </Text>
                </View>
                <TouchableOpacity onPress={handleAddProperty} style={styles.headerAddButton}>
                    <MaterialCommunityIcons name="plus" size={24} color="#FF9800" />
                </TouchableOpacity>
            </View>
        </LinearGradient>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {loading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#FF9800" />
            <Text style={styles.loadingText}>Loading your properties...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <MaterialCommunityIcons name="alert-circle-outline" size={48} color={colors.danger} />
            <Text style={styles.errorText}>Failed to load properties</Text>
            <TouchableOpacity style={styles.retryButton} onPress={refetch}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={properties}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
                <View style={styles.cardWrapper}>
                    <TouchableOpacity 
                      onPress={() => navigation.navigate('PropertyDetails', { equipment: item })}
                      style={{ flex: 1 }}
                    >
                      <PropertyCard property={item} />
                    </TouchableOpacity>
                    
                    {/* Status Badge Overlay - using database field is_active */}
                    <View style={[
                        styles.statusBadge, 
                        { backgroundColor: item.is_active ? '#4CAF50' : colors.gray }
                    ]}>
                        <Text style={styles.statusText}>
                            {item.is_active ? 'Active' : 'Inactive'}
                        </Text>
                    </View>
                    {/* Availability Badge - using database field is_available */}
                    {item.is_active && (
                      <View style={[
                          styles.availabilityBadge, 
                          { backgroundColor: item.is_available ? '#FF9800' : colors.danger }
                      ]}>
                          <Text style={styles.statusText}>
                              {item.is_available ? 'Available' : 'Rented'}
                          </Text>
                      </View>
                    )}
                    
                    {/* UC-18: Edit Button */}
                    <TouchableOpacity
                      style={styles.editButton}
                      onPress={() => navigation.navigate('EditProperty', { equipment: item })}
                    >
                      <MaterialCommunityIcons name="pencil" size={18} color="white" />
                    </TouchableOpacity>
                    
                    {/* Availability Toggle - UC-14 */}
                    {item.is_active && item.verification_status === 'verified' && (
                      <View style={styles.availabilityToggleContainer}>
                        <Text style={styles.toggleLabel}>
                          {item.is_available ? 'Available for Rent' : 'Unavailable'}
                        </Text>
                        <Switch
                          value={item.is_available}
                          onValueChange={() => handleToggleAvailability(item.id, item.is_available)}
                          disabled={togglingAvailability[item.id]}
                          trackColor={{ false: '#ccc', true: '#FF9800' }}
                          thumbColor={item.is_available ? '#FFF' : '#f4f3f4'}
                        />
                      </View>
                    )}
                </View>
            )}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={renderEmptyState}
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
      </View>

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    height: Platform.OS === 'ios' ? 100 : 80,
    zIndex: 10,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 2 },
      android: { elevation: 4 },
      web: { boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)' },
    }),
  },
  headerGradient: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 15,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  headerAddButton: {
    backgroundColor: 'rgba(255,152,0,0.2)',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,152,0,0.3)',
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: colors.gray,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorText: {
    fontSize: 16,
    color: colors.danger,
    marginTop: 12,
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
  },
  retryButtonText: {
    color: colors.white,
    fontWeight: 'bold',
    fontSize: 14,
  },
  listContent: {
    padding: 16,
    paddingBottom: 80,
  },
  cardWrapper: {
    marginBottom: 16,
    position: 'relative',
  },
  statusBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    zIndex: 2,
  },
  availabilityBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    zIndex: 2,
  },
  editButton: {
    position: 'absolute',
    bottom: 70,
    right: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FF9800',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 3 },
      android: { elevation: 4 },
    }),
  },
  statusText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  availabilityToggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    marginTop: -1,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  toggleLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    marginTop: 60,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 8,
    color: '#333',
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 32,
  },
  addButton: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 25,
    shadowColor: '#FF9800',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  addButtonText: {
    color: colors.white,
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default PropertiesScreen;
