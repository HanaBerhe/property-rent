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
import { fetchPayments } from '../../store/slices/paymentsSlice';
import HomeButton from '../../components/ui/HomeButton';

const PaymentListScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { payments, loading, error } = useSelector(state => state.payments);
  const { userInfo } = useSelector(state => state.user);

  useEffect(() => {
    // Fetch payments when component mounts
    dispatch(fetchPayments());
  }, [dispatch]);

  const renderPaymentItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.paymentCard}
      onPress={() => navigation.navigate('PaymentDetails', { paymentId: item.id })}
    >
      <View style={styles.paymentHeader}>
        <Text style={styles.paymentTitle}>Payment for {item.period}</Text>
        <Text style={[styles.paymentStatus, getStatusStyle(item.status)]}>
          {item.status.replace('_', ' ')}
        </Text>
      </View>
      
      <View style={styles.paymentDetails}>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Contract:</Text> #{item.contractId}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Total Amount:</Text> {formatCurrency(item.totalAmount)}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Withholding Tax:</Text> {item.withholdingTaxPercent}% ({formatCurrency(item.withholdingTaxAmount)})
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Net Payable:</Text> {formatCurrency(item.netPayableAmount)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const getStatusStyle = (status) => {
    switch (status) {
      case 'pending_approval':
        return styles.statusPending;
      case 'ready_for_payment':
        return styles.statusReady;
      case 'paid':
        return styles.statusPaid;
      case 'overdue':
        return styles.statusOverdue;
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
        <Text style={styles.headerTitle}>Payments</Text>
      </View>

      {/* Payments List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <Text>Loading payments...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text>Error loading payments: {error}</Text>
        </View>
      ) : (
        <FlatList
          data={payments}
          renderItem={renderPaymentItem}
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
  paymentCard: {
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
  paymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  paymentTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  paymentStatus: {
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    overflow: 'hidden',
  },
  statusPending: {
    backgroundColor: '#FFEAA7',
    color: '#2D3436',
  },
  statusReady: {
    backgroundColor: '#74B9FF',
    color: colors.white,
  },
  statusPaid: {
    backgroundColor: '#00B894',
    color: colors.white,
  },
  statusOverdue: {
    backgroundColor: '#E17055',
    color: colors.white,
  },
  statusDefault: {
    backgroundColor: '#DDDDDD',
    color: '#666666',
  },
  paymentDetails: {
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

export default PaymentListScreen;