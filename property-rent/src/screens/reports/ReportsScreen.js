import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { IconButton } from 'react-native-paper';
import colors from '../../themes/colors';
import { canGenerateReports } from '../../utils/roleUtils';
import AdminProtectedRoute from '../../components/admin/AdminProtectedRoute';

const ReportsScreen = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector(state => state.user);

  // Check if user has permission to generate reports
  const canGenerate = canGenerateReports(userInfo);

  const reportTypes = [
    {
      id: 'performance_sheet',
      title: 'Monthly Performance Sheets',
      description: 'Detailed performance reports for machinery usage',
      icon: 'chart-bar',
      screen: 'PerformanceSheetReport'
    },
    {
      id: 'payment_history',
      title: 'Payment History',
      description: 'Complete payment transaction history',
      icon: 'currency-usd',
      screen: 'PaymentHistoryReport'
    },
    {
      id: 'working_hours',
      title: 'Machinery Working Hours',
      description: 'Aggregate working hours for all machinery',
      icon: 'clock',
      screen: 'WorkingHoursReport'
    },
    {
      id: 'maintenance',
      title: 'Repair & Maintenance',
      description: 'Maintenance records and costs',
      icon: 'tools',
      screen: 'MaintenanceReport'
    },
    {
      id: 'insurance',
      title: 'Insurance History',
      description: 'Insurance policies and claim records',
      icon: 'shield-check',
      screen: 'InsuranceReport'
    },
    {
      id: 'contract_expiry',
      title: 'Contract Expiry',
      description: 'Upcoming contract expiration dates',
      icon: 'file-document',
      screen: 'ContractExpiryReport'
    },
    {
      id: 'replacement',
      title: 'Machinery Replacement',
      description: 'Replacement machinery assignments',
      icon: 'swap-horizontal',
      screen: 'ReplacementReport'
    }
  ];

  const handleReportPress = (screen) => {
    if (canGenerate) {
      navigation.navigate(screen);
    }
  };

  return (
    <AdminProtectedRoute>
      <ScrollView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Reports</Text>
        </View>

        {/* Permission Banner */}
        {!canGenerate && (
          <View style={styles.permissionBanner}>
            <Text style={styles.permissionText}>
              You don't have permission to generate reports. Only Lessor and Admin users can generate reports.
            </Text>
          </View>
        )}

        {/* Report Types */}
        <View style={styles.content}>
          {reportTypes.map(report => (
            <TouchableOpacity
              key={report.id}
              style={[styles.reportCard, !canGenerate && styles.disabledCard]}
              onPress={() => handleReportPress(report.screen)}
              disabled={!canGenerate}
            >
              <View style={styles.reportHeader}>
                <View style={[styles.iconContainer, { backgroundColor: colors.primary }]}>
                  <IconButton 
                    icon={report.icon} 
                    size={24} 
                    iconColor={colors.white} 
                  />
                </View>
                <View style={styles.reportInfo}>
                  <Text style={styles.reportTitle}>{report.title}</Text>
                  <Text style={styles.reportDescription}>{report.description}</Text>
                </View>
                {canGenerate ? (
                  <IconButton 
                    icon="chevron-right" 
                    size={24} 
                    iconColor={colors.textSecondary} 
                  />
                ) : (
                  <IconButton 
                    icon="lock" 
                    size={24} 
                    iconColor={colors.textSecondary} 
                  />
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </AdminProtectedRoute>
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
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.white,
  },
  permissionBanner: {
    backgroundColor: '#FFEAA7',
    padding: 15,
    margin: 15,
    borderRadius: 10,
  },
  permissionText: {
    color: '#2D3436',
    textAlign: 'center',
    fontSize: 14,
  },
  content: {
    padding: 20,
  },
  reportCard: {
    backgroundColor: colors.white,
    borderRadius: 10,
    marginBottom: 15,
    elevation: 3,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  disabledCard: {
    opacity: 0.6,
  },
  reportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
  },
  iconContainer: {
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  reportInfo: {
    flex: 1,
  },
  reportTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 3,
  },
  reportDescription: {
    fontSize: 14,
    color: colors.textSecondary,
  },
});

export default ReportsScreen;