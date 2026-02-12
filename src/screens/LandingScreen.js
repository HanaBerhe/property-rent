import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Platform,
  Animated,
  ImageBackground,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const LandingScreen = ({ navigation }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0A0A" translucent={false} />
      
      <ImageBackground
        source={{ uri: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80' }}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        <LinearGradient
          colors={['rgba(10, 10, 10, 0.85)', 'rgba(26, 26, 26, 0.75)', 'rgba(15, 15, 15, 0.9)']}
          style={styles.gradient}
        >
        {/* Top Section - Logo */}
        <View style={styles.topSection}>
          <View style={styles.logoMark}>
            <Text style={styles.logoIcon}>🚜</Text>
          </View>
        </View>

        {/* Middle Section - Headline */}
        <Animated.View 
          style={[
            styles.middleSection,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Text style={styles.headline}>
            Build{'\n'}
            <Text style={styles.headlineAccent}>Bigger</Text>
            {'\n'}Projects
          </Text>
          <Text style={styles.subtext}>
            Heavy machinery rental at your fingertips
          </Text>
        </Animated.View>

        {/* Bottom Section - CTA */}
        <View style={styles.bottomSection}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => navigation.navigate('Login')}
            activeOpacity={0.85}
          >
            <Text style={styles.primaryButtonText}>Get Started</Text>
          </TouchableOpacity>

          <View style={styles.secondaryActions}>
            <TouchableOpacity
              onPress={() => navigation.navigate('Login')}
              activeOpacity={0.7}
            >
              <Text style={styles.secondaryLink}>Sign In</Text>
            </TouchableOpacity>
            <Text style={styles.divider}>•</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('MainApp')}
              activeOpacity={0.7}
            >
              <Text style={styles.secondaryLink}>Browse</Text>
            </TouchableOpacity>
          </View>
        </View>
        </LinearGradient>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  backgroundImage: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },

  // Top Section (20%)
  topSection: {
    flex: 0.2,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: Platform.OS === 'android' ? 20 : 40,
  },
  logoMark: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 152, 0, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 152, 0, 0.2)',
  },
  logoIcon: {
    fontSize: 32,
  },

  // Middle Section (50%)
  middleSection: {
    flex: 0.5,
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  headline: {
    fontSize: 56,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 64,
    letterSpacing: -1,
    marginBottom: 16,
  },
  headlineAccent: {
    color: '#FF9800',
  },
  subtext: {
    fontSize: 17,
    fontWeight: '400',
    color: 'rgba(255, 255, 255, 0.6)',
    lineHeight: 24,
    letterSpacing: 0.2,
  },

  // Bottom Section (30%)
  bottomSection: {
    flex: 0.3,
    justifyContent: 'flex-end',
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'android' ? 32 : 48,
  },
  primaryButton: {
    backgroundColor: '#FF9800',
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#FF9800',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  primaryButtonText: {
    color: '#0A0A0A',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  secondaryActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  secondaryLink: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 15,
    fontWeight: '500',
  },
  divider: {
    color: 'rgba(255, 255, 255, 0.3)',
    fontSize: 15,
  },
});

export default LandingScreen;
