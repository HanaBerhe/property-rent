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
import HomeButton from '../../components/ui/HomeButton';

const AdminDashboardScreen = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector(state => state.user);
  const { contracts } = useSelector(state => state.contracts);
  const { payments } = useSelector(state => state.payments);
  const { machinery } = useSelector(state => state.machinery);
  const { disputes } = useSelector(state => state.disputes);

  // Calculate statistics
  const totalContracts = contracts.length;
  const activeContracts = contracts.filter(c => c.status === 'active').length;
  const pendingPayments = payments.filter(p => p.status === 'pending_approval').length;
  const totalMachinery = machinery.length;
  const openDisputes = disputes.filter(d => d.status === 'open' || d.status === 'escalated').length;

  const adminActions = [
    {
      id: 'contracts',
      title: 'Manage Contracts',
      description: 'View and manage all contracts',
      icon: 'file-document',
      screen: 'ContractsTab',
      params: { screen: 'ContractList' }
    },
    {
      id: 'payments',
      title: 'Payment Management',
      description: 'Review and approve payments',
      icon: 'currency-usd',
      screen: 'PaymentsTab',
      params: { screen: 'PaymentList' }
    },
    {
      id: 'machinery',
      title: 'Machinery Tracking',
      description: 'Monitor all machinery status',
      icon: 'tools',
      screen: 'MachineryTab',
      params: { screen: 'MachineryList' }
    },
    {
      id: 'disputes',
      title: 'Dispute Resolution',
      description: 'Handle escalated disputes',
      icon: 'alert-circle',
      screen: 'DisputesTab',
      params: { screen: 'AdminDisputes' }
    },
    {
      id: 'users',
      title: 'User Management',
      description: 'Manage user accounts and roles',
      icon: 'account-multiple',
      screen: 'UserManagementTab',
      params: { screen: 'UserManagement' }
    },
    {
      id: 'reports',
      title: 'System Reports',
      description: 'Generate comprehensive reports',
      icon: 'chart-bar',
      screen: 'ReportsTab',
      params: { screen: 'Reports' }
    },
    {
      id: 'audit',
      title: 'Audit Logs',
      description: 'View system activity logs',
      icon: 'clipboard-list',
      screen: 'ProfileTab',
      params: { screen: 'AuditLog' }
    },
    {
      id: 'guide',
      title: 'Admin Guide',
      description: 'Learn how to use admin features',
      icon: 'help-circle',
      screen: 'AdminDashboardTab',
      params: { screen: 'AdminGuide' }
    }
  ];

  const handleActionPress = (action) => {
    navigation.navigate(action.screen, action.params);
  };

  return (
    <ScrollView style={styles.container}>
      <HomeButton />
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Admin Dashboard</Text>
        <Text style={styles.headerSubtitle}>Welcome, {userInfo?.fullName || 'Administrator'}</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{totalContracts}</Text>
          <Text style={styles.statLabel}>Total Contracts</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{activeContracts}</Text>
          <Text style={styles.statLabel}>Active Contracts</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{pendingPayments}</Text>
          <Text style={styles.statLabel}>Pending Payments</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{totalMachinery}</Text>
          <Text style={styles.statLabel}>Total Machinery</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{openDisputes}</Text>
          <Text style={styles.statLabel}>Open Disputes</Text>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Administration Tools</Text>
        {adminActions.map(action => (
          <TouchableOpacity
            key={action.id}
            style={styles.actionCard}
            onPress={() => handleActionPress(action)}
          >
            <View style={styles.actionHeader}>
              <View style={[styles.iconContainer, { backgroundColor: colors.primary }]}>
                <IconButton 
                  icon={action.icon} 
                  size={24} 
                  iconColor={colors.white} 
                />
              </View>
              <View style={styles.actionInfo}>
                <Text style={styles.actionTitle}>{action.title}</Text>
                <Text style={styles.actionDescription}>{action.description}</Text>
              </View>
              <IconButton 
                icon="chevron-right" 
                size={24} 
                iconColor={colors.textSecondary} 
              />
            </View>
          </TouchableOpacity>
        ))}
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
    backgroundColor: colors.primary,
    padding: 20,
    paddingTop: 80, // Add extra padding to account for the home button
    paddingBottom: 30,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.white,
  },
  headerSubtitle: {
    fontSize: 16,
    color: colors.white,
    opacity: 0.9,
    marginTop: 5,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 15,
  },
  statCard: {
    width: '30%',
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: 15,
    margin: 5,
    elevation: 3,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 5,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 15,
  },
  actionCard: {
    backgroundColor: colors.white,
    borderRadius: 10,
    marginBottom: 15,
    elevation: 3,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  actionHeader: {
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
  actionInfo: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 3,
  },
  actionDescription: {
    fontSize: 14,
    color: colors.textSecondary,
  },
});

export default AdminDashboardScreen;