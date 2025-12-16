import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  FlatList,
  Alert,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation, useRoute } from '@react-navigation/native';
import { IconButton } from 'react-native-paper';
import colors from '../../themes/colors';
import { 
  addComment, 
  updateDisputeStatus, 
  escalateDispute, 
  resolveDispute 
} from '../../store/slices/disputesSlice';
import { isAdmin, isLessee, isLessor } from '../../utils/roleUtils';

const DisputeDetailsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useDispatch();
  const { disputeId } = route.params;
  const { disputes } = useSelector(state => state.disputes);
  const { userInfo } = useSelector(state => state.user);

  const dispute = disputes.find(d => d.id === disputeId);

  const [commentText, setCommentText] = useState('');

  if (!dispute) {
    return (
      <View style={styles.container}>
        <Text>Dispute not found</Text>
      </View>
    );
  }

  const handleAddComment = () => {
    if (!commentText.trim()) {
      Alert.alert('Validation Error', 'Please enter a comment');
      return;
    }

    const comment = {
      id: Date.now(),
      author: userInfo.fullName,
      authorRole: userInfo.role,
      text: commentText,
      timestamp: new Date().toISOString(),
    };

    dispatch(addComment({ disputeId, comment }));
    setCommentText('');
  };

  const handleUpdateStatus = (status) => {
    Alert.alert(
      'Update Status',
      `Are you sure you want to update the dispute status to ${status}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Update',
          onPress: () => {
            dispatch(updateDisputeStatus({ disputeId, status }));
            Alert.alert('Success', 'Dispute status updated successfully!');
          }
        }
      ]
    );
  };

  const handleEscalate = () => {
    Alert.alert(
      'Escalate Dispute',
      'Are you sure you want to escalate this dispute to administration?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Escalate',
          onPress: () => {
            dispatch(escalateDispute(disputeId));
            Alert.alert('Success', 'Dispute escalated successfully!');
          }
        }
      ]
    );
  };

  const handleResolve = () => {
    Alert.alert(
      'Resolve Dispute',
      'Are you sure you want to mark this dispute as resolved?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Resolve',
          onPress: () => {
            dispatch(resolveDispute(disputeId));
            Alert.alert('Success', 'Dispute resolved successfully!');
          }
        }
      ]
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const renderComment = ({ item }) => (
    <View style={styles.commentItem}>
      <View style={styles.commentHeader}>
        <Text style={styles.commentAuthor}>{item.author} <Text style={styles.commentRole}>({item.authorRole})</Text></Text>
        <Text style={styles.commentTimestamp}>{formatDate(item.timestamp)}</Text>
      </View>
      <Text style={styles.commentText}>{item.text}</Text>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <IconButton 
            icon="arrow-left" 
            size={24} 
            iconColor={colors.white} 
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Dispute Details</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Dispute Info */}
      <View style={styles.section}>
        <View style={styles.disputeHeader}>
          <Text style={styles.disputeSubject}>{dispute.subject}</Text>
          <Text style={[styles.disputeStatus, getStatusStyle(dispute.status)]}>
            {dispute.status}
          </Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.label}>Reporter:</Text>
          <Text style={styles.value}>{dispute.reporter} ({dispute.reporterRole})</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.label}>Contract ID:</Text>
          <Text style={styles.value}>#{dispute.contractId}</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.label}>Created:</Text>
          <Text style={styles.value}>{formatDate(dispute.createdAt)}</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.label}>Last Updated:</Text>
          <Text style={styles.value}>{formatDate(dispute.updatedAt)}</Text>
        </View>
        
        <View style={styles.descriptionContainer}>
          <Text style={styles.label}>Description:</Text>
          <Text style={styles.descriptionText}>{dispute.description}</Text>
        </View>
      </View>

      {/* Comments Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Comments</Text>
        
        {dispute.comments && dispute.comments.length > 0 ? (
          <FlatList
            data={dispute.comments}
            renderItem={renderComment}
            keyExtractor={(item) => item.id.toString()}
            scrollEnabled={false}
          />
        ) : (
          <Text style={styles.noCommentsText}>No comments yet. Be the first to comment!</Text>
        )}
        
        {/* Add Comment Form */}
        <View style={styles.commentForm}>
          <TextInput
            style={[styles.input, styles.commentInput]}
            value={commentText}
            onChangeText={setCommentText}
            placeholder="Add your comment..."
            multiline
            numberOfLines={3}
          />
          <TouchableOpacity 
            style={styles.commentButton}
            onPress={handleAddComment}
          >
            <Text style={styles.commentButtonText}>Add Comment</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionsContainer}>
        {(isLessee(userInfo) || isLessor(userInfo)) && dispute.status !== 'resolved' && (
          <>
            {dispute.status === 'open' && (
              <TouchableOpacity 
                style={[styles.actionButton, styles.inProgressButton]}
                onPress={() => handleUpdateStatus('in_progress')}
              >
                <Text style={styles.actionButtonText}>Mark In Progress</Text>
              </TouchableOpacity>
            )}
            
            <TouchableOpacity 
              style={[styles.actionButton, styles.escalateButton]}
              onPress={handleEscalate}
            >
              <Text style={styles.actionButtonText}>Escalate</Text>
            </TouchableOpacity>
          </>
        )}
        
        {isAdmin(userInfo) && dispute.status !== 'resolved' && (
          <>
            <TouchableOpacity 
              style={[styles.actionButton, styles.resolveButton]}
              onPress={handleResolve}
            >
              <Text style={styles.actionButtonText}>Mark Resolved</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </ScrollView>
  );
};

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
  backButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.white,
  },
  placeholder: {
    width: 40,
  },
  section: {
    backgroundColor: colors.white,
    margin: 15,
    borderRadius: 10,
    padding: 15,
    elevation: 2,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  disputeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  disputeSubject: {
    fontSize: 18,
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
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  label: {
    fontSize: 14,
    color: colors.textSecondary,
    flex: 1,
  },
  value: {
    fontSize: 14,
    color: colors.text,
    flex: 1,
    textAlign: 'right',
    fontWeight: '500',
  },
  descriptionContainer: {
    marginTop: 15,
  },
  descriptionText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 15,
  },
  commentItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
    paddingBottom: 15,
    marginBottom: 15,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  commentAuthor: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.text,
  },
  commentRole: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  commentTimestamp: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  commentText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  noCommentsText: {
    textAlign: 'center',
    color: colors.textSecondary,
    fontStyle: 'italic',
    padding: 20,
  },
  commentForm: {
    marginTop: 15,
  },
  commentInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  commentButton: {
    backgroundColor: colors.primary,
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
    marginTop: 10,
  },
  commentButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    flexWrap: 'wrap',
  },
  actionButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 5,
    minWidth: 120,
    marginBottom: 10,
  },
  inProgressButton: {
    backgroundColor: '#74B9FF',
  },
  escalateButton: {
    backgroundColor: '#E17055',
  },
  resolveButton: {
    backgroundColor: '#00B894',
  },
  actionButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default DisputeDetailsScreen;