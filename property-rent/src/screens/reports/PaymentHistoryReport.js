import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { IconButton } from 'react-native-paper';
import colors from '../../themes/colors';
import { generatePaymentHistoryReport } from '../../services/reportService';

const PaymentHistoryReport = () => {
  const navigation = useNavigation();
  const { payments } = useSelector(state => state.payments);
  const [reportData, setReportData] = useState(null);

  useEffect(() => {
    const report = generatePaymentHistoryReport(payments);
    setReportData(report);
  }, [payments]);

  const renderPaymentItem = ({ item }) => (
    <View style={styles.paymentCard}>
      <View style={styles.paymentHeader}>
        <Text style={styles.paymentPeriod}>{item.period}</Text>
        <Text style={[styles.paymentStatus, getStatusStyle(item.status)]}>
          {item.status.replace('_', ' ')}
        </Text>
      </View>
      
      <View style={styles.paymentDetails}>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Contract ID:</Text> #{item.contractId}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Total Amount:</Text> {item.totalAmount}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Withholding Tax:</Text> {item.withholdingTax}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Net Payable:</Text> {item.netPayable}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Approved by Lessee:</Text> {item.approvedByLessee}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Approved by Lessor:</Text> {item.approvedByLessor}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Payment Date:</Text> {item.paymentDate}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Created:</Text> {item.createdAt}
        </Text>
      </View>
    </View>
  );

  const getStatusStyle = (status) => {
    switch (status) {
      case 'pending_approval':
        return styles.statusPending;
      case 'ready_for_payment':
        return styles.statusReady;
      case 'paid':
        return styles.statusPaid;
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
        <Text style={styles.headerTitle}>Payment History Report</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Report Info */}
      {reportData && (
        <View style={styles.section}>
          <View style={styles.reportHeader}>
            <Text style={styles.reportTitle}>{reportData.reportType}</Text>
            <Text style={styles.reportDate}>
              Generated: {new Date(reportData.generatedAt).toLocaleString()}
            </Text>
          </View>
          
          <FlatList
            data={reportData.data}
            renderItem={renderPaymentItem}
            keyExtractor={(item, index) => index.toString()}
            contentContainerStyle={styles.listContainer}
          />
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
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  reportTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  reportDate: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  listContainer: {
    paddingBottom: 10,
  },
  paymentCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
  },
  paymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  paymentPeriod: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },
  paymentStatus: {
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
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
  statusDefault: {
    backgroundColor: '#DDDDDD',
    color: '#666666',
  },
  paymentDetails: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 10,
  },
  detailText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 3,
  },
  detailLabel: {
    fontWeight: 'bold',
    color: colors.text,
  },
});

export default PaymentHistoryReport;