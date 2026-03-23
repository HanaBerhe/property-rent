import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  Alert,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../themes';
import { supabase } from '../../api/supabase/client';

const InsuranceDetailsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { policyId } = route.params;
  const { userInfo } = useSelector(state => state.user);
  
  const [policy, setPolicy] = useState(null);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadPolicyDetails = useCallback(async () => {
    try {
      setLoading(true);

      const [policyResult, claimsResult] = await Promise.all([
        supabase
          .from('insurance_policies')
          .select('*, equipment:equipment_id (title, category, brand, model, plate_number)')
          .eq('id', policyId)
          .single(),
        supabase
          .from('insurance_claims')
          .select('*')
          .eq('policy_id', policyId)
          .order('created_at', { ascending: false })
      ]);

      if (policyResult.error) throw policyResult.error;
      setPolicy(policyResult.data);
      setClaims(claimsResult.data || []);
    } catch (error) {
      console.error('Load policy details error:', error);
      Alert.alert('Error', 'Failed to load policy details');
    } finally {
      setLoading(false);
    }
  }, [policyId]);

  useFocusEffect(
    useCallback(() => {
      loadPolicyDetails();
    }, [loadPolicyDetails])
  );

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'ETB' }).format(amount || 0);
  };

  const getStatusColor = (status) => {
    const colors = { active: '#4CAF50', expired: '#F44336', cancelled: '#9E9E9E', pending: '#FF9800' };
    return colors[status] || '#9E9E9E';
  };

  const getClaimStatusColor = (status) => {
    const colors = { submitted: '#2196F3', processing: '#FF9800', approved: '#4CAF50', rejected: '#F44336', paid: '#9C27B0' };
    return colors[status] || '#9E9E9E';
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF9800" />
        <Text style={styles.loadingText}>Loading policy...</Text>
      </View>
    );
  }

  if (!policy) {
    return (
      <View style={styles.centerContainer}>
        <MaterialCommunityIcons name="alert-circle" size={64} color="#CCC" />
        <Text style={styles.errorText}>Policy not found</Text>
      </View>
    );
  }

  const statusColor = getStatusColor(policy.status);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <LinearGradient colors={['#263238', '#37474F']} style={styles.headerGradient}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <MaterialCommunityIcons name="arrow-left" size={24} color="white" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Policy Details</Text>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.statusCard}>
          <View style={[styles.statusIcon, { backgroundColor: statusColor + '20' }]}>
            <MaterialCommunityIcons name="shield-check" size={48} color={statusColor} />
          </View>
          <Text style={styles.policyNumber}>{policy.policy_number}</Text>
          <Text style={styles.provider}>{policy.provider}</Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
            <Text style={styles.statusText}>{policy.status.toUpperCase()}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Policy Information</Text>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="cash" size={20} color={colors.gray} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Coverage Amount</Text>
              <Text style={[styles.infoValue, styles.amountText]}>{formatCurrency(policy.coverage_amount)}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="calendar-range" size={20} color={colors.gray} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Policy Period</Text>
              <Text style={styles.infoValue}>
                {new Date(policy.start_date).toLocaleDateString()} - {new Date(policy.expiry_date).toLocaleDateString()}
              </Text>
            </View>
          </View>
          {policy.premium_amount && (
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="credit-card" size={20} color={colors.gray} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Premium Amount</Text>
                <Text style={styles.infoValue}>{formatCurrency(policy.premium_amount)}</Text>
              </View>
            </View>
          )}
        </View>

        {policy.equipment && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Insured Equipment</Text>
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="truck" size={20} color={colors.gray} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Equipment</Text>
                <Text style={styles.infoValue}>{policy.equipment.title}</Text>
              </View>
            </View>
            {policy.equipment.plate_number && (
              <View style={styles.infoRow}>
                <MaterialCommunityIcons name="card-text" size={20} color={colors.gray} />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Plate Number</Text>
                  <Text style={styles.infoValue}>{policy.equipment.plate_number}</Text>
                </View>
              </View>
            )}
          </View>
        )}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Claims History</Text>
            <TouchableOpacity
              style={styles.addClaimButton}
              onPress={() => navigation.navigate('AddClaim', { policyId: policy.id, equipmentId: policy.equipment_id })}
            >
              <MaterialCommunityIcons name="plus" size={20} color="#FF9800" />
              <Text style={styles.addClaimText}>New Claim</Text>
            </TouchableOpacity>
          </View>

          {claims.length > 0 ? (
            claims.map((claim) => (
              <View key={claim.id} style={styles.claimCard}>
                <View style={styles.claimHeader}>
                  <Text style={styles.claimNumber}>{claim.claim_number}</Text>
                  <View style={[styles.claimStatusBadge, { backgroundColor: getClaimStatusColor(claim.status) }]}>
                    <Text style={styles.claimStatusText}>{claim.status.toUpperCase()}</Text>
                  </View>
                </View>
                <Text style={styles.claimDescription} numberOfLines={2}>{claim.description}</Text>
                <View style={styles.claimFooter}>
                  <Text style={styles.claimAmount}>{formatCurrency(claim.claim_amount)}</Text>
                  <Text style={styles.claimDate}>{new Date(claim.claim_date).toLocaleDateString()}</Text>
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.noClaimsText}>No claims submitted yet</Text>
          )}
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, fontSize: 14, color: colors.gray },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  errorText: { fontSize: 16, color: colors.gray, marginTop: 16 },
  header: { height: Platform.OS === 'ios' ? 100 : 80, ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1 }, android: { elevation: 4 } }) },
  headerGradient: { flex: 1, justifyContent: 'flex-end', paddingBottom: 10 },
  headerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: 'white' },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  scrollView: { flex: 1, padding: 16 },
  statusCard: { backgroundColor: 'white', borderRadius: 16, padding: 24, alignItems: 'center', marginBottom: 16, elevation: 3 },
  statusIcon: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  policyNumber: { fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  provider: { fontSize: 14, color: colors.gray, marginBottom: 12 },
  statusBadge: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  statusText: { fontSize: 12, fontWeight: 'bold', color: 'white' },
  section: { backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 16, elevation: 2 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  addClaimButton: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  addClaimText: { fontSize: 14, fontWeight: '600', color: '#FF9800' },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 16, gap: 12 },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 13, color: colors.gray, marginBottom: 4 },
  infoValue: { fontSize: 15, color: '#333', fontWeight: '600' },
  amountText: { color: '#FF9800', fontWeight: 'bold' },
  claimCard: { backgroundColor: '#F9F9F9', borderRadius: 8, padding: 12, marginBottom: 12 },
  claimHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  claimNumber: { fontSize: 14, fontWeight: 'bold', color: '#333' },
  claimStatusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  claimStatusText: { fontSize: 10, fontWeight: 'bold', color: 'white' },
  claimDescription: { fontSize: 13, color: '#666', marginBottom: 8 },
  claimFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  claimAmount: { fontSize: 14, fontWeight: 'bold', color: '#FF9800' },
  claimDate: { fontSize: 12, color: colors.gray },
  noClaimsText: { fontSize: 14, color: colors.gray, textAlign: 'center', padding: 20, fontStyle: 'italic' },
});

export default InsuranceDetailsScreen;
