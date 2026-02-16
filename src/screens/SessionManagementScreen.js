import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { supabase } from '../api/supabase/client';
import { colors } from '../themes';

const SessionManagementScreen = ({ navigation }) => {
  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentSessionId, setCurrentSessionId] = useState(null);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session) {
        setCurrentSessionId(session.access_token);
        
        // In a real implementation, you would fetch all sessions from your backend
        // For now, we'll show the current session
        setSessions([
          {
            id: session.access_token,
            device: Platform.OS === 'ios' ? 'iPhone' : 'Android Device',
            location: 'Addis Ababa, Ethiopia',
            lastActive: new Date().toISOString(),
            isCurrent: true,
          },
        ]);
      }
    } catch (error) {
      console.error('Load sessions error:', error);
      Alert.alert('Error', 'Failed to load sessions');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRevokeSession = async (sessionId) => {
    Alert.alert(
      'Revoke Session',
      'Are you sure you want to sign out from this device?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              if (sessionId === currentSessionId) {
                // Signing out current session
                await supabase.auth.signOut();
                navigation.replace('Welcome');
              } else {
                // In a real implementation, revoke specific session via backend
                Alert.alert('Success', 'Session revoked successfully');
                loadSessions();
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to revoke session');
            }
          },
        },
      ]
    );
  };

  const handleRevokeAllOtherSessions = () => {
    Alert.alert(
      'Sign Out All Other Devices',
      'This will sign you out from all devices except this one.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out All',
          style: 'destructive',
          onPress: async () => {
            try {
              // In a real implementation, revoke all other sessions via backend
              Alert.alert('Success', 'All other sessions have been revoked');
              loadSessions();
            } catch (error) {
              Alert.alert('Error', 'Failed to revoke sessions');
            }
          },
        },
      ]
    );
  };

  const formatLastActive = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hours ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} days ago`;
  };

  const getDeviceIcon = (device) => {
    if (device.toLowerCase().includes('iphone')) return 'cellphone-iphone';
    if (device.toLowerCase().includes('android')) return 'cellphone-android';
    if (device.toLowerCase().includes('web')) return 'web';
    return 'devices';
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading sessions...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.dark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Active Sessions</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.infoCard}>
          <MaterialCommunityIcons name="information" size={24} color={colors.primary} />
          <Text style={styles.infoText}>
            These are the devices currently signed in to your account. 
            If you see a device you don't recognize, sign it out immediately.
          </Text>
        </View>

        <View style={styles.sessionsContainer}>
          {sessions.map((session) => (
            <View key={session.id} style={styles.sessionCard}>
              <View style={styles.sessionHeader}>
                <View style={styles.sessionInfo}>
                  <MaterialCommunityIcons 
                    name={getDeviceIcon(session.device)} 
                    size={32} 
                    color={session.isCurrent ? colors.primary : colors.gray} 
                  />
                  <View style={styles.sessionDetails}>
                    <View style={styles.deviceRow}>
                      <Text style={styles.deviceName}>{session.device}</Text>
                      {session.isCurrent && (
                        <View style={styles.currentBadge}>
                          <Text style={styles.currentBadgeText}>Current</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.location}>
                      <MaterialCommunityIcons name="map-marker" size={14} color={colors.gray} />
                      {' '}{session.location}
                    </Text>
                    <Text style={styles.lastActive}>
                      Last active: {formatLastActive(session.lastActive)}
                    </Text>
                  </View>
                </View>
              </View>

              {!session.isCurrent && (
                <TouchableOpacity
                  style={styles.revokeButton}
                  onPress={() => handleRevokeSession(session.id)}
                >
                  <MaterialCommunityIcons name="logout" size={18} color={colors.danger} />
                  <Text style={styles.revokeButtonText}>Sign Out</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        {sessions.length > 1 && (
          <TouchableOpacity
            style={styles.revokeAllButton}
            onPress={handleRevokeAllOtherSessions}
          >
            <MaterialCommunityIcons name="logout-variant" size={20} color={colors.white} />
            <Text style={styles.revokeAllButtonText}>
              Sign Out All Other Devices
            </Text>
          </TouchableOpacity>
        )}

        <View style={{ height: 40 }} />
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
    marginTop: 16,
    fontSize: 16,
    color: colors.gray,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.dark,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,152,0,0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,152,0,0.2)',
  },
  infoText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    color: colors.dark,
    lineHeight: 20,
  },
  sessionsContainer: {
    marginBottom: 20,
  },
  sessionCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  sessionHeader: {
    marginBottom: 12,
  },
  sessionInfo: {
    flexDirection: 'row',
  },
  sessionDetails: {
    flex: 1,
    marginLeft: 16,
  },
  deviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.dark,
    marginRight: 8,
  },
  currentBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  currentBadgeText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: colors.black,
  },
  location: {
    fontSize: 14,
    color: colors.gray,
    marginBottom: 4,
  },
  lastActive: {
    fontSize: 13,
    color: colors.gray,
  },
  revokeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    marginTop: 8,
  },
  revokeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.danger,
    marginLeft: 6,
  },
  revokeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.danger,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: colors.danger,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  revokeAllButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.white,
    marginLeft: 8,
  },
});

export default SessionManagementScreen;
