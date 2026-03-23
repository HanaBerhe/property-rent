import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Animated,
  ImageBackground,
  SafeAreaView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import { clearUser } from '../store/slices/userSlice';
import colors from '../themes/colors';

const HeroScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <ImageBackground
        source={require('../assets/bull.jpg')}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        <LinearGradient
          colors={['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.7)', '#000000']}
          locations={[0, 0.5, 1]}
          style={styles.gradient}
        >
          <SafeAreaView style={styles.safeArea}>
            <View style={styles.contentContainer}>

              {/* Logo / Brand */}
              <View style={styles.header}>
                <View style={styles.logoCircle}>
                  <MaterialCommunityIcons name="excavator" size={24} color={colors.primary} />
                </View>
                <Text style={styles.brandName}>Ethioz Rent</Text>
              </View>

              {/* Middle Spacer */}
              <View style={{ flex: 1 }} />

              {/* Main Content Area */}
              <Animated.View
                style={[
                  styles.mainContent,
                  {
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }]
                  }
                ]}
              >
                <Text style={styles.headline}>
                  Build{'\n'}
                  <Text style={styles.highlight}>Bigger.</Text>
                </Text>
                <Text style={styles.subtext}>
                  Rent top-tier machinery for your projects. Reliable, fast, and secure.
                </Text>

                <View style={styles.buttonsExample}>
                  <TouchableOpacity
                    style={styles.primaryButton}
                    activeOpacity={0.8}
                    onPress={() => navigation.navigate('MainApp')}
                  >
                    <Text style={styles.primaryButtonText}>Explore Machinery</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.secondaryButton}
                    activeOpacity={0.8}
                    onPress={() => navigation.navigate('Login')}
                  >
                    <Text style={styles.secondaryButtonText}>Log In / Sign Up</Text>
                  </TouchableOpacity>
                </View>

                {/* Footer removed to avoid redundancy */}

              </Animated.View>
            </View>
          </SafeAreaView>
        </LinearGradient>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  gradient: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    width: '100%',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 20 : 30,
    width: '100%',
  },
  header: {
    marginTop: Platform.OS === 'ios' ? 10 : 40,
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  logoCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  logoIcon: {
    fontSize: 20,
  },
  brandName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 1,
  },
  mainContent: {
    width: '100%',
    paddingBottom: 20,
  },
  headline: {
    fontSize: 48,
    fontWeight: '800',
    color: '#fff',
    lineHeight: 52,
    marginBottom: 16,
    width: '100%',
  },
  highlight: {
    color: colors.primary,
  },
  subtext: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 24,
    marginBottom: 32,
    maxWidth: '90%',
  },
  buttonsExample: {
    gap: 16,
    width: '100%',
    marginBottom: 20,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  primaryButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  secondaryButton: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  secondaryButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  footerLinks: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
  },
  footerText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
  },
  signInLink: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default HeroScreen;
