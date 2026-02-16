import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
  TextInput,
  Switch,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { sendSystemAnnouncement } from '../../api/supabase/admin.service';

const ComplianceControlScreen = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector((state) => state.user);

  // Platform policies
  const [policies, setPolicies] = useState([
    {
      id: 1,
      name: 'Equipment Verification Required',
      description: 'All equipment must be verified before listing',
      enabled: true,
      category: 'listing',
    },
    {
      id: 2,
      name: 'User Verification Required',
      description: 'Users must verify identity before renting',
      enabled: true,
      category: 'user',
    },
    {
      id: 3,
      name: 'Minimum Rental Period',
      description: 'Minimum 1 day rental period',
      enabled: true,
      category: 'booking',
      value: '1 day',
    },
    {
      id: 4,
      name: 'Security Deposit Required',
      description: 'Security deposit mandatory for all rentals',
      enabled: true,
      category: 'payment',
    },
    {
      id: 5,
      name: 'Insurance Required',
      description: 'Insurance coverage required for high-value equipment',
      enabled: false,
      category: 'insurance',
    },
    {
      id: 6,
      name: 'Auto-Approve Verified Vendors',
      description: 'Automatically approve listings from verified vendors',
      enabled: false,
      category: 'listing',
    },
  ]);

  // Content moderation stats
  const [moderationStats] = useState({
    pendingReviews: 12,
    flaggedContent: 5,
    reportedUsers: 3,
    blockedUsers: 8,
  });

  // Announcement form
  const [announcementForm, setAnnouncementForm] = useState({
    title: '',
    message: '',
    targetRole: 'all',
  });

  const handleTogglePolicy = (policyId) => {
    setPolicies(policies.map(p =>
      p.id === policyId ? { ...p, enabled: !p.enabled } : p
    ));
    Alert.alert('Success', 'Policy updated');
  };

  const handleSendAnnouncement = async () => {
    if (!announcementForm.title.trim() || !announcementForm.message.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    try {
      const result = await sendSystemAnnouncement(
        announcementForm.title,
        announcementForm.message,
        announcementForm.targetRole === 'all' ? null : announcementForm.targetRole
      );

      if (result.success) {
        Alert.alert('Success', `Announcement sent to ${result.count} users`);
        setAnnouncementForm({ title: '', message: '', targetRole: 'all' });
      } else {
        Alert.alert('Error', result.error);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to send announcement');
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      listing: '#2196F3',
      user: '#4CAF50',
      booking: '#FF9800',
      payment: '#9C27B0',
      insurance: '#00BCD4',
    };
    return colors[category] || '#9E9E9E';
  };

  if (userInfo?.role !== 'admin') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <LinearGradient colors={['#263238', '#37474F']} style={styles.headerGradient}>
            <View style={styles.headerContent}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <MaterialCommunityIcons name="arrow-left" size={24} color="white" />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Compliance Control</Text>
              <View style={{ width: 40 }} />
            </View>
          </LinearGradient>
        </View>
        <View style={styles.centerContainer}>
          <MaterialCommunityIcons name="shield-lock" size={64} color="#CCC" />
          <Text style={styles.errorText}>Admin access required</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <LinearGradient colors={['#263238', '#37474F']} style={styles.headerGradient}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <MaterialCommunityIcons name="arrow-left" size={24} color="white" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Content & Compliance</Text>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Moderation Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Moderation Overview</Text>
          <View style={styles.statsGrid}>
            <View style={[styles.statCard, { backgroundColor: '#FFF3E0' }]}>
              <MaterialCommunityIcons name="clock-outline" size={32} color="#FF9800" />
              <Text style={styles.statValue}>{moderationStats.pendingReviews}</Text>
              <Text style={styles.statLabel}>Pending Reviews</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: '#FFEBEE' }]}>
              <MaterialCommunityIcons name="flag" size={32} color="#F44336" />
              <Text style={styles.statValue}>{moderationStats.flaggedContent}</Text>
              <Text style={styles.statLabel}>Flagged Content</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: '#FFF3E0' }]}>
              <MaterialCommunityIcons name="account-alert" size={32} color="#FF9800" />
              <Text style={styles.statValue}>{moderationStats.reportedUsers}</Text>
              <Text style={styles.statLabel}>Reported Users</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: '#F3E5F5' }]}>
              <MaterialCommunityIcons name="account-cancel" size={32} color="#9C27B0" />
              <Text style={styles.statValue}>{moderationStats.blockedUsers}</Text>
              <Text style={styles.statLabel}>Blocked Users</Text>
            </View>
          </View>
        </View>

        {/* Platform Policies */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Platform Policies</Text>
          {policies.map((policy) => (
            <View key={policy.id} style={styles.policyCard}>
              <View style={styles.policyHeader}>
                <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(policy.category) + '20' }]}>
                  <Text style={[styles.categoryText, { color: getCategoryColor(policy.category) }]}>
                    {policy.category.toUpperCase()}
                  </Text>
                </View>
                <Switch
                  value={policy.enabled}
                  onValueChange={() => handleTogglePolicy(policy.id)}
                  trackColor={{ false: '#E0E0E0', true: '#4CAF50' }}
                  thumbColor={policy.enabled ? '#fff' : '#f4f3f4'}
                />
              </View>
              <Text style={styles.policyName}>{policy.name}</Text>
              <Text style={styles.policyDescription}>{policy.description}</Text>
              {policy.value && (
                <View style={styles.policyValue}>
                  <MaterialCommunityIcons name="information" size={16} color="#666" />
                  <Text style={styles.policyValueText}>Value: {policy.value}</Text>
                </View>
              )}
            </View>
          ))}
        </View>

        {/* System Announcements */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Send System Announcement</Text>
          <View style={styles.announcementCard}>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Title *</Text>
              <TextInput
                style={styles.formInput}
                placeholder="Announcement title"
                value={announcementForm.title}
                onChangeText={(text) => setAnnouncementForm({ ...announcementForm, title: text })}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Message *</Text>
              <TextInput
                style={[styles.formInput, styles.textArea]}
                placeholder="Announcement message"
                multiline
                numberOfLines={4}
                value={announcementForm.message}
                onChangeText={(text) => setAnnouncementForm({ ...announcementForm, message: text })}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Target Audience</Text>
              <View style={styles.roleButtons}>
                {['all', 'customer', 'vendor', 'corporate'].map((role) => (
                  <TouchableOpacity
                    key={role}
                    style={[
                      styles.roleButton,
                      announcementForm.targetRole === role && styles.roleButtonActive
                    ]}
                    onPress={() => setAnnouncementForm({ ...announcementForm, targetRole: role })}
                  >
                    <Text style={[
                      styles.roleButtonText,
                      announcementForm.targetRole === role && styles.roleButtonTextActive
                    ]}>
                      {role.charAt(0).toUpperCase() + role.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity style={styles.sendButton} onPress={handleSendAnnouncement}>
              <MaterialCommunityIcons name="send" size={20} color="white" />
              <Text style={styles.sendButtonText}>Send Announcement</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => navigation.navigate('EquipmentVerification')}
            >
              <MaterialCommunityIcons name="clipboard-check" size={32} color="#FF9800" />
              <Text style={styles.actionTitle}>Review Equipment</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => navigation.navigate('UserManagement')}
            >
              <MaterialCommunityIcons name="account-multiple" size={32} color="#2196F3" />
              <Text style={styles.actionTitle}>Manage Users</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => navigation.navigate('AdminDisputes')}
            >
              <MaterialCommunityIcons name="gavel" size={32} color="#F44336" />
              <Text style={styles.actionTitle}>Handle Disputes</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => navigation.navigate('AuditLog')}
            >
              <MaterialCommunityIcons name="clipboard-list" size={32} color="#607D8B" />
              <Text style={styles.actionTitle}>Audit Logs</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F7F7' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  errorText: { fontSize: 16, color: '#666', marginTop: 16 },
  header: { height: Platform.OS === 'ios' ? 100 : 80, zIndex: 10, ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 2 }, android: { elevation: 4 } }) },
  headerGradient: { flex: 1, justifyContent: 'flex-end', paddingBottom: 10 },
  headerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: 'white' },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: 16, paddingBottom: 40 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: '#333', marginBottom: 16 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  statCard: { width: '48%', borderRadius: 12, padding: 16, alignItems: 'center', elevation: 2 },
  statValue: { fontSize: 24, fontWeight: 'bold', color: '#333', marginTop: 8 },
  statLabel: { fontSize: 11, color: '#666', textAlign: 'center', marginTop: 4 },
  policyCard: { backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 12, elevation: 2 },
  policyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  categoryBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  categoryText: { fontSize: 10, fontWeight: '700' },
  policyName: { fontSize: 16, fontWeight: '700', color: '#333', marginBottom: 6 },
  policyDescription: { fontSize: 13, color: '#666', lineHeight: 20 },
  policyValue: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 6 },
  policyValueText: { fontSize: 12, color: '#666', fontStyle: 'italic' },
  announcementCard: { backgroundColor: 'white', borderRadius: 12, padding: 20, elevation: 2 },
  formGroup: { marginBottom: 16 },
  formLabel: { fontSize: 14, fontWeight: '600', color: '#555', marginBottom: 8 },
  formInput: { borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, padding: 12, fontSize: 14, backgroundColor: '#F9F9F9' },
  textArea: { height: 100, textAlignVertical: 'top' },
  roleButtons: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  roleButton: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, backgroundColor: '#F5F5F5', borderWidth: 2, borderColor: '#E0E0E0' },
  roleButtonActive: { backgroundColor: '#FF9800', borderColor: '#FF9800' },
  roleButtonText: { fontSize: 13, fontWeight: '700', color: '#666' },
  roleButtonTextActive: { color: 'white' },
  sendButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#4CAF50', paddingVertical: 14, borderRadius: 8, gap: 8, marginTop: 8 },
  sendButtonText: { color: 'white', fontSize: 16, fontWeight: '700' },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  actionCard: { width: '48%', backgroundColor: 'white', borderRadius: 12, padding: 20, alignItems: 'center', elevation: 2 },
  actionTitle: { fontSize: 13, fontWeight: '700', color: '#333', marginTop: 12, textAlign: 'center' },
});

export default ComplianceControlScreen;
