import React, { useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { View, Text, StyleSheet, Dimensions, Platform } from 'react-native';
import Toast from 'react-native-toast-message';
import { store } from './src/store/store';
import { setUser } from './src/store/slices/userSlice';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import HeroScreen from './src/screens/HeroScreen';
import LoginScreen from './src/screens/LoginScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import RegisterScreenNew from './src/screens/RegisterScreenNew';
import OTPVerificationScreen from './src/screens/OTPVerificationScreen';
import CompleteRegistrationScreen from './src/screens/CompleteRegistrationScreen';
import PhoneLoginScreen from './src/screens/PhoneLoginScreen';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';
import ResetPasswordScreen from './src/screens/ResetPasswordScreen';
import EmailVerificationScreen from './src/screens/EmailVerificationScreen';
import EditProfileScreen from './src/screens/EditProfileScreen';
import AccountSettingsScreen from './src/screens/AccountSettingsScreen';
import SessionManagementScreen from './src/screens/SessionManagementScreen';
import ChangePasswordScreen from './src/screens/ChangePasswordScreen';
import DocumentUploadScreen from './src/screens/DocumentUploadScreen';
import MainAppNavigator from './src/navigation/MainAppNavigator';
import { getCurrentAuthUser } from './src/api/supabase/auth.service';
import { subscribeToNetworkChanges } from './src/services/offline.service';
import { startActivityTracking, stopActivityTracking } from './src/services/activityTracking.service';

const Stack = createStackNavigator();

// Get screen dimensions
const { width } = Dimensions.get('window');
const isWeb = Platform.OS === 'web';
const maxWidth = 480; // Mobile width constraint for web

export default function App() {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const loadCurrentUser = async () => {
      try {
        const result = await getCurrentAuthUser();
        if (result && result.success && result.profile) {
          // Ensure consistent user data structure
          const userData = {
            id: result.profile.id,
            ...result.profile,
            name: result.profile.full_name,
            fullName: result.profile.full_name,
          };
          store.dispatch(setUser(userData));
          
          // Start activity tracking for logged-in user
          startActivityTracking(userData.id);
        }
      } catch (error) {
        console.log('Error loading current user:', error);
      }
    };

    loadCurrentUser();

    // Subscribe to network changes
    const unsubscribe = subscribeToNetworkChanges((online) => {
      setIsOnline(online);
      if (!online) {
        Toast.show({
          type: 'error',
          text1: 'No Internet Connection',
          text2: 'Some features may be limited',
          position: 'top',
        });
      } else {
        Toast.show({
          type: 'success',
          text1: 'Back Online',
          text2: 'Connection restored',
          position: 'top',
          visibilityTime: 2000,
        });
      }
    });

    return () => {
      if (unsubscribe) unsubscribe();
      // Stop activity tracking on unmount
      const state = store.getState();
      if (state.user?.userInfo?.id) {
        stopActivityTracking(state.user.userInfo.id);
      }
    };
  }, []);

  return (
    <Provider store={store}>
      <View style={styles.webContainer}>
        <View style={[styles.appContainer, isWeb && styles.webConstraint]}>
          <NavigationContainer>
            {!isOnline && (
              <View style={styles.offlineBanner}>
                <Text style={styles.offlineText}>⚠️ Offline Mode</Text>
              </View>
            )}
            <Stack.Navigator screenOptions={{ headerShown: false }}>
              <Stack.Screen name="Hero" component={HeroScreen} />
              <Stack.Screen name="Welcome" component={WelcomeScreen} />
              <Stack.Screen name="Login" component={LoginScreen} />
              <Stack.Screen name="Register" component={RegisterScreenNew} />
              {/* <Stack.Screen name="RegisterOld" component={RegisterScreen} /> */}
              <Stack.Screen name="OTPVerification" component={OTPVerificationScreen} />
              <Stack.Screen name="CompleteRegistration" component={CompleteRegistrationScreen} />
              <Stack.Screen name="PhoneLogin" component={PhoneLoginScreen} />
              <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
              <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
              <Stack.Screen name="EmailVerification" component={EmailVerificationScreen} />
              <Stack.Screen name="EditProfile" component={EditProfileScreen} />
              <Stack.Screen name="AccountSettings" component={AccountSettingsScreen} />
              <Stack.Screen name="SessionManagement" component={SessionManagementScreen} />
              <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
              <Stack.Screen name="DocumentUpload" component={DocumentUploadScreen} />
              <Stack.Screen name="MainApp" component={MainAppNavigator} />
            </Stack.Navigator>
          </NavigationContainer>
          <Toast />
        </View>
      </View>
    </Provider>
  );
}

const styles = StyleSheet.create({
  webContainer: {
    flex: 1,
    backgroundColor: '#f0f0f0', // Gray background for web
    alignItems: 'center',
    justifyContent: 'center',
  },
  appContainer: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  webConstraint: {
    maxWidth: maxWidth,
    width: '100%',
    height: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
  },
  offlineBanner: {
    backgroundColor: '#f39c12',
    padding: 8,
    alignItems: 'center',
    zIndex: 1000,
  },
  offlineText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
});
