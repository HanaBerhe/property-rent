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
import { 
  approvePaymentByLessee, 
  approvePaymentByLessor, 
  processPayment 
} from '../../store/slices/paymentsSlice';
import { isLessee, isLessor } from '../../utils/roleUtils';

const PaymentDetailsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useDispatch();
  const { paymentId } = route.params;
  const { payments } = useSelector(state => state.payments);
  const { userInfo } = useSelector(state => state.user);

  const payment = payments.find(p => p.id === paymentId);

  if (!payment) {
    return (
      <View style={styles.container}>
        <Text>Payment not found</Text>
      </View>
    );
  }

  const handleApprovePayment = () => {
    if (isLessee(userInfo)) {
      Alert.alert(
        'Approve Payment',
        'Are you sure you want to approve this payment?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Approve',
            onPress: () => {
              dispatch(approvePaymentByLessee(paymentId));
              Alert.alert('Success', 'Payment approved successfully!');
            }
          }
        ]
      );
    } else if (isLessor(userInfo)) {
      Alert.alert(
        'Approve Payment',
        'Are you sure you want to approve this payment?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Approve',
            onPress: () => {
              dispatch(approvePaymentByLessor(paymentId));
              Alert.alert('Success', 'Payment approved successfully!');
            }
          }
        ]
      );
    }
  };

  const handleProcessPayment = () => {
    if (isLessor(userInfo)) {
      Alert.alert(
        'Process Payment',
        'Are you sure you want to process this payment?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Process',
            onPress: () => {
              dispatch(processPayment(paymentId));
              Alert.alert('Success', 'Payment processed successfully!');
            }
          }
        ]
      );
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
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
        <Text style={styles.headerTitle}>Payment Details</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Payment Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Payment Information</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Period:</Text>
          <Text style={styles.value}>{payment.period}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Contract ID:</Text>
          <Text style={styles.value}>#{payment.contractId}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Created Date:</Text>
          <Text style={styles.value}>{formatDate(payment.createdAt)}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Last Updated:</Text>
          <Text style={styles.value}>{formatDate(payment.updatedAt)}</Text>
        </View>
        {payment.paymentDate && (
          <View style={styles.infoRow}>
            <Text style={styles.label}>Payment Date:</Text>
            <Text style={styles.value}>{formatDate(payment.paymentDate)}</Text>
          </View>
        )}
      </View>

      {/* Financial Details */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Financial Details</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Total Amount:</Text>
          <Text style={styles.value}>{formatCurrency(payment.totalAmount)}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Withholding Tax ({payment.withholdingTaxPercent}%):</Text>
          <Text style={styles.value}>{formatCurrency(payment.withholdingTaxAmount)}</Text>
        </View>
        <View style={[styles.infoRow, styles.totalRow]}>
          <Text style={[styles.label, styles.totalLabel]}>Net Payable Amount:</Text>
          <Text style={[styles.value, styles.totalValue]}>{formatCurrency(payment.netPayableAmount)}</Text>
        </View>
      </View>

      {/* Approval Status */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Approval Status</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Approved by Lessee:</Text>
          <Text style={styles.value}>{payment.approvedByLessee ? 'Yes' : 'No'}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Approved by Lessor:</Text>
          <Text style={styles.value}>{payment.approvedByLessor ? 'Yes' : 'No'}</Text>
        </View>
      </View>

      {/* Documents */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Documents</Text>
        <View style={styles.documentRow}>
          <Text style={styles.documentLabel}>Performance Sheet:</Text>
          <TouchableOpacity style={styles.documentButton}>
            <Text style={styles.documentButtonText}>View Document</Text>
          </TouchableOpacity>
        </View>
        {payment.receiptDocument && (
          <View style={styles.documentRow}>
            <Text style={styles.documentLabel}>Receipt:</Text>
            <TouchableOpacity style={styles.documentButton}>
              <Text style={styles.documentButtonText}>View Document</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Actions */}
      <View style={styles.actionsContainer}>
        {payment.status === 'pending_approval' && (
          <>
            {isLessee(userInfo) && !payment.approvedByLessee && (
              <TouchableOpacity 
                style={[styles.actionButton, styles.approveButton]}
                onPress={handleApprovePayment}
              >
                <Text style={styles.actionButtonText}>Approve as Lessee</Text>
              </TouchableOpacity>
            )}
            
            {isLessor(userInfo) && !payment.approvedByLessor && (
              <TouchableOpacity 
                style={[styles.actionButton, styles.approveButton]}
                onPress={handleApprovePayment}
              >
                <Text style={styles.actionButtonText}>Approve as Lessor</Text>
              </TouchableOpacity>
            )}
          </>
        )}
        
        {payment.status === 'ready_for_payment' && isLessor(userInfo) && (
          <TouchableOpacity 
            style={[styles.actionButton, styles.processButton]}
            onPress={handleProcessPayment}
          >
            <Text style={styles.actionButtonText}>Process Payment</Text>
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
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
    paddingTop: 10,
    marginTop: 10,
  },
  totalLabel: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  totalValue: {
    fontWeight: 'bold',
    fontSize: 16,
    color: colors.primary,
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
    flexWrap: 'wrap',
  },
  actionButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 10,
    minWidth: 150,
    marginBottom: 10,
  },
  approveButton: {
    backgroundColor: colors.success,
  },
  processButton: {
    backgroundColor: colors.primary,
  },
  actionButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default PaymentDetailsScreen;