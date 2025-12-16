import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation, useRoute } from '@react-navigation/native';
import { IconButton } from 'react-native-paper';
import colors from '../../themes/colors';
import { isLessor } from '../../utils/roleUtils';

const InsuranceDetailsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { machineryId } = route.params;
  const { machinery } = useSelector(state => state.machinery);
  const { userInfo } = useSelector(state => state.user);

  const machine = machinery.find(m => m.id === machineryId);

  if (!machine || !machine.insurance) {
    return (
      <View style={styles.container}>
        <Text>Insurance information not found</Text>
      </View>
    );
  }

  const insurance = machine.insurance;

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'ETB'
    }).format(amount);
  };

  const renderClaimItem = ({ item }) => (
    <View style={styles.claimItem}>
      <View style={styles.claimHeader}>
        <Text style={styles.claimDate}>{formatDate(item.date)}</Text>
        <Text style={[styles.claimStatus, getClaimStatusStyle(item.status)]}>
          {item.status}
        </Text>
      </View>
      <Text style={styles.claimDescription}>{item.description}</Text>
      <Text style={styles.claimAmount}>Amount: {formatCurrency(item.amount)}</Text>
    </View>
  );

  const getClaimStatusStyle = (status) => {
    switch (status) {
      case 'submitted':
        return styles.statusSubmitted;
      case 'processing':
        return styles.statusProcessing;
      case 'approved':
        return styles.statusApproved;
      case 'rejected':
        return styles.statusRejected;
      default:
        return styles.statusDefault;
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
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
        <Text style={styles.headerTitle}>Insurance Details</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Machine Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Machine Information</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Type:</Text>
          <Text style={styles.value}>{machine.type}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Plate Number:</Text>
          <Text style={styles.value}>{machine.plateNumber}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Engine Number:</Text>
          <Text style={styles.value}>{machine.engineNumber}</Text>
        </View>
      </View>

      {/* Insurance Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Insurance Information</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Document:</Text>
          <TouchableOpacity style={styles.documentButton}>
            <Text style={styles.documentButtonText}>View Document</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Expiry Date:</Text>
          <Text style={styles.value}>{formatDate(insurance.expiryDate)}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Status:</Text>
          <Text style={styles.value}>{insurance.status}</Text>
        </View>
      </View>

      {/* Claims */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Insurance Claims</Text>
          {isLessor(userInfo) && (
            <TouchableOpacity 
              style={styles.addButton}
              onPress={() => navigation.navigate('AddClaim', { machineryId })}
            >
              <IconButton 
                icon="plus" 
                size={20} 
                iconColor={colors.white} 
              />
            </TouchableOpacity>
          )}
        </View>
        
        {insurance.claims && insurance.claims.length > 0 ? (
          <FlatList
            data={insurance.claims}
            renderItem={renderClaimItem}
            keyExtractor={(item) => item.id.toString()}
            scrollEnabled={false}
          />
        ) : (
          <Text style={styles.noDataText}>No insurance claims found</Text>
        )}
      </View>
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
  },
  backButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.white,
  },
  placeholder: {
    width: 40,
  },
  section: {
    backgroundColor: colors.white,
    margin: 15,
    borderRadius: 10,
    padding: 15,
    elevation: 2,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  label: {
    fontSize: 14,
    color: colors.textSecondary,
    flex: 1,
  },
  value: {
    fontSize: 14,
    color: colors.text,
    flex: 1,
    textAlign: 'right',
    fontWeight: '500',
  },
  documentButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 5,
  },
  documentButtonText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  addButton: {
    backgroundColor: colors.secondary,
    borderRadius: 15,
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noDataText: {
    textAlign: 'center',
    color: colors.textSecondary,
    fontStyle: 'italic',
    padding: 20,
  },
  claimItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
    paddingBottom: 15,
    marginBottom: 15,
  },
  claimHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  claimDate: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.text,
  },
  claimStatus: {
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  statusSubmitted: {
    backgroundColor: '#74B9FF',
    color: colors.white,
  },
  statusProcessing: {
    backgroundColor: '#FFEAA7',
    color: '#2D3436',
  },
  statusApproved: {
    backgroundColor: '#00B894',
    color: colors.white,
  },
  statusRejected: {
    backgroundColor: '#E17055',
    color: colors.white,
  },
  statusDefault: {
    backgroundColor: '#DDDDDD',
    color: '#666666',
  },
  claimDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 3,
  },
  claimAmount: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: 'bold',
  },
});

export default InsuranceDetailsScreen;