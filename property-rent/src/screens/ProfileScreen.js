import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { clearUser } from '../store/slices/userSlice';
import colors from '../themes/colors';
import { IconButton } from 'react-native-paper';
import HomeButton from '../components/ui/HomeButton';

const ProfileScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { userInfo } = useSelector(state => state.user);

  const handleLogout = () => {
    dispatch(clearUser());
    navigation.navigate('Hero');
  };

  if (!userInfo) {
    return (
      <View style={styles.container}>
        <Text>User not found</Text>
      </View>
    );
  }

  // Use fullName instead of name to match the authService structure
  const displayName = userInfo.fullName || userInfo.name || 'User';
  const displayEmail = userInfo.email || 'user@example.com';
  const displayRole = userInfo.role || 'Property Owner & Customer';
  const displayMemberSince = userInfo.memberSince || 'Unknown';
  const displayAvatar = userInfo.avatar || displayName.charAt(0).toUpperCase();

  return (
    <ScrollView style={styles.container}>
      <HomeButton />
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Text style={styles.avatarText}>{displayAvatar}</Text>
        </View>
        <Text style={styles.name}>{displayName}</Text>
        <Text style={styles.role}>{displayRole}</Text>
        <Text style={styles.memberSince}>Member since {displayMemberSince}</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email:</Text>
            <Text style={styles.infoValue}>{displayEmail}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Full Name:</Text>
            <Text style={styles.infoValue}>{displayName}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Account Type:</Text>
            <Text style={styles.infoValue}>{displayRole}</Text>
          </View>
        </View>

        <TouchableOpacity 
          style={styles.actionButton} 
          onPress={() => navigation.navigate('AuditLog')}
        >
          <IconButton 
            icon="clipboard-list" 
            size={24} 
            iconColor={colors.white} 
            style={styles.actionIcon}
          />
          <Text style={styles.actionText}>View Audit Log</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <IconButton 
            icon="logout" 
            size={24} 
            iconColor={colors.white} 
            style={styles.logoutIcon}
          />
          <Text style={styles.logoutText}>Logout</Text>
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
    alignItems: 'center',
    paddingVertical: 40,
    backgroundColor: colors.primary,
    paddingTop: 100, // Add extra padding to account for the home button
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  avatarText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: colors.white,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.white,
    marginBottom: 5,
  },
  role: {
    fontSize: 16,
    color: colors.white,
    opacity: 0.9,
    marginBottom: 5,
  },
  memberSince: {
    fontSize: 14,
    color: colors.white,
    opacity: 0.8,
  },
  content: {
    padding: 20,
  },
  infoCard: {
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    elevation: 5,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  infoLabel: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '600',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondary,
    borderRadius: 10,
    padding: 15,
    marginTop: 20,
  },
  actionIcon: {
    marginRight: 10,
    backgroundColor: 'transparent',
  },
  actionText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.white,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: 10,
    padding: 15,
    marginTop: 20,
  },
  logoutIcon: {
    marginRight: 10,
    backgroundColor: 'transparent',
  },
  logoutText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.white,
  },
});

export default ProfileScreen;