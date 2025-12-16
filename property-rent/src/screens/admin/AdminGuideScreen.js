import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useDispatch } from 'react-redux';
import { setUser } from '../../store/slices/userSlice';
import colors from '../../themes/colors';

const AdminGuideScreen = ({ navigation }) => {
  const dispatch = useDispatch();

  const handleLoginAsAdmin = () => {
    // Simulate logging in as admin
    const adminUser = {
      id: 2,
      email: 'admin@example.com',
      fullName: 'Admin User',
      name: 'Admin User',
      avatar: 'AU',
      memberSince: 'January 2023',
      role: 'Admin'
    };
    
    dispatch(setUser(adminUser));
    navigation.navigate('MainApp');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Admin Panel Guide</Text>
        <Text style={styles.subtitle}>Access and manage the platform</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Default Admin Account</Text>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Email:</Text>
            <Text style={styles.infoValue}>admin@example.com</Text>
          </View>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Password:</Text>
            <Text style={styles.infoValue}>admin123</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Admin Features</Text>
          <View style={styles.featureItem}>
            <Text style={styles.featureTitle}>• User Management</Text>
            <Text style={styles.featureDescription}>Create, update, and delete user accounts. Assign roles to users.</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureTitle}>• Property Oversight</Text>
            <Text style={styles.featureDescription}>Approve or reject property listings. Monitor all available properties.</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureTitle}>• Contract Management</Text>
            <Text style={styles.featureDescription}>View all contracts between lessors and lessees. Resolve contract issues.</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureTitle}>• Payment Monitoring</Text>
            <Text style={styles.featureDescription}>Track all payments and financial transactions on the platform.</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureTitle}>• Dispute Resolution</Text>
            <Text style={styles.featureDescription}>Mediate and resolve disputes between users.</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureTitle}>• System Reports</Text>
            <Text style={styles.featureDescription}>Generate and view comprehensive reports on platform usage.</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>How to Access Admin Panel</Text>
          <View style={styles.stepContainer}>
            <View style={styles.step}>
              <Text style={styles.stepNumber}>1</Text>
              <Text style={styles.stepText}>Login with the default admin credentials</Text>
            </View>
            <View style={styles.step}>
              <Text style={styles.stepNumber}>2</Text>
              <Text style={styles.stepText}>Navigate to the Admin Dashboard tab</Text>
            </View>
            <View style={styles.step}>
              <Text style={styles.stepNumber}>3</Text>
              <Text style={styles.stepText}>Use the administration tools to manage the platform</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.loginButton}
          onPress={handleLoginAsAdmin}
        >
          <Text style={styles.loginButtonText}>Login as Admin Now</Text>
        </TouchableOpacity>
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
    paddingTop: 40,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.white,
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: colors.white,
    opacity: 0.9,
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 15,
  },
  infoCard: {
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    elevation: 3,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoLabel: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 16,
    color: colors.text,
    fontWeight: 'bold',
  },
  featureItem: {
    marginBottom: 15,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 5,
  },
  featureDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  stepContainer: {
    marginLeft: 10,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  stepNumber: {
    width: 25,
    height: 25,
    borderRadius: 12.5,
    backgroundColor: colors.primary,
    color: colors.white,
    textAlign: 'center',
    lineHeight: 25,
    fontWeight: 'bold',
    marginRight: 15,
  },
  stepText: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
    lineHeight: 25,
  },
  loginButton: {
    backgroundColor: colors.primary,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginVertical: 20,
    elevation: 5,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  loginButtonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default AdminGuideScreen;