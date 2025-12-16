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
import { isLessee, isLessor } from '../../utils/roleUtils';

const MachineryDetailsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { machineryId } = route.params;
  const { machinery } = useSelector(state => state.machinery);
  const { userInfo } = useSelector(state => state.user);

  const machine = machinery.find(m => m.id === machineryId);

  if (!machine) {
    return (
      <View style={styles.container}>
        <Text>Machinery not found</Text>
      </View>
    );
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'ETB'
    }).format(amount);
  };

  const renderDailyPerformance = ({ item }) => (
    <View style={styles.performanceItem}>
      <View style={styles.performanceHeader}>
        <Text style={styles.performanceDate}>{formatDate(item.date)}</Text>
        {item.breakdown && (
          <Text style={styles.breakdownTag}>Breakdown</Text>
        )}
      </View>
      <Text style={styles.performanceNotes}>{item.notes}</Text>
      {item.hours !== undefined && (
        <Text style={styles.performanceHours}>{item.hours} hours</Text>
      )}
    </View>
  );

  const renderMaintenanceRecord = ({ item }) => (
    <View style={styles.maintenanceItem}>
      <View style={styles.maintenanceHeader}>
        <Text style={styles.maintenanceDate}>{formatDate(item.date)}</Text>
        <Text style={[styles.maintenanceStatus, getMaintenanceStatusStyle(item.status)]}>
          {item.status}
        </Text>
      </View>
      <Text style={styles.maintenanceType}>{item.type}</Text>
      <Text style={styles.maintenanceDescription}>{item.description}</Text>
      <Text style={styles.maintenanceTechnician}>Technician: {item.technician}</Text>
      <Text style={styles.maintenanceCost}>Cost: {formatCurrency(item.cost)}</Text>
    </View>
  );

  const getMaintenanceStatusStyle = (status) => {
    switch (status) {
      case 'pending':
        return styles.statusPending;
      case 'in_progress':
        return styles.statusInProgress;
      case 'completed':
        return styles.statusCompleted;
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
        <Text style={styles.headerTitle}>Machinery Details</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Machinery Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Machinery Information</Text>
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
        <View style={styles.infoRow}>
          <Text style={styles.label}>Status:</Text>
          <Text style={styles.value}>{machine.status}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Last Updated:</Text>
          <Text style={styles.value}>{formatDate(machine.lastUpdated)}</Text>
        </View>
      </View>

      {/* Daily Performance */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Daily Performance</Text>
          {isLessee(userInfo) && (
            <TouchableOpacity 
              style={styles.addButton}
              onPress={() => navigation.navigate('AddPerformance', { machineryId })}
            >
              <IconButton 
                icon="plus" 
                size={20} 
                iconColor={colors.white} 
              />
            </TouchableOpacity>
          )}
        </View>
        
        {machine.dailyPerformance && machine.dailyPerformance.length > 0 ? (
          <FlatList
            data={machine.dailyPerformance}
            renderItem={renderDailyPerformance}
            keyExtractor={(item, index) => index.toString()}
            scrollEnabled={false}
          />
        ) : (
          <Text style={styles.noDataText}>No performance records found</Text>
        )}
      </View>

      {/* Maintenance Records */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Maintenance Records</Text>
          {isLessor(userInfo) && (
            <TouchableOpacity 
              style={styles.addButton}
              onPress={() => navigation.navigate('AddMaintenance', { machineryId })}
            >
              <IconButton 
                icon="plus" 
                size={20} 
                iconColor={colors.white} 
              />
            </TouchableOpacity>
          )}
        </View>
        
        {machine.maintenanceRecords && machine.maintenanceRecords.length > 0 ? (
          <FlatList
            data={machine.maintenanceRecords}
            renderItem={renderMaintenanceRecord}
            keyExtractor={(item) => item.id.toString()}
            scrollEnabled={false}
          />
        ) : (
          <Text style={styles.noDataText}>No maintenance records found</Text>
        )}
      </View>

      {/* Insurance Info */}
      {machine.insurance && (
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
            <Text style={styles.value}>{formatDate(machine.insurance.expiryDate)}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Status:</Text>
            <Text style={styles.value}>{machine.insurance.status}</Text>
          </View>
          
          {machine.insurance.claims && machine.insurance.claims.length > 0 && (
            <>
              <Text style={[styles.sectionTitle, styles.subSectionTitle]}>Insurance Claims</Text>
              {machine.insurance.claims.map(claim => (
                <View key={claim.id} style={styles.claimItem}>
                  <View style={styles.claimHeader}>
                    <Text style={styles.claimDate}>{formatDate(claim.date)}</Text>
                    <Text style={[styles.claimStatus, getMaintenanceStatusStyle(claim.status)]}>
                      {claim.status}
                    </Text>
                  </View>
                  <Text style={styles.claimDescription}>{claim.description}</Text>
                  <Text style={styles.claimAmount}>Amount: {formatCurrency(claim.amount)}</Text>
                </View>
              ))}
            </>
          )}
        </View>
      )}

      {/* Replacement Machinery */}
      {machine.replacementMachinery && machine.replacementMachinery.assigned && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Replacement Machinery</Text>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Type:</Text>
            <Text style={styles.value}>{machine.replacementMachinery.type}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Plate Number:</Text>
            <Text style={styles.value}>{machine.replacementMachinery.plateNumber}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Delivery Time:</Text>
            <Text style={styles.value}>{machine.replacementMachinery.deliveryTime}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Status:</Text>
            <Text style={styles.value}>{machine.replacementMachinery.status}</Text>
          </View>
        </View>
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
  subSectionTitle: {
    marginTop: 15,
    marginBottom: 10,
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
  performanceItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
    paddingBottom: 15,
    marginBottom: 15,
  },
  performanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  performanceDate: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.text,
  },
  breakdownTag: {
    backgroundColor: '#E17055',
    color: colors.white,
    fontSize: 10,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  performanceNotes: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 5,
  },
  performanceHours: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: 'bold',
  },
  maintenanceItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
    paddingBottom: 15,
    marginBottom: 15,
  },
  maintenanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  maintenanceDate: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.text,
  },
  maintenanceStatus: {
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  statusPending: {
    backgroundColor: '#FFEAA7',
    color: '#2D3436',
  },
  statusInProgress: {
    backgroundColor: '#74B9FF',
    color: colors.white,
  },
  statusCompleted: {
    backgroundColor: '#00B894',
    color: colors.white,
  },
  statusDefault: {
    backgroundColor: '#DDDDDD',
    color: '#666666',
  },
  maintenanceType: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 3,
  },
  maintenanceDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 3,
  },
  maintenanceTechnician: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 3,
  },
  maintenanceCost: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: 'bold',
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

export default MachineryDetailsScreen;