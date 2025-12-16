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

const MachineryListScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { machinery, loading, error } = useSelector(state => state.machinery);
  const { userInfo } = useSelector(state => state.user);

  useEffect(() => {
    // Fetch machinery when component mounts
    dispatch(fetchMachinery());
  }, [dispatch]);

  const renderMachineryItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.machineryCard}
      onPress={() => navigation.navigate('MachineryDetails', { machineryId: item.id })}
    >
      <View style={styles.machineryHeader}>
        <Text style={styles.machineryTitle}>{item.type}</Text>
        <Text style={[styles.machineryStatus, getStatusStyle(item.status)]}>
          {item.status}
        </Text>
      </View>
      
      <View style={styles.machineryDetails}>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Plate Number:</Text> {item.plateNumber}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Engine Number:</Text> {item.engineNumber}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Last Updated:</Text> {formatDate(item.lastUpdated)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const getStatusStyle = (status) => {
    switch (status) {
      case 'operational':
        return styles.statusOperational;
      case 'under_maintenance':
        return styles.statusMaintenance;
      case 'out_of_service':
        return styles.statusOutOfService;
      case 'breakdown':
        return styles.statusBreakdown;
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
      {/* Back Button */}
      <TouchableOpacity 
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <IconButton 
          icon="arrow-left" 
          size={24} 
          iconColor={colors.white} 
        />
      </TouchableOpacity>
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Machinery</Text>
      </View>

      {/* Machinery List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <Text>Loading machinery...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text>Error loading machinery: {error}</Text>
        </View>
      ) : (
        <FlatList
          data={machinery}
          renderItem={renderMachineryItem}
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
  backButton: {
    position: 'absolute',
    top: 40,
    left: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 20,
    zIndex: 100,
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
  machineryCard: {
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
  machineryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  machineryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  machineryStatus: {
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    overflow: 'hidden',
  },
  statusOperational: {
    backgroundColor: '#00B894',
    color: colors.white,
  },
  statusMaintenance: {
    backgroundColor: '#74B9FF',
    color: colors.white,
  },
  statusOutOfService: {
    backgroundColor: '#E17055',
    color: colors.white,
  },
  statusBreakdown: {
    backgroundColor: '#E17055',
    color: colors.white,
  },
  statusDefault: {
    backgroundColor: '#DDDDDD',
    color: '#666666',
  },
  machineryDetails: {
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

export default MachineryListScreen;