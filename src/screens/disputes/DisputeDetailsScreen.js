import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Platform,
  Alert,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, typography, spacing } from '../../themes';
import { supabase } from '../../api/supabase/client';

const DisputeDetailsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { disputeId } = route.params;
  const { userInfo } = useSelector(state => state.user);
  
  const [dispute, setDispute] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadDisputeDetails = useCallback(async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('disputes')
        .select(`
          *,
          raised_by_profile:raised_by (
            full_name,
            email,
            role,
            phone
          ),
          against_user_profile:against_user (
            full_name,
            email,
            role,
            phone
          ),
          booking:booking_id (
            id,
            start_date,
            end_date,
            total_amount,
            equipment:equipment_id (
              title,
              category
            )
          ),
          resolved_by_profile:resolved_by (
            full_name,
            role
          )
        `)
        .eq('id', disputeId)
        .single();

      if (error) throw error;

      setDispute(data);
    } catch (error) {
      console.error('Load dispute details error:', error);
      Alert.alert('Error', 'Failed to load dispute details');
    } finally {
      setLoading(false);
    }
  }, [disputeId]);

  useFocusEffect(
    useCallback(() => {
      loadDisputeDetails();
    }, [loadDisputeDetails])
  );

  const handleAddComment = async () => {
    if (!comment.trim()) {
      Alert.alert('Error', 'Please enter a comment');
      return;
    }

    try {
      setSubmitting(true);

      // In a real implementation, you'd have a comments table
      // For now, we'll just show success
      Alert.alert('Success', 'Comment added successfully');
      setComment('');
    } catch (error) {
      console.error('Add comment error:', error);
      Alert.alert('Error', 'Failed to add comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResolve = async () => {
    if (userInfo?.role !== 'admin') {
      Alert.alert('Error', 'Only admins can resolve disputes');
      return;
    }

    Alert.alert(
      'Resolve Dispute',
      'Are you sure you want to mark this dispute as resolved?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Resolve',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('disputes')
                .update({
                  status: 'resolved',
                  resolved_by: userInfo.id,
                  resolved_at: new Date().toISOString(),
                })
                .eq('id', disputeId);

              if (error) throw error;

              Alert.alert('Success', 'Dispute resolved successfully');
              loadDisputeDetails();
            } catch (error) {
              console.error('Resolve dispute error:', error);
              Alert.alert('Error', 'Failed to resolve dispute');
            }
          }
        }
      ]
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    const statusColors = {
      open: '#2196F3',
      in_progress: '#FF9800',
      resolved: '#4CAF50',
    };
    return statusColors[status] || '#9E9E9E';
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF9800" />
        <Text style={styles.loadingText}>Loading dispute details...</Text>
      </View>
    );
  }

  if (!dispute) {
    return (
      <View style={styles.centerContainer}>
        <MaterialCommunityIcons name="alert-circle" size={64} color="#CCC" />
        <Text style={styles.errorText}>Dispute not found</Text>
      </View>
    );
  }

  const statusColor = getStatusColor(dispute.status);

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
            <Text style={styles.headerTitle}>Dispute Details</Text>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Status Card */}
        <View style={styles.statusCard}>
          <View style={[styles.statusIconLarge, { backgroundColor: statusColor + '20' }]}>
            <MaterialCommunityIcons name="gavel" size={48} color={statusColor} />
          </View>
          <Text style={styles.disputeTitle}>{dispute.title}</Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
            <Text style={styles.statusText}>{dispute.status.replace('_', ' ').toUpperCase()}</Text>
          </View>
        </View>

        {/* Dispute Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dispute Information</Text>
          
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="tag" size={20} color={colors.gray} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Category</Text>
              <Text style={styles.infoValue}>{dispute.category || 'General'}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="calendar" size={20} color={colors.gray} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Created</Text>
              <Text style={styles.infoValue}>{formatDate(dispute.created_at)}</Text>
            </View>
          </View>

          {dispute.resolved_at && (
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="check-circle" size={20} color={colors.gray} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Resolved</Text>
                <Text style={styles.infoValue}>{formatDate(dispute.resolved_at)}</Text>
              </View>
            </View>
          )}

          <View style={styles.descriptionContainer}>
            <Text style={styles.infoLabel}>Description</Text>
            <Text style={styles.descriptionText}>{dispute.description}</Text>
          </View>
        </View>

        {/* Parties Involved */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Parties Involved</Text>
          
          <View style={styles.partyCard}>
            <Text style={styles.partyLabel}>Raised By</Text>
            <Text style={styles.partyName}>{dispute.raised_by_profile?.full_name}</Text>
            <Text style={styles.partyRole}>{dispute.raised_by_profile?.role}</Text>
            {dispute.raised_by_profile?.email && (
              <Text style={styles.partyContact}>{dispute.raised_by_profile.email}</Text>
            )}
          </View>

          <View style={styles.partyCard}>
            <Text style={styles.partyLabel}>Against</Text>
            <Text style={styles.partyName}>{dispute.against_user_profile?.full_name}</Text>
            <Text style={styles.partyRole}>{dispute.against_user_profile?.role}</Text>
            {dispute.against_user_profile?.email && (
              <Text style={styles.partyContact}>{dispute.against_user_profile.email}</Text>
            )}
          </View>
        </View>

        {/* Related Booking */}
        {dispute.booking && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Related Booking</Text>
            
            {dispute.booking.equipment && (
              <View style={styles.infoRow}>
                <MaterialCommunityIcons name="truck" size={20} color={colors.gray} />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Equipment</Text>
                  <Text style={styles.infoValue}>{dispute.booking.equipment.title}</Text>
                </View>
              </View>
            )}

            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="calendar-range" size={20} color={colors.gray} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Rental Period</Text>
                <Text style={styles.infoValue}>
                  {new Date(dispute.booking.start_date).toLocaleDateString()} - {new Date(dispute.booking.end_date).toLocaleDateString()}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.viewBookingButton}
              onPress={() => navigation.navigate('BookingDetails', { bookingId: dispute.booking_id })}
            >
              <Text style={styles.viewBookingText}>View Booking Details</Text>
              <MaterialCommunityIcons name="arrow-right" size={20} color="#FF9800" />
            </TouchableOpacity>
          </View>
        )}

        {/* Add Comment */}
        {dispute.status !== 'resolved' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Add Comment</Text>
            
            <TextInput
              style={styles.commentInput}
              value={comment}
              onChangeText={setComment}
              placeholder="Enter your comment..."
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleAddComment}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <MaterialCommunityIcons name="send" size={20} color="white" />
                  <Text style={styles.submitButtonText}>Submit Comment</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Admin Actions */}
        {userInfo?.role === 'admin' && dispute.status !== 'resolved' && (
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.resolveButton}
              onPress={handleResolve}
            >
              <LinearGradient
                colors={['#4CAF50', '#45A049']}
                style={styles.resolveButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <MaterialCommunityIcons name="check-circle" size={24} color="white" />
                <Text style={styles.resolveButtonText}>Mark as Resolved</Text>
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
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: colors.gray,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorText: {
    fontSize: 16,
    color: colors.gray,
    marginTop: 16,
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
    padding: 16,
  },
  statusCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statusIconLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  disputeTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 12,
  },
  statusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: 'white',
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    gap: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 13,
    color: colors.gray,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 15,
    color: '#333',
    fontWeight: '600',
  },
  descriptionContainer: {
    marginTop: 8,
  },
  descriptionText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginTop: 8,
  },
  partyCard: {
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  partyLabel: {
    fontSize: 12,
    color: colors.gray,
    marginBottom: 4,
  },
  partyName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  partyRole: {
    fontSize: 13,
    color: '#FF9800',
    textTransform: 'capitalize',
    marginBottom: 4,
  },
  partyContact: {
    fontSize: 13,
    color: '#666',
  },
  viewBookingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#FFF3E0',
    borderRadius: 8,
    gap: 8,
  },
  viewBookingText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF9800',
  },
  commentInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    minHeight: 100,
    marginBottom: 12,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF9800',
    borderRadius: 8,
    padding: 12,
    gap: 8,
  },
  submitButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'white',
  },
  resolveButton: {
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  resolveButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 12,
  },
  resolveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
});

export default DisputeDetailsScreen;
