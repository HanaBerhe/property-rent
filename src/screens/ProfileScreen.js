import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { clearUser } from '../store/slices/userSlice';
import { colors, typography, spacing } from '../themes';
import { IconButton } from 'react-native-paper';
import HomeButton from '../components/ui/HomeButton';

const ProfileScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { userInfo } = useSelector(state => state.user);

  const handleLogout = async () => {
    try {
      // Sign out from Supabase
      await supabase.auth.signOut();
      // Clear Redux store
      dispatch(clearUser());
      // Navigate to Hero screen
      navigation.navigate('Hero');
    } catch (error) {
      console.error('Logout error:', error);
      // Still clear Redux and navigate even if Supabase signout fails
      dispatch(clearUser());
      navigation.navigate('Hero');
    }
  };

  if (!userInfo) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>User not found</Text>
      </View>
    );
  }

  // Map database fields from profiles table
  const displayName = userInfo.full_name || userInfo.fullName || 'User';
  const displayEmail = userInfo.email || 'user@example.com';
  const displayPhone = userInfo.phone || 'Not provided';
  const displayRole = userInfo.role || 'customer';
  const displayCity = userInfo.city || 'Not specified';
  const displayRegion = userInfo.region || 'Not specified';
  const displayBusinessName = userInfo.business_name || null;
  const displayAvatar = userInfo.avatar_url;
  const displayAverageRating = userInfo.average_rating || 0;
  const displayTotalReviews = userInfo.total_reviews || 0;
  const memberSince = userInfo.member_since || userInfo.created_at || 'Unknown';
  
  // Format member since date
  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  // Role display mapping
  const roleDisplay = {
    customer: 'Customer',
    vendor: 'Equipment Vendor',
    corporate: 'Corporate Account',
    admin: 'Administrator',
    support: 'Support Staff',
  };

  return (
    <ScrollView style={styles.container}>
      <HomeButton />
      
      {/* Header with gradient */}
      <View style={styles.header}>
        {displayAvatar ? (
          <Image source={{ uri: displayAvatar }} style={styles.avatarImage} />
        ) : (
          <View style={[styles.avatar, { backgroundColor: '#FF9800' }]}>
            <Text style={styles.avatarText}>
              {displayName.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
        
        <Text style={styles.name}>{displayName}</Text>
        
        {displayBusinessName && (
          <Text style={styles.businessName}>{displayBusinessName}</Text>
        )}
        
        <Text style={styles.role}>{roleDisplay[displayRole] || displayRole}</Text>
        
        {/* Rating for vendors */}
        {displayRole === 'vendor' && displayTotalReviews > 0 && (
          <View style={styles.ratingContainer}>
            <Text style={styles.ratingIcon}>⭐</Text>
            <Text style={styles.ratingText}>
              {displayAverageRating.toFixed(1)} ({displayTotalReviews} reviews)
            </Text>
          </View>
        )}
        
        <Text style={styles.memberSince}>
          Member since {formatDate(memberSince)}
        </Text>
      </View>

      <View style={styles.content}>
        {/* Personal Information Card */}
        <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>Personal Information</Text>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Full Name:</Text>
            <Text style={styles.infoValue}>{displayName}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email:</Text>
            <Text style={styles.infoValue}>{displayEmail}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Phone:</Text>
            <Text style={styles.infoValue}>{displayPhone}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Account Type:</Text>
            <Text style={styles.infoValue}>{roleDisplay[displayRole]}</Text>
          </View>
        </View>

        {/* Location Information Card */}
        <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>Location</Text>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>City:</Text>
            <Text style={styles.infoValue}>{displayCity}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Region:</Text>
            <Text style={styles.infoValue}>{displayRegion}</Text>
          </View>
        </View>

        {/* Business Information (for vendors) */}
        {displayRole === 'vendor' && displayBusinessName && (
          <View style={styles.infoCard}>
            <Text style={styles.cardTitle}>Business Information</Text>
            
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Business Name:</Text>
              <Text style={styles.infoValue}>{displayBusinessName}</Text>
            </View>
            
            {userInfo.tin_number && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>TIN Number:</Text>
                <Text style={styles.infoValue}>{userInfo.tin_number}</Text>
              </View>
            )}
          </View>
        )}

        {/* Action Buttons */}
        <TouchableOpacity 
          style={styles.actionButton} 
          onPress={() => navigation.navigate('EditProfile')}
        >
          <IconButton 
            icon="account-edit" 
            size={24} 
            iconColor={colors.white} 
            style={styles.actionIcon}
          />
          <Text style={styles.actionText}>Edit Profile</Text>
        </TouchableOpacity>

        {displayRole === 'admin' && (
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: colors.secondary }]} 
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
        )}
        
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <IconButton 
            icon="logout" 
            size={24} 
            iconColor={colors.white} 
            style={styles.logoutIcon}
          />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 40,
    backgroundColor: colors.secondary,
    paddingTop: 100,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.3)',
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
    marginBottom: 4,
  },
  businessName: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 4,
  },
  role: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 8,
    textTransform: 'capitalize',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  ratingIcon: {
    fontSize: 16,
    marginRight: 4,
  },
  ratingText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '600',
  },
  memberSince: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
  },
  content: {
    padding: 20,
  },
  infoCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.dark,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  infoLabel: {
    fontSize: 14,
    color: colors.gray,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    color: colors.dark,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF9800',
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
    elevation: 2,
    shadowColor: '#FF9800',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  actionIcon: {
    marginRight: 8,
    backgroundColor: 'transparent',
    margin: 0,
  },
  actionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.white,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.danger,
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
    elevation: 2,
    shadowColor: colors.danger,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  logoutIcon: {
    marginRight: 8,
    backgroundColor: 'transparent',
    margin: 0,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.white,
  },
  errorText: {
    fontSize: 16,
    color: colors.danger,
    textAlign: 'center',
    marginTop: 40,
  },
});

export default ProfileScreen;
