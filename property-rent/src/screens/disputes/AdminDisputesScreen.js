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
import { fetchDisputes } from '../../store/slices/disputesSlice';
import AdminProtectedRoute from '../../components/admin/AdminProtectedRoute';

const AdminDisputesScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { disputes, loading, error } = useSelector(state => state.disputes);
  const { userInfo } = useSelector(state => state.user);

  useEffect(() => {
    // Fetch disputes when component mounts
    dispatch(fetchDisputes());
  }, [dispatch]);

  // Filter escalated disputes for admin view
  const escalatedDisputes = disputes.filter(dispute => dispute.status === 'escalated');

  const renderDisputeItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.disputeCard}
      onPress={() => navigation.navigate('DisputeDetails', { disputeId: item.id })}
    >
      <View style={styles.disputeHeader}>
        <Text style={styles.disputeSubject} numberOfLines={1}>{item.subject}</Text>
        <Text style={[styles.disputeStatus, getStatusStyle(item.status)]}>
          {item.status}
        </Text>
      </View>
      
      <View style={styles.disputeDetails}>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Reporter:</Text> {item.reporter} ({item.reporterRole})
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Contract:</Text> #{item.contractId}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Created:</Text> {formatDate(item.createdAt)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const getStatusStyle = (status) => {
    switch (status) {
      case 'open':
        return styles.statusOpen;
      case 'in_progress':
        return styles.statusInProgress;
      case 'resolved':
        return styles.statusResolved;
      case 'escalated':
        return styles.statusEscalated;
      default:
        return styles.statusDefault;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <AdminProtectedRoute>
      <ScrollView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Admin Disputes</Text>
        </View>

        {/* Disputes List */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text>Loading disputes...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Text>Error loading disputes: {error}</Text>
          </View>
        ) : (
          <FlatList
            data={escalatedDisputes}
            renderItem={renderDisputeItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContainer}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No escalated disputes found.</Text>
              </View>
            }
          />
        )}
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
  listContainer: {
    padding: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  disputeCard: {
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
  disputeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  disputeSubject: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    flex: 1,
    marginRight: 10,
  },
  disputeStatus: {
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    overflow: 'hidden',
  },
  statusOpen: {
    backgroundColor: '#74B9FF',
    color: colors.white,
  },
  statusInProgress: {
    backgroundColor: '#0984E3',
    color: colors.white,
  },
  statusResolved: {
    backgroundColor: '#00B894',
    color: colors.white,
  },
  statusEscalated: {
    backgroundColor: '#E17055',
    color: colors.white,
  },
  statusDefault: {
    backgroundColor: '#DDDDDD',
    color: '#666666',
  },
  disputeDetails: {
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

export default AdminDisputesScreen;