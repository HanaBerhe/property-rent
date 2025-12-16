import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation, useRoute } from '@react-navigation/native';
import { IconButton } from 'react-native-paper';
import colors from '../../themes/colors';
import { signContract, activateContract } from '../../store/slices/contractsSlice';
import { isLessee, isLessor } from '../../utils/roleUtils';

const ContractDetailsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useDispatch();
  const { contractId } = route.params;
  const { contracts } = useSelector(state => state.contracts);
  const { userInfo } = useSelector(state => state.user);

  const contract = contracts.find(c => c.id === contractId);

  if (!contract) {
    return (
      <View style={styles.container}>
        <Text>Contract not found</Text>
      </View>
    );
  }

  const handleSignContract = () => {
    if (isLessee(userInfo)) {
      Alert.alert(
        'Sign Contract',
        'Are you sure you want to sign this contract?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Sign',
            onPress: () => {
              // In a real app, this would capture a digital signature
              const signature = `${userInfo.fullName} - ${new Date().toISOString()}`;
              dispatch(signContract({ contractId, signature }));
              Alert.alert('Success', 'Contract signed successfully!');
            }
          }
        ]
      );
    }
  };

  const handleActivateContract = () => {
    if (isLessor(userInfo)) {
      Alert.alert(
        'Activate Contract',
        'Are you sure you want to activate this contract?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Activate',
            onPress: () => {
              dispatch(activateContract(contractId));
              Alert.alert('Success', 'Contract activated successfully!');
            }
          }
        ]
      );
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'ETB'
    }).format(amount);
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
        <Text style={styles.headerTitle}>Contract Details</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Contract Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Contract Information</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Machinery Type:</Text>
          <Text style={styles.value}>{contract.machineryType}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Plate Number:</Text>
          <Text style={styles.value}>{contract.plateNumber}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Engine Number:</Text>
          <Text style={styles.value}>{contract.engineNumber}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Insurance Status:</Text>
          <Text style={styles.value}>{contract.insuranceStatus}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Replacement Machinery:</Text>
          <Text style={styles.value}>{contract.replacementMachinery}</Text>
        </View>
      </View>

      {/* Parties Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Parties Information</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Lessee Company:</Text>
          <Text style={styles.value}>{contract.lesseeCompanyName}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Lessor Company:</Text>
          <Text style={styles.value}>{contract.lessorCompanyName}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Lessee Representative:</Text>
          <Text style={styles.value}>{contract.lesseeRepName}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Lessor Representative:</Text>
          <Text style={styles.value}>{contract.lessorRepName}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Date of Agreement:</Text>
          <Text style={styles.value}>{formatDate(contract.dateOfAgreement)}</Text>
        </View>
      </View>

      {/* Financial Details */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Financial Details</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Total Contract Amount:</Text>
          <Text style={styles.value}>{formatCurrency(contract.totalContractAmount)}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Monthly Payment Terms:</Text>
          <Text style={styles.value}>{contract.monthlyPaymentTerms}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Withholding Tax (%):</Text>
          <Text style={styles.value}>{contract.withholdingTaxPercent}%</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Performance Sheet Basis:</Text>
          <Text style={styles.value}>{contract.performanceSheetPaymentBasis}</Text>
        </View>
      </View>

      {/* Documents */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Documents</Text>
        <View style={styles.documentRow}>
          <Text style={styles.documentLabel}>Original Agreement:</Text>
          <TouchableOpacity style={styles.documentButton}>
            <Text style={styles.documentButtonText}>View Document</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.documentRow}>
          <Text style={styles.documentLabel}>ID Card:</Text>
          <TouchableOpacity style={styles.documentButton}>
            <Text style={styles.documentButtonText}>View Document</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.documentRow}>
          <Text style={styles.documentLabel}>Ownership License:</Text>
          <TouchableOpacity style={styles.documentButton}>
            <Text style={styles.documentButtonText}>View Document</Text>
          </TouchableOpacity>
        </View>
        {contract.delegationLetter && (
          <View style={styles.documentRow}>
            <Text style={styles.documentLabel}>Delegation Letter:</Text>
            <TouchableOpacity style={styles.documentButton}>
              <Text style={styles.documentButtonText}>View Document</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Actions */}
      <View style={styles.actionsContainer}>
        {contract.status === 'pending_signature' && isLessee(userInfo) && (
          <TouchableOpacity 
            style={[styles.actionButton, styles.signButton]}
            onPress={handleSignContract}
          >
            <Text style={styles.actionButtonText}>Sign Contract</Text>
          </TouchableOpacity>
        )}
        
        {contract.status === 'signed' && isLessor(userInfo) && (
          <TouchableOpacity 
            style={[styles.actionButton, styles.activateButton]}
            onPress={handleActivateContract}
          >
            <Text style={styles.actionButtonText}>Activate Contract</Text>
          </TouchableOpacity>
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 15,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  documentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  documentLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    flex: 1,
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
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
  },
  actionButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 10,
  },
  signButton: {
    backgroundColor: colors.success,
  },
  activateButton: {
    backgroundColor: colors.primary,
  },
  actionButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ContractDetailsScreen;