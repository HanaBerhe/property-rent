import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { updateProfile } from '../api/supabase/auth.service';
import { setUser } from '../store/slices/userSlice';
import { colors } from '../themes';

const AccountSettingsScreen = ({ navigation }) => {
  const { userInfo } = useSelector((state) => state.user);
  const dispatch = useDispatch();

  // Settings state
  const [emailNotifications, setEmailNotifications] = useState(
    userInfo?.email_notifications ?? true
  );
  const [pushNotifications, setPushNotifications] = useState(
    userInfo?.push_notifications ?? true
  );
  const [smsNotifications, setSmsNotifications] = useState(
    userInfo?.sms_notifications ?? false
  );
  const [marketingEmails, setMarketingEmails] = useState(
    userInfo?.marketing_emails ?? false
  );
  const [language, setLanguage] = useState(userInfo?.language || 'en');
  const [isLoading, setIsLoading] = useState(false);

  const handleUpdateSetting = async (key, value) => {
    setIsLoading(true);
    try {
      const result = await updateProfile(userInfo.id, { [key]: value });
      
      if (result.success) {
        dispatch(setUser({ ...userInfo, [key]: value }));
      } else {
        Alert.alert('Error', 'Failed to update setting');
        // Revert the change
        switch (key) {
          case 'email_notifications':
            setEmailNotifications(!value);
            break;
          case 'push_notifications':
            setPushNotifications(!value);
            break;
          case 'sms_notifications':
            setSmsNotifications(!value);
            break;
          case 'marketing_emails':
            setMarketingEmails(!value);
            break;
        }
      }
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePassword = () => {
    navigation.navigate('ChangePassword');
  };

  const handleManageSessions = () => {
    navigation.navigate('SessionManagement');
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            // TODO: Implement account deletion
            Alert.alert('Coming Soon', 'Account deletion will be available soon');
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.dark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Account Settings</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Notifications Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <MaterialCommunityIcons name="email" size={24} color={colors.primary} />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Email Notifications</Text>
              <Text style={styles.settingDescription}>
                Receive booking updates via email
              </Text>
            </View>
          </View>
          <Switch
            value={emailNotifications}
            onValueChange={(value) => {
              setEmailNotifications(value);
              handleUpdateSetting('email_notifications', value);
            }}
            trackColor={{ false: '#ccc', true: colors.primary }}
            disabled={isLoading}
          />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <MaterialCommunityIcons name="bell" size={24} color={colors.primary} />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Push Notifications</Text>
              <Text style={styles.settingDescription}>
                Receive push notifications on your device
              </Text>
            </View>
          </View>
          <Switch
            value={pushNotifications}
            onValueChange={(value) => {
              setPushNotifications(value);
              handleUpdateSetting('push_notifications', value);
            }}
            trackColor={{ false: '#ccc', true: colors.primary }}
            disabled={isLoading}
          />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <MaterialCommunityIcons name="message" size={24} color={colors.primary} />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>SMS Notifications</Text>
              <Text style={styles.settingDescription}>
                Receive important updates via SMS
              </Text>
            </View>
          </View>
          <Switch
            value={smsNotifications}
            onValueChange={(value) => {
              setSmsNotifications(value);
              handleUpdateSetting('sms_notifications', value);
            }}
            trackColor={{ false: '#ccc', true: colors.primary }}
            disabled={isLoading}
          />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <MaterialCommunityIcons name="email-newsletter" size={24} color={colors.primary} />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Marketing Emails</Text>
              <Text style={styles.settingDescription}>
                Receive promotional offers and updates
              </Text>
            </View>
          </View>
          <Switch
            value={marketingEmails}
            onValueChange={(value) => {
              setMarketingEmails(value);
              handleUpdateSetting('marketing_emails', value);
            }}
            trackColor={{ false: '#ccc', true: colors.primary }}
            disabled={isLoading}
          />
        </View>
      </View>

      {/* Language Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Language & Region</Text>
        
        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <MaterialCommunityIcons name="translate" size={24} color={colors.primary} />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Language</Text>
              <Text style={styles.settingDescription}>
                {language === 'en' ? 'English' : 'Amharic'}
              </Text>
            </View>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={24} color={colors.gray} />
        </TouchableOpacity>
      </View>

      {/* Security Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Security</Text>
        
        <TouchableOpacity style={styles.settingRow} onPress={handleChangePassword}>
          <View style={styles.settingInfo}>
            <MaterialCommunityIcons name="lock" size={24} color={colors.primary} />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Change Password</Text>
              <Text style={styles.settingDescription}>
                Update your account password
              </Text>
            </View>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={24} color={colors.gray} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow} onPress={handleManageSessions}>
          <View style={styles.settingInfo}>
            <MaterialCommunityIcons name="devices" size={24} color={colors.primary} />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Active Sessions</Text>
              <Text style={styles.settingDescription}>
                Manage your active login sessions
              </Text>
            </View>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={24} color={colors.gray} />
        </TouchableOpacity>
      </View>

      {/* Danger Zone */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.danger }]}>Danger Zone</Text>
        
        <TouchableOpacity 
          style={[styles.settingRow, styles.dangerRow]} 
          onPress={handleDeleteAccount}
        >
          <View style={styles.settingInfo}>
            <MaterialCommunityIcons name="delete" size={24} color={colors.danger} />
            <View style={styles.settingText}>
              <Text style={[styles.settingLabel, { color: colors.danger }]}>
                Delete Account
              </Text>
              <Text style={styles.settingDescription}>
                Permanently delete your account and data
              </Text>
            </View>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={24} color={colors.danger} />
        </TouchableOpacity>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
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
  section: {
    backgroundColor: colors.white,
    marginTop: 20,
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.gray,
    textTransform: 'uppercase',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingText: {
    marginLeft: 16,
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.dark,
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 13,
    color: colors.gray,
  },
  dangerRow: {
    backgroundColor: 'rgba(255,0,0,0.02)',
  },
});

export default AccountSettingsScreen;
