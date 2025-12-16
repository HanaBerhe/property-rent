import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { IconButton } from 'react-native-paper';
import colors from '../../themes/colors';
import { fetchMachinery } from '../../store/slices/machinerySlice';
import HomeButton from '../../components/ui/HomeButton';

const InsuranceListScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { machinery, loading, error } = useSelector(state => state.machinery);
  const { userInfo } = useSelector(state => state.user);

  useEffect(() => {
    // Fetch machinery when component mounts
    dispatch(fetchMachinery());
  }, [dispatch]);

  // Filter machinery with insurance information
  const insuredMachinery = machinery.filter(machine => machine.insurance);

  const renderInsuranceItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.insuranceCard}
      onPress={() => navigation.navigate('InsuranceDetails', { machineryId: item.id })}
    >
      <View style={styles.insuranceHeader}>
        <Text style={styles.machineType}>{item.type}</Text>
        <Text style={[styles.insuranceStatus, getStatusStyle(item.insurance.status)]}>
          {item.insurance.status}
        </Text>
      </View>
      
      <View style={styles.insuranceDetails}>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Plate Number:</Text> {item.plateNumber}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Expiry Date:</Text> {formatDate(item.insurance.expiryDate)}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Claims:</Text> {item.insurance.claims ? item.insurance.claims.length : 0}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const getStatusStyle = (status) => {
    switch (status) {
      case 'active':
        return styles.statusActive;
      case 'expired':
        return styles.statusExpired;
      case 'pending':
        return styles.statusPending;
      default:
        return styles.statusDefault;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <ScrollView style={styles.container}>
      <HomeButton />
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Insurance</Text>
      </View>

      {/* Insurance List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <Text>Loading insurance data...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text>Error loading insurance data: {error}</Text>
        </View>
      ) : (
        <FlatList
          data={insuredMachinery}
          renderItem={renderInsuranceItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
        />
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: colors.primary,
    paddingTop: 80, // Add extra padding to account for the home button
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.white,
  },
  listContainer: {
    padding: 20,
    paddingTop: 40, // Add extra padding to account for the home button
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  insuranceCard: {
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    elevation: 3,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  insuranceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  machineType: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  insuranceStatus: {
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    overflow: 'hidden',
  },
  statusActive: {
    backgroundColor: '#00B894',
    color: colors.white,
  },
  statusExpired: {
    backgroundColor: '#E17055',
    color: colors.white,
  },
  statusPending: {
    backgroundColor: '#74B9FF',
    color: colors.white,
  },
  statusDefault: {
    backgroundColor: '#DDDDDD',
    color: '#666666',
  },
  insuranceDetails: {
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
    paddingTop: 10,
  },
  detailText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 5,
  },
  detailLabel: {
    fontWeight: 'bold',
    color: colors.text,
  },
});

export default InsuranceListScreen;