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

const ContractDetailsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { contractId } = route.params;
  const { userInfo } = useSelector(state => state.user);
  
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadContractDetails = useCallback(async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('contracts')
        .select(`
          *,
          equipment:equipment_id (title, category, brand, model),
          lessee:lessee_id (full_name, email, phone),
          lessor:lessor_id (full_name, email, phone, business_name)
        `)
        .eq('id', contractId)
        .single();

      if (error) throw error;
      setContract(data);
    } catch (error) {
      console.error('Load contract details error:', error);
      Alert.alert('Error', 'Failed to load contract details');
    } finally {
      setLoading(false);
    }
  }, [contractId]);

  useFocusEffect(
    useCallback(() => {
      loadContractDetails();
    }, [loadContractDetails])
  );

  const handleSignContract = async () => {
    if (userInfo?.id !== contract?.lessee_id) {
      Alert.alert('Error', 'Only the lessee can sign this contract');
      return;
    }

    Alert.alert(
      'Sign Contract',
      'Are you sure you want to sign this contract?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('contracts')
                .update({
                  lessee_signature: `${userInfo.full_name} - ${new Date().toISOString()}`,
                  signed_at: new Date().toISOString(),
                  status: 'signed',
                })
                .eq('id', contractId);

              if (error) throw error;
              Alert.alert('Success', 'Contract signed successfully!');
              loadContractDetails();
            } catch (error) {
              console.error('Sign contract error:', error);
              Alert.alert('Error', 'Failed to sign contract');
            }
          }
        }
      ]
    );
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'ETB' }).format(amount || 0);
  };

  const getStatusColor = (status) => {
    const colors = {
      draft: '#9E9E9E',
      pending_signature: '#2196F3',
      signed: '#FF9800',
      active: '#4CAF50',
      completed: '#9C27B0',
      terminated: '#F44336',
    };
    return colors[status] || '#9E9E9E';
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF9800" />
        <Text style={styles.loadingText}>Loading contract...</Text>
      </View>
    );
  }

  if (!contract) {
    return (
      <View style={styles.centerContainer}>
        <MaterialCommunityIcons name="alert-circle" size={64} color="#CCC" />
        <Text style={styles.errorText}>Contract not found</Text>
      </View>
    );
  }

  const statusColor = getStatusColor(contract.status);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <LinearGradient colors={['#263238', '#37474F']} style={styles.headerGradient}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <MaterialCommunityIcons name="arrow-left" size={24} color="white" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Contract Details</Text>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.statusCard}>
          <View style={[styles.statusIcon, { backgroundColor: statusColor + '20' }]}>
            <MaterialCommunityIcons name="file-document" size={48} color={statusColor} />
          </View>
          <Text style={styles.contractTitle}>{contract.machinery_type || 'Equipment Contract'}</Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
            <Text style={styles.statusText}>{contract.status.replace('_', ' ').toUpperCase()}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contract Information</Text>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="identifier" size={20} color={colors.gray} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Contract Number</Text>
              <Text style={styles.infoValue}>{contract.contract_number || contract.id.substring(0, 8)}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="calendar-range" size={20} color={colors.gray} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Contract Period</Text>
              <Text style={styles.infoValue}>
                {new Date(contract.start_date).toLocaleDateString()} - {new Date(contract.end_date).toLocaleDateString()}
              </Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="cash" size={20} color={colors.gray} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Total Amount</Text>
              <Text style={[styles.infoValue, styles.amountText]}>{formatCurrency(contract.total_amount)}</Text>
            </View>
          </View>
        </View>

        {contract.equipment && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Equipment Details</Text>
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="truck" size={20} color={colors.gray} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Equipment</Text>
                <Text style={styles.infoValue}>{contract.equipment.title}</Text>
              </View>
            </View>
            {contract.plate_number && (
              <View style={styles.infoRow}>
                <MaterialCommunityIcons name="card-text" size={20} color={colors.gray} />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Plate Number</Text>
                  <Text style={styles.infoValue}>{contract.plate_number}</Text>
                </View>
              </View>
            )}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Parties</Text>
          <View style={styles.partyCard}>
            <Text style={styles.partyLabel}>Lessee</Text>
            <Text style={styles.partyName}>{contract.lessee?.full_name}</Text>
            <Text style={styles.partyContact}>{contract.lessee?.email}</Text>
          </View>
          <View style={styles.partyCard}>
            <Text style={styles.partyLabel}>Lessor</Text>
            <Text style={styles.partyName}>{contract.lessor?.business_name || contract.lessor?.full_name}</Text>
            <Text style={styles.partyContact}>{contract.lessor?.email}</Text>
          </View>
        </View>

        {contract.status === 'pending_signature' && userInfo?.id === contract.lessee_id && (
          <View style={styles.section}>
            <TouchableOpacity style={styles.signButton} onPress={handleSignContract}>
              <LinearGradient colors={['#FF9800', '#F57C00']} style={styles.signButtonGradient}>
                <MaterialCommunityIcons name="pen" size={24} color="white" />
                <Text style={styles.signButtonText}>Sign Contract</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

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
  header: {
    height: Platform.OS === 'ios' ? 100 : 80,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1 },
      android: { elevation: 4 },
    }),
  },
  headerGradient: { flex: 1, justifyContent: 'flex-end', paddingBottom: 10 },
  headerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: 'white' },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  scrollView: { flex: 1, padding: 16 },
  statusCard: { backgroundColor: 'white', borderRadius: 16, padding: 24, alignItems: 'center', marginBottom: 16, elevation: 3 },
  statusIcon: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  contractTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 12 },
  statusBadge: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  statusText: { fontSize: 12, fontWeight: 'bold', color: 'white' },
  section: { backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 16, elevation: 2 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 16 },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 16, gap: 12 },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 13, color: colors.gray, marginBottom: 4 },
  infoValue: { fontSize: 15, color: '#333', fontWeight: '600' },
  amountText: { color: '#FF9800', fontWeight: 'bold' },
  partyCard: { backgroundColor: '#F9F9F9', borderRadius: 8, padding: 12, marginBottom: 12 },
  partyLabel: { fontSize: 12, color: colors.gray, marginBottom: 4 },
  partyName: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 2 },
  partyContact: { fontSize: 13, color: '#666' },
  signButton: { borderRadius: 12, overflow: 'hidden', elevation: 4 },
  signButtonGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 16, gap: 12 },
  signButtonText: { fontSize: 16, fontWeight: 'bold', color: 'white' },
});

export default ContractDetailsScreen;
