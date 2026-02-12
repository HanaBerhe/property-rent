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
  SafeAreaView,
  StatusBar,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { IconButton } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { useVendorEquipment } from '../../hooks/useEquipment';
import colors from '../../themes/colors';
import PropertyCard from '../../components/ui/PropertyCard';

const PropertiesScreen = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector((state) => state.user);
  
  // Fetch vendor's own equipment
  const { data: properties, loading, error, refetch } = useVendorEquipment(userInfo?.id);

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleAddProperty = () => {
    navigation.navigate('AddPropertyTab', { screen: 'AddProperty' });
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <MaterialCommunityIcons name="clipboard-text-outline" size={64} color="#CCC" />
      <Text style={styles.emptyTitle}>No Properties Listed</Text>
      <Text style={styles.emptySubtitle}>You haven't listed any equipment yet.</Text>
      <TouchableOpacity style={styles.addButton} onPress={handleAddProperty}>
        <Text style={styles.addButtonText}>Add Your First Property</Text>
      </TouchableOpacity>
    </View>
  );

  const renderGuestState = () => (
    <View style={styles.emptyContainer}>
      <MaterialCommunityIcons name="lock-outline" size={64} color="#CCC" />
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
             <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
             {/* Header */}
            <View style={styles.header}>
                <LinearGradient
                    colors={['#0F2027', '#203A43', '#2C5364']}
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
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      {/* Header */}
      <View style={styles.header}>
        <LinearGradient
            colors={['#0F2027', '#203A43', '#2C5364']}
            style={styles.headerGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
        >
            <View style={styles.headerContent}>
                <View>
                    <Text style={styles.headerTitle}>My Properties</Text>
                    <Text style={styles.headerSubtitle}>Manage your {properties?.length || 0} listings</Text>
                </View>
                <TouchableOpacity onPress={handleAddProperty} style={styles.headerAddButton}>
                    <MaterialCommunityIcons name="plus" size={24} color={colors.primary} />
                </TouchableOpacity>
            </View>
        </LinearGradient>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {loading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <FlatList
            data={properties}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
                <View style={styles.cardWrapper}>
                    <PropertyCard property={item} onPress={() => navigation.navigate('PropertyDetails', { equipment: item })} />
                    {/* Status Badge Overlay */}
                    <View style={[
                        styles.statusBadge, 
                        { backgroundColor: item.is_active ? colors.success : colors.gray }
                    ]}>
                        <Text style={styles.statusText}>
                            {item.is_active ? 'Active' : 'Inactive'}
                        </Text>
                    </View>
                </View>
            )}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={renderEmptyState}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
            }
          />
        )}
      </View>

      {/* FAB for Add Property (Optional duplicate of header button for ease of use) */}
      {/* {properties?.length > 0 && (
          <TouchableOpacity style={styles.fab} onPress={handleAddProperty}>
              <MaterialCommunityIcons name="plus" size={30} color="black" />
          </TouchableOpacity>
      )} */}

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
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 8,
    borderRadius: 12,
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
    paddingBottom: 80, // Space for FAB
  },
  cardWrapper: {
    marginBottom: 16,
    position: 'relative',
  },
  statusBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    zIndex: 2,
  },
  statusText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    marginTop: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 20,
    color: '#333',
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 30,
  },
  addButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  addButtonText: {
    color: 'black',
    fontWeight: 'bold',
    fontSize: 16,
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: colors.primary,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
});

export default PropertiesScreen;
