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
import { isAdmin } from '../../utils/roleUtils';
import HomeButton from '../../components/ui/HomeButton';

const DisputesListScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { disputes, loading, error } = useSelector(state => state.disputes);
  const { userInfo } = useSelector(state => state.user);

  useEffect(() => {
    // Fetch disputes when component mounts
    dispatch(fetchDisputes());
  }, [dispatch]);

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
        <Text style={styles.detailText} numberOfLines={2}>
          <Text style={styles.detailLabel}>Description:</Text> {item.description}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Comments:</Text> {item.comments ? item.comments.length : 0}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Last Updated:</Text> {formatDate(item.updatedAt)}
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
      case 'escalated':
        return styles.statusEscalated;
      case 'resolved':
        return styles.statusResolved;
      default:
        return styles.statusDefault;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <ScrollView style={styles.container}>
      <HomeButton />
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Disputes</Text>
        {isAdmin(userInfo) && (
          <TouchableOpacity 
            style={styles.adminButton}
            onPress={() => navigation.navigate('AdminDisputes')}
          >
            <Text style={styles.adminButtonText}>Admin View</Text>
          </TouchableOpacity>
        )}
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
          data={disputes}
          renderItem={renderDisputeItem}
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
  adminButton: {
    backgroundColor: colors.secondary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
  },
  adminButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: 'bold',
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
    backgroundColor: '#FFEAA7',
    color: '#2D3436',
  },
  statusEscalated: {
    backgroundColor: '#E17055',
    color: colors.white,
  },
  statusResolved: {
    backgroundColor: '#00B894',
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

export default DisputesListScreen;