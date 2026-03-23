import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, typography, spacing } from '../../themes';

const AdminGuideScreen = () => {
  const navigation = useNavigation();

  const features = [
    {
      icon: 'account-group',
      title: 'User Management',
      description: 'Create, update, and manage user accounts. Assign roles and control access permissions.',
      color: '#2196F3',
    },
    {
      icon: 'shield-check',
      title: 'Equipment Verification',
      description: 'Approve or reject equipment listings. Monitor verification status and quality.',
      color: '#4CAF50',
    },
    {
      icon: 'file-document-multiple',
      title: 'Booking Oversight',
      description: 'View all bookings and rental transactions. Monitor platform activity.',
      color: '#FF9800',
    },
    {
      icon: 'cash-multiple',
      title: 'Payment Monitoring',
      description: 'Track all payments and financial transactions. Verify payment records.',
      color: '#9C27B0',
    },
    {
      icon: 'gavel',
      title: 'Dispute Resolution',
      description: 'Mediate and resolve disputes between customers and vendors.',
      color: '#F44336',
    },
    {
      icon: 'chart-line',
      title: 'Analytics & Reports',
      description: 'Generate comprehensive reports on platform usage and performance.',
      color: '#00BCD4',
    },
    {
      icon: 'history',
      title: 'Audit Logs',
      description: 'Track all system activities and user actions for security and compliance.',
      color: '#607D8B',
    },
    {
      icon: 'bell',
      title: 'Notifications',
      description: 'Send system-wide notifications and announcements to users.',
      color: '#FF5722',
    },
  ];

  const steps = [
    {
      number: '1',
      title: 'Access Admin Dashboard',
      description: 'Navigate to the Admin Dashboard from the main menu',
    },
    {
      number: '2',
      title: 'Select Management Tool',
      description: 'Choose from User Management, Audit Logs, or other admin tools',
    },
    {
      number: '3',
      title: 'Perform Actions',
      description: 'Use the administration tools to manage the platform effectively',
    },
    {
      number: '4',
      title: 'Monitor Activity',
      description: 'Review audit logs and reports to ensure platform health',
    },
  ];

  const renderFeatureCard = (feature, index) => (
    <View key={index} style={styles.featureCard}>
      <View style={[styles.featureIcon, { backgroundColor: feature.color + '20' }]}>
        <MaterialCommunityIcons name={feature.icon} size={32} color={feature.color} />
      </View>
      <View style={styles.featureContent}>
        <Text style={styles.featureTitle}>{feature.title}</Text>
        <Text style={styles.featureDescription}>{feature.description}</Text>
      </View>
    </View>
  );

  const renderStep = (step, index) => (
    <View key={index} style={styles.stepCard}>
      <View style={styles.stepNumber}>
        <Text style={styles.stepNumberText}>{step.number}</Text>
      </View>
      <View style={styles.stepContent}>
        <Text style={styles.stepTitle}>{step.title}</Text>
        <Text style={styles.stepDescription}>{step.description}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <LinearGradient
          colors={['#263238', '#37474F']}
          style={styles.headerGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <MaterialCommunityIcons name="arrow-left" size={24} color="white" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Admin Guide</Text>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Welcome Banner */}
        <View style={styles.welcomeBanner}>
          <MaterialCommunityIcons name="shield-crown" size={48} color="#FF9800" />
          <Text style={styles.welcomeTitle}>Administrator Panel</Text>
          <Text style={styles.welcomeSubtitle}>
            Complete guide to managing the Ethioz Rental Platform
          </Text>
        </View>

        {/* Admin Features Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="star-circle" size={24} color="#FF9800" />
            <Text style={styles.sectionTitle}>Admin Features</Text>
          </View>
          {features.map((feature, index) => renderFeatureCard(feature, index))}
        </View>

        {/* How to Use Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="information" size={24} color="#FF9800" />
            <Text style={styles.sectionTitle}>How to Use Admin Panel</Text>
          </View>
          {steps.map((step, index) => renderStep(step, index))}
        </View>

        {/* Best Practices Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="lightbulb" size={24} color="#FF9800" />
            <Text style={styles.sectionTitle}>Best Practices</Text>
          </View>
          <View style={styles.practiceCard}>
            <MaterialCommunityIcons name="check-circle" size={20} color="#4CAF50" />
            <Text style={styles.practiceText}>
              Regularly review audit logs to monitor system activity
            </Text>
          </View>
          <View style={styles.practiceCard}>
            <MaterialCommunityIcons name="check-circle" size={20} color="#4CAF50" />
            <Text style={styles.practiceText}>
              Verify equipment listings promptly to maintain quality
            </Text>
          </View>
          <View style={styles.practiceCard}>
            <MaterialCommunityIcons name="check-circle" size={20} color="#4CAF50" />
            <Text style={styles.practiceText}>
              Respond to disputes within 24-48 hours
            </Text>
          </View>
          <View style={styles.practiceCard}>
            <MaterialCommunityIcons name="check-circle" size={20} color="#4CAF50" />
            <Text style={styles.practiceText}>
              Monitor payment transactions for suspicious activity
            </Text>
          </View>
        </View>

        {/* Action Button */}
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('AdminDashboard')}
        >
          <LinearGradient
            colors={['#FF9800', '#F57C00']}
            style={styles.actionButtonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <MaterialCommunityIcons name="view-dashboard" size={24} color="white" />
            <Text style={styles.actionButtonText}>Go to Admin Dashboard</Text>
          </LinearGradient>
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    height: Platform.OS === 'ios' ? 100 : 80,
    zIndex: 10,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 2 },
      android: { elevation: 4 },
    }),
  },
  headerGradient: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 10,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  welcomeBanner: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 12,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: colors.gray,
    textAlign: 'center',
    marginTop: 8,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  featureCard: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  featureIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 13,
    color: colors.gray,
    lineHeight: 18,
  },
  stepCard: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  stepNumber: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FF9800',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  stepNumberText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  stepDescription: {
    fontSize: 13,
    color: colors.gray,
    lineHeight: 18,
  },
  practiceCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    gap: 12,
  },
  practiceText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  actionButton: {
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  actionButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 12,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
});

export default AdminGuideScreen;
