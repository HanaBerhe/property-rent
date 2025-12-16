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
import { fetchContracts } from '../../store/slices/contractsSlice';
import HomeButton from '../../components/ui/HomeButton';

const ContractListScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { contracts, loading, error } = useSelector(state => state.contracts);
  const { userInfo } = useSelector(state => state.user);

  useEffect(() => {
    // Fetch contracts when component mounts
    dispatch(fetchContracts());
  }, [dispatch]);

  const renderContractItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.contractCard}
      onPress={() => navigation.navigate('ContractDetails', { contractId: item.id })}
    >
      <View style={styles.contractHeader}>
        <Text style={styles.contractTitle}>{item.machineryType}</Text>
        <Text style={[styles.contractStatus, getStatusStyle(item.status)]}>
          {item.status}
        </Text>
      </View>
      
      <View style={styles.contractDetails}>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Lessee:</Text> {item.lesseeCompanyName}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Lessor:</Text> {item.lessorCompanyName}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Period:</Text> {item.startDate} to {item.endDate}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Amount:</Text> {formatCurrency(item.totalContractAmount)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const getStatusStyle = (status) => {
    switch (status) {
      case 'draft':
        return styles.statusDraft;
      case 'pending_signature':
        return styles.statusPendingSignature;
      case 'signed':
        return styles.statusSigned;
      case 'active':
        return styles.statusActive;
      case 'completed':
        return styles.statusCompleted;
      case 'terminated':
        return styles.statusTerminated;
      default:
        return styles.statusDefault;
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'ETB'
    }).format(amount);
  };

  return (
    <ScrollView style={styles.container}>
      <HomeButton />
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Contracts</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => navigation.navigate('CreateContract')}
        >
          <IconButton 
            icon="plus" 
            size={24} 
            iconColor={colors.white} 
          />
        </TouchableOpacity>
      </View>

      {/* Contracts List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <Text>Loading contracts...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text>Error loading contracts: {error}</Text>
        </View>
      ) : (
        <FlatList
          data={contracts}
          renderItem={renderContractItem}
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
  addButton: {
    backgroundColor: colors.secondary,
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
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
  contractCard: {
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
  contractHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  contractTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  contractStatus: {
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    overflow: 'hidden',
  },
  statusDraft: {
    backgroundColor: '#FFEAA7',
    color: '#2D3436',
  },
  statusPendingSignature: {
    backgroundColor: '#74B9FF',
    color: colors.white,
  },
  statusSigned: {
    backgroundColor: '#0984E3',
    color: colors.white,
  },
  statusActive: {
    backgroundColor: '#00B894',
    color: colors.white,
  },
  statusCompleted: {
    backgroundColor: '#6C5CE7',
    color: colors.white,
  },
  statusTerminated: {
    backgroundColor: '#E17055',
    color: colors.white,
  },
  statusDefault: {
    backgroundColor: '#DDDDDD',
    color: '#666666',
  },
  contractDetails: {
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

export default ContractListScreen;