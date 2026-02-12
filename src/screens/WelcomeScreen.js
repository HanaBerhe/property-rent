import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, typography, spacing } from '../themes';

const { width, height } = Dimensions.get('window');

const WelcomeScreen = ({ navigation }) => {
  const handleLogin = () => {
    navigation.navigate('Login');
  };

  const handleSignUp = () => {
    navigation.navigate('Login'); // Update when you have separate SignUp screen
  };

  const handleGuest = () => {
    navigation.navigate('MainApp');
  };

  return (
    <ImageBackground
      source={{ uri: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=1200' }}
      style={styles.background}
      resizeMode="cover"
    >
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <LinearGradient
        colors={colors.overlayGradient}
        style={styles.gradient}
      >
        <SafeAreaView style={styles.container}>
          {/* Top Section - Logo */}
          <View style={styles.topSection}>
            <View style={styles.logoContainer}>
              <Text style={styles.logoIcon}>🚜</Text>
              <Text style={styles.logoText}>Ethioz Rent</Text>
            </View>
          </View>

          {/* Middle Section - Headline */}
          <View style={styles.middleSection}>
            <Text style={styles.headline}>Build Bigger.</Text>
            <Text style={styles.subtext}>
              Premium machinery rental at the tap of a button.
            </Text>
          </View>

          {/* Bottom Section - Actions */}
          <View style={styles.bottomSection}>
            {/* Login Button */}
            <TouchableOpacity
              style={styles.loginButton}
              onPress={handleLogin}
              activeOpacity={0.8}
            >
              <Text style={styles.loginButtonText}>Login</Text>
            </TouchableOpacity>

            {/* Sign Up Button */}
            <TouchableOpacity
              style={styles.signUpButton}
              onPress={handleSignUp}
              activeOpacity={0.8}
            >
              <Text style={styles.signUpButtonText}>Sign Up</Text>
            </TouchableOpacity>

            {/* Guest Link */}
            <TouchableOpacity onPress={handleGuest} activeOpacity={0.7}>
              <Text style={styles.guestLink}>Continue as Guest</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },

  // Top Section
  topSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: spacing.xxl,
  },
  logoContainer: {
    alignItems: 'center',
  },
  logoIcon: {
    fontSize: 64,
    marginBottom: spacing.sm,
  },
  logoText: {
    fontSize: typography.fontSize.xxl,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
    letterSpacing: 2,
  },

  // Middle Section
  middleSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  headline: {
    fontSize: 48,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  subtext: {
    fontSize: typography.fontSize.lg,
    color: colors.white,
    textAlign: 'center',
    opacity: 0.9,
    lineHeight: 28,
  },

  // Bottom Section
  bottomSection: {
    paddingBottom: spacing.xxl,
    width: '100%',
  },
  loginButton: {
    backgroundColor: colors.primary,
    height: 54,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  loginButtonText: {
    color: colors.white,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
  },
  signUpButton: {
    backgroundColor: 'transparent',
    height: 54,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  signUpButtonText: {
    color: colors.white,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
  },
  guestLink: {
    color: colors.white,
    fontSize: typography.fontSize.sm,
    textAlign: 'center',
    opacity: 0.8,
  },
});

export default WelcomeScreen;
