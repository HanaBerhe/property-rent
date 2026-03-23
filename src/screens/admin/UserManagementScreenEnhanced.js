/**
 * Enhanced User Management Screen
 * Full CRUD operations with modern UI
 */

import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

// Design System
import {
  Heading3,
  Body,
  Caption,
  Card,
  Button,
  Input,
  SkeletonList,
  EmptyListState,
  colors,
  spacing,
} from '../../design-system';

// API
import {
  getAllUsers,
  verifyUser,
  rejectUserVerification,
  toggleUserBlock,
  updateUserRole,
} from '../../api/supabase/admin.service';

const UserManagementScreenEnhanced = () => {
  const navigation = useNavigation();
  
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [selectedUser, setSelectedUser] = useState(null);
  const [actionModalVisible, setActionModalVisible] = useState(false);

  // Fetch users
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      
      const filters = {};
      if (filterRole !== 'all') {
        filters.role = filterRole;
      }

      const result = await getAllUsers(filters);

      if (result.success) {
        setUsers(result.users || []);
      } else {
        Alert.alert('Error', result.error);
      }
    } catch (error) {
      console.error('Fetch users error:', error);
      Alert.alert('Error', 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [filterRole]);

  useFocusEffect(
    useCallback(() => {
      fetchUsers();
    }, [fetchUsers])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchUsers();
    setRefreshing(false);
  };

  // Filter users by search query
  const filteredUsers = useMemo(() => {
    if (!searchQuery) return users;
    
    const query = searchQuery.toLowerCase();
    return users.filter(user => 
      user.full_name?.toLowerCase().includes(query) ||
      user.email?.toLowerCase().includes(query) ||
      user.phone?.includes(query) ||
      user.business_name?.toLowerCase().includes(query)
    );
  }, [users, searchQuery]);

  // Handle user actions
  const handleVerifyUser = async (user) => {
    Alert.alert(
      'Verify User',
      `Verify ${user.full_name || user.email}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Verify',
          onPress: async () => {
            const result = await verifyUser(user.id, 'admin', 'Verified by admin');
            if (result.success) {
              Alert.alert('Success', 'User verified successfully');
              fetchUsers();
            } else {
              Alert.alert('Error', result.error);
            }
          }
        }
      ]
    );
  };

  const handleBlockUser = async (user) => {
    Alert.alert(
      user.is_blocked ? 'Unblock User' : 'Block User',
      `${user.is_blocked ? 'Unblock' : 'Block'} ${user.full_name || user.email}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: user.is_blocked ? 'Unblock' : 'Block',
          style: user.is_blocked ? 'default' : 'destructive',
          onPress: async () => {
            const result = await toggleUserBlock(
              user.id,
              !user.is_blocked,
              user.is_blocked ? '' : 'Blocked by admin'
            );
            if (result.success) {
              Alert.alert('Success', `User ${user.is_blocked ? 'unblocked' : 'blocked'}`);
              fetchUsers();
            } else {
              Alert.alert('Error', result.error);
            }
          }
        }
      ]
    );
  };

  const handleChangeRole = (user) => {
    setSelectedUser(user);
    setActionModalVisible(true);
  };

  const submitRoleChange = async (newRole) => {
    if (!selectedUser) return;

    const result = await updateUserRole(selectedUser.id, newRole);
    if (result.success) {
      Alert.alert('Success', 'User role updated');
      setActionModalVisible(false);
      setSelectedUser(null);
      fetchUsers();
    } else {
      Alert.alert('Error', result.error);
    }
  };

  // Get role color
  const getRoleColor = (role) => {
    const roleColors = {
      admin: colors.error.main,
      vendor: colors.warning.main,
      customer: colors.info.main,
      corporate: colors.secondary.main,
    };
    return roleColors[role] || colors.neutral[500];
  };

  // Get verification status color
  const getVerificationColor = (status) => {
    const statusColors = {
      verified: colors.success.main,
      pending: colors.warning.main,
      rejected: colors.error.main,
    };
    return statusColors[status] || colors.neutral[500];
  };

  // Render user card
  const renderUserCard = ({ item: user }) => (
    <Card variant="elevated" padding="md" style={styles.userCard}>
      <View style={styles.userHeader}>
        <View style={styles.userAvatar}>
          <MaterialCommunityIcons 
            name="account" 
            size={32} 
            color={getRoleColor(user.role)} 
          />
        </View>
        
        <View style={styles.userInfo}>
          <Body weight="semibold">{user.full_name || 'No Name'}</Body>
          <Caption color={colors.text.secondary}>{user.email}</Caption>
          {user.phone && (
            <Caption color={colors.text.hint}>{user.phone}</Caption>
          )}
        </View>

        <View style={styles.userBadges}>
          <View style={[styles.badge, { backgroundColor: getRoleColor(user.role) + '20' }]}>
            <Caption color={getRoleColor(user.role)} weight="bold">
              {user.role?.toUpperCase()}
            </Caption>
          </View>
          {user.verification_status && (
            <View style={[
              styles.badge, 
              { backgroundColor: getVerificationColor(user.verification_status) + '20' }
            ]}>
              <Caption color={getVerificationColor(user.verification_status)} weight="bold">
                {user.verification_status?.toUpperCase()}
              </Caption>
            </View>
          )}
        </View>
      </View>

      {user.business_name && (
        <View style={styles.userDetail}>
          <MaterialCommunityIcons name="briefcase" size={16} color={colors.text.secondary} />
          <Caption color={colors.text.secondary}>{user.business_name}</Caption>
        </View>
      )}

      {user.city && (
        <View style={styles.userDetail}>
          <MaterialCommunityIcons name="map-marker" size={16} color={colors.text.secondary} />
          <Caption color={colors.text.secondary}>{user.city}</Caption>
        </View>
      )}

      {user.is_blocked && (
        <View style={styles.blockedBanner}>
          <MaterialCommunityIcons name="block-helper" size={16} color={colors.error.main} />
          <Caption color={colors.error.main} weight="bold">BLOCKED</Caption>
        </View>
      )}

      <View style={styles.userActions}>
        {user.verification_status === 'pending' && (
          <Button
            variant="success"
            size="sm"
            icon="check"
            onPress={() => handleVerifyUser(user)}
          >
            Verify
          </Button>
        )}
        
        <Button
          variant={user.is_blocked ? 'outline' : 'danger'}
          size="sm"
          icon={user.is_blocked ? 'lock-open' : 'block-helper'}
          onPress={() => handleBlockUser(user)}
        >
          {user.is_blocked ? 'Unblock' : 'Block'}
        </Button>

        <Button
          variant="ghost"
          size="sm"
          icon="account-cog"
          onPress={() => handleChangeRole(user)}
        >
          Role
        </Button>
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient colors={colors.gradients.dark} style={styles.headerGradient}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text.inverse} />
          </TouchableOpacity>
          <View style={styles.headerTextContainer}>
            <Heading3 color={colors.text.inverse}>User Management</Heading3>
            <Caption color={colors.text.inverse} style={styles.headerSubtitle}>
              {filteredUsers.length} users
            </Caption>
          </View>
          <TouchableOpacity onPress={onRefresh} style={styles.refreshButton}>
            <MaterialCommunityIcons name="refresh" size={24} color={colors.text.inverse} />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Search and Filter */}
      <View style={styles.searchContainer}>
        <Input
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search users..."
          leftIcon="magnify"
          variant="filled"
          size="sm"
        />
        
        <View style={styles.filterRow}>
          {['all', 'customer', 'vendor', 'corporate', 'admin'].map(role => (
            <TouchableOpacity
              key={role}
              style={[
                styles.filterChip,
                filterRole === role && styles.filterChipActive
              ]}
              onPress={() => setFilterRole(role)}
            >
              <Caption 
                color={filterRole === role ? colors.text.inverse : colors.text.secondary}
                weight={filterRole === role ? 'bold' : 'regular'}
              >
                {role.toUpperCase()}
              </Caption>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* User List */}
      {loading && !refreshing ? (
        <View style={styles.content}>
          <SkeletonList count={5} />
        </View>
      ) : filteredUsers.length === 0 ? (
        <View style={styles.content}>
          <EmptyListState
            icon="account-search"
            title="No users found"
            description={searchQuery ? 'Try a different search term' : 'No users match the selected filter'}
          />
        </View>
      ) : (
        <FlatList
          data={filteredUsers}
          renderItem={renderUserCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Role Change Modal */}
      <Modal
        visible={actionModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setActionModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <Card variant="elevated" padding="lg" style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Heading3>Change User Role</Heading3>
              <TouchableOpacity onPress={() => setActionModalVisible(false)}>
                <MaterialCommunityIcons name="close" size={24} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>

            <Body style={styles.modalSubtitle}>
              Select new role for {selectedUser?.full_name || selectedUser?.email}
            </Body>

            <View style={styles.roleOptions}>
              {['customer', 'vendor', 'corporate', 'admin'].map(role => (
                <Button
                  key={role}
                  variant={selectedUser?.role === role ? 'primary' : 'outline'}
                  fullWidth
                  onPress={() => submitRoleChange(role)}
                  style={styles.roleButton}
                >
                  {role.toUpperCase()}
                </Button>
              ))}
            </View>
          </Card>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface.background,
  },
  headerGradient: {
    paddingTop: spacing[12],
    paddingBottom: spacing[4],
    paddingHorizontal: spacing[3],
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTextContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerSubtitle: {
    marginTop: spacing[1],
    opacity: 0.8,
  },
  refreshButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    padding: spacing[4],
    backgroundColor: colors.surface.card,
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing[2],
    marginTop: spacing[3],
  },
  filterChip: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: spacing.component.radius.full,
    backgroundColor: colors.neutral[200],
  },
  filterChipActive: {
    backgroundColor: colors.primary,
  },
  content: {
    flex: 1,
    padding: spacing[4],
  },
  listContent: {
    padding: spacing[4],
    paddingBottom: spacing[12],
  },
  userCard: {
    marginBottom: spacing[3],
  },
  userHeader: {
    flexDirection: 'row',
    marginBottom: spacing[3],
  },
  userAvatar: {
    width: 56,
    height: 56,
    borderRadius: spacing.component.radius.full,
    backgroundColor: colors.neutral[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing[3],
  },
  userInfo: {
    flex: 1,
  },
  userBadges: {
    gap: spacing[1],
  },
  badge: {
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderRadius: spacing.component.radius.sm,
  },
  userDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    marginBottom: spacing[2],
  },
  blockedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    padding: spacing[2],
    backgroundColor: colors.error.bg,
    borderRadius: spacing.component.radius.sm,
    marginBottom: spacing[3],
  },
  userActions: {
    flexDirection: 'row',
    gap: spacing[2],
    marginTop: spacing[3],
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.surface.overlay,
    justifyContent: 'center',
    padding: spacing[5],
  },
  modalContent: {
    maxWidth: 400,
    alignSelf: 'center',
    width: '100%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[4],
  },
  modalSubtitle: {
    marginBottom: spacing[5],
  },
  roleOptions: {
    gap: spacing[3],
  },
  roleButton: {
    marginBottom: 0,
  },
});

export default React.memo(UserManagementScreenEnhanced);
