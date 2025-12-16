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
import { 
  fetchNotifications, 
  markAsRead, 
  markAllAsRead, 
  removeNotification 
} from '../../store/slices/notificationsSlice';

const NotificationsListScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { notifications, unreadCount, loading, error } = useSelector(state => state.notifications);

  useEffect(() => {
    // Fetch notifications when component mounts
    dispatch(fetchNotifications());
  }, [dispatch]);

  const handleMarkAsRead = (notificationId) => {
    dispatch(markAsRead(notificationId));
  };

  const handleMarkAllAsRead = () => {
    dispatch(markAllAsRead());
  };

  const handleRemoveNotification = (notificationId) => {
    dispatch(removeNotification(notificationId));
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'payment_due':
        return 'currency-usd';
      case 'contract_expiry':
        return 'file-document';
      case 'maintenance_due':
        return 'tools';
      case 'insurance_expiry':
        return 'shield-check';
      default:
        return 'bell';
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'payment_due':
        return '#74B9FF';
      case 'contract_expiry':
        return '#9b59b6';
      case 'maintenance_due':
        return '#00B894';
      case 'insurance_expiry':
        return '#E17055';
      default:
        return colors.primary;
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${diffInHours} hours ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const renderNotificationItem = ({ item }) => (
    <View style={[styles.notificationCard, !item.read && styles.unreadNotification]}>
      <View style={styles.notificationHeader}>
        <View style={[styles.iconContainer, { backgroundColor: getTypeColor(item.type) }]}>
          <IconButton 
            icon={getTypeIcon(item.type)} 
            size={20} 
            iconColor={colors.white} 
          />
        </View>
        <View style={styles.notificationContent}>
          <Text style={[styles.notificationTitle, !item.read && styles.unreadTitle]}>
            {item.title}
          </Text>
          <Text style={styles.notificationMessage} numberOfLines={2}>
            {item.message}
          </Text>
          <Text style={styles.notificationTime}>
            {formatDate(item.timestamp)}
          </Text>
        </View>
        <View style={styles.notificationActions}>
          {!item.read && (
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => handleMarkAsRead(item.id)}
            >
              <Text style={styles.actionText}>Mark Read</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleRemoveNotification(item.id)}
          >
            <Text style={styles.actionText}>Dismiss</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notifications</Text>
        {unreadCount > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadCount}>{unreadCount}</Text>
          </View>
        )}
        <TouchableOpacity 
          style={styles.markAllButton}
          onPress={handleMarkAllAsRead}
          disabled={unreadCount === 0}
        >
          <Text style={[styles.markAllText, unreadCount === 0 && styles.disabledText]}>
            Mark All Read
          </Text>
        </TouchableOpacity>
      </View>

      {/* Notifications List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <Text>Loading notifications...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text>Error loading notifications: {error}</Text>
        </View>
      ) : notifications.length > 0 ? (
        <FlatList
          data={notifications}
          renderItem={renderNotificationItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No notifications at this time.</Text>
        </View>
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
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.white,
  },
  unreadBadge: {
    backgroundColor: '#E17055',
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadCount: {
    color: colors.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  markAllButton: {
    padding: 5,
  },
  markAllText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
  disabledText: {
    color: 'rgba(255, 255, 255, 0.5)',
  },
  listContainer: {
    padding: 20,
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
  notificationCard: {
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
  unreadNotification: {
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconContainer: {
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 5,
  },
  unreadTitle: {
    color: colors.primary,
  },
  notificationMessage: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 5,
    lineHeight: 20,
  },
  notificationTime: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  notificationActions: {
    flexDirection: 'column',
    marginLeft: 10,
  },
  actionButton: {
    padding: 5,
    marginBottom: 5,
  },
  actionText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: 'bold',
  },
});

export default NotificationsListScreen;