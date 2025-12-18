import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { store } from './src/store/store';
import { setUser, clearUser } from './src/store/slices/userSlice';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import HeroScreen from './src/screens/HeroScreen';
import LoginScreen from './src/screens/LoginScreen';
import MainAppNavigator from './src/navigation/MainAppNavigator';
import { getCurrentUser } from './src/services/authService';
import { logoutUser } from './src/services/authService'; // Add this import

const Stack = createStackNavigator();

export default function App() {
  useEffect(() => {
    // Check if user is already logged in
    const loadCurrentUser = async () => {
      try {
        // Force logout on app start to ensure logged-out state
        await logoutUser();
        store.dispatch(clearUser());
        
        const user = await getCurrentUser();
        if (user) {
          // Only set user if there's actually a current user
          // Ensure consistent user data structure
          const userData = {
            ...user,
            name: user.fullName, // Add name alias for compatibility
          };
          store.dispatch(setUser(userData));
        }
      } catch (error) {
        console.log('Error loading current user:', error);
      }
    };

    loadCurrentUser();
  }, []);

  return (
    <Provider store={store}>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Hero" component={HeroScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="MainApp" component={MainAppNavigator} />
        </Stack.Navigator>
      </NavigationContainer>
    </Provider>
  );
}