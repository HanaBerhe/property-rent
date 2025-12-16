import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  ScrollView,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { setUser, clearUser } from '../store/slices/userSlice';
import colors from '../themes/colors';
import PropertyCard from '../components/ui/PropertyCard';
import { IconButton } from 'react-native-paper';

const { width, height } = Dimensions.get('window');

const HeroScreen = ({ navigation }) => {
  const [menuVisible, setMenuVisible] = useState(false);
  const [settingsMenuVisible, setSettingsMenuVisible] = useState(false);
  const dispatch = useDispatch();
  const { properties } = useSelector(state => state.properties);
  const { isAuthenticated } = useSelector(state => state.user);
  const { unreadCount } = useSelector(state => state.notifications);

  // Floating animations
  const floatingAnim1 = new Animated.Value(0);
  const floatingAnim2 = new Animated.Value(0);
  const floatingAnim3 = new Animated.Value(0);

  // Start floating animations
  React.useEffect(() => {
    const animate = (anim, delay) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue: 1,
            duration: 3000,
            delay,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: 3000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    animate(floatingAnim1, 0);
    animate(floatingAnim2, 1000);
    animate(floatingAnim3, 2000);
  }, []);

  const handleLoginPress = () => {
    if (navigation && navigation.navigate) {
      navigation.navigate('Login');
    }
  };

  const handleLogout = () => {
    // Clear user data
    dispatch(clearUser());
    // Stay on hero screen
    setMenuVisible(false);
    setSettingsMenuVisible(false);
  };

  const handleViewDetails = (property) => {
    if (navigation && navigation.navigate) {
      navigation.navigate('PropertiesTab', {
        screen: 'PropertyDetails',
        params: { property },
      });
    }
  };

  const handleRent = (property) => {
    // Handle rent action
    console.log('Renting property:', property.name);
  };

  const handleRentProperties = () => {
    // Navigate to properties list
    if (navigation && navigation.navigate) {
      navigation.navigate('PropertiesTab', {
        screen: 'Properties'
      });
    }
  };

  const handleProvideProperties = () => {
    // Navigate to add property screen
    if (navigation && navigation.navigate) {
      navigation.navigate('MainApp', {
        screen: 'AddPropertyTab'
      });
    }
  };

  const handleNavigateToProfile = () => {
    setMenuVisible(false);
    setSettingsMenuVisible(false);
    if (navigation && navigation.navigate) {
      navigation.navigate('MainApp', {
        screen: 'ProfileTab',
        params: { screen: 'Profile' }
      });
    }
  };

  const handleNavigateToContracts = () => {
    setMenuVisible(false);
    setSettingsMenuVisible(false);
    if (navigation && navigation.navigate) {
      navigation.navigate('ContractList');
    }
  };

  const handleNavigateToPayments = () => {
    setMenuVisible(false);
    setSettingsMenuVisible(false);
    if (navigation && navigation.navigate) {
      navigation.navigate('PaymentList');
    }
  };

  const handleEditProfile = () => {
    setMenuVisible(false);
    setSettingsMenuVisible(false);
    // For now, we'll navigate to the profile screen as edit profile
    if (navigation && navigation.navigate) {
      navigation.navigate('MainApp', {
        screen: 'ProfileTab',
        params: { screen: 'Profile' }
      });
    }
  };

  const handleChangePassword = () => {
    setMenuVisible(false);
    setSettingsMenuVisible(false);
    // For now, we'll navigate to the profile screen as change password isn't implemented yet
    if (navigation && navigation.navigate) {
      navigation.navigate('MainApp', {
        screen: 'ProfileTab',
        params: { screen: 'Profile' }
      });
    }
  };

  const handleNavigateToInsurance = () => {
    setMenuVisible(false);
    setSettingsMenuVisible(false);
    if (navigation && navigation.navigate) {
      navigation.navigate('InsuranceList');
    }
  };

  const handleNavigateToDisputes = () => {
    setMenuVisible(false);
    setSettingsMenuVisible(false);
    if (navigation && navigation.navigate) {
      navigation.navigate('DisputesList');
    }
  };

  const handleNavigateToMachinery = () => {
    setMenuVisible(false);
    setSettingsMenuVisible(false);
    if (navigation && navigation.navigate) {
      navigation.navigate('MachineryList');
    }
  };

  const handleNavigateToNotifications = () => {
    setMenuVisible(false);
    setSettingsMenuVisible(false);
    if (navigation && navigation.navigate) {
      navigation.navigate('NotificationsList');
    }
  };

  const toggleSettingsMenu = () => {
    setSettingsMenuVisible(!settingsMenuVisible);
  };

  const translateY1 = floatingAnim1.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -20],
  });

  const translateY2 = floatingAnim2.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -20],
  });

  const translateY3 = floatingAnim3.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -20],
  });

  return (
    <ScrollView style={styles.container}>
      <View style={styles.background} />
      <View style={styles.topRightContainer}>
        {isAuthenticated && (
          <TouchableOpacity 
            style={styles.notificationIcon}
            onPress={handleNavigateToNotifications}
          >
            <IconButton 
              icon="bell" 
              size={24} 
              iconColor={colors.white} 
            />
            {unreadCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
        <TouchableOpacity 
          style={styles.menuToggle}
          onPress={() => {
            setMenuVisible(!menuVisible);
            setSettingsMenuVisible(false);
          }}
        >
          <View style={styles.bar} />
          <View style={styles.bar} />
          <View style={styles.bar} />
        </TouchableOpacity>
      </View>
      {menuVisible && (
        <View style={styles.heroMenu}>
          {!isAuthenticated ? (
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => {
                setMenuVisible(false);
                handleLoginPress();
              }}
            >
              <Text style={styles.menuText}>Login / Register</Text>
            </TouchableOpacity>
          ) : (
            <>
              <TouchableOpacity 
                style={styles.menuItemWithIcon}
                onPress={toggleSettingsMenu}
              >
                <Text style={styles.menuText}>Settings</Text>
                <IconButton 
                  icon="chevron-right" 
                  size={20} 
                  iconColor={colors.text}
                />
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.menuItem}
                onPress={() => {
                  handleLogout();
                }}
              >
                <Text style={styles.menuText}>Logout</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      )}
      {settingsMenuVisible && (
        <View style={styles.settingsMenu}>
          <TouchableOpacity 
            style={styles.settingItem}
            onPress={handleNavigateToProfile}
          >
            <IconButton 
              icon="account" 
              size={20} 
              iconColor={colors.primary}
            />
            <Text style={styles.settingText}>My Profile</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.settingItem}
            onPress={handleEditProfile}
          >
            <IconButton 
              icon="account-edit" 
              size={20} 
              iconColor={colors.primary}
            />
            <Text style={styles.settingText}>Edit Profile</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.settingItem}
            onPress={() => {}}
          >
            <IconButton 
              icon="cog" 
              size={20} 
              iconColor={colors.primary}
            />
            <Text style={styles.settingText}>Profile Settings</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.settingItem}
            onPress={handleChangePassword}
          >
            <IconButton 
              icon="lock" 
              size={20} 
              iconColor={colors.primary}
            />
            <Text style={styles.settingText}>Change Password</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.settingItem}
            onPress={handleNavigateToContracts}
          >
            <IconButton 
              icon="file-document" 
              size={20} 
              iconColor={colors.primary}
            />
            <Text style={styles.settingText}>My Contracts</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.settingItem}
            onPress={handleNavigateToPayments}
          >
            <IconButton 
              icon="currency-usd" 
              size={20} 
              iconColor={colors.primary}
            />
            <Text style={styles.settingText}>My Payment Transactions</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.settingItem}
            onPress={handleNavigateToInsurance}
          >
            <IconButton 
              icon="shield-check" 
              size={20} 
              iconColor={colors.primary}
            />
            <Text style={styles.settingText}>Insurance</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.settingItem}
            onPress={handleNavigateToDisputes}
          >
            <IconButton 
              icon="alert-circle" 
              size={20} 
              iconColor={colors.primary}
            />
            <Text style={styles.settingText}>Disputes</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.settingItem}
            onPress={handleNavigateToMachinery}
          >
            <IconButton 
              icon="tools" 
              size={20} 
              iconColor={colors.primary}
            />
            <Text style={styles.settingText}>Machinery</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.settingItem}
            onPress={handleNavigateToNotifications}
          >
            <IconButton 
              icon="bell" 
              size={20} 
              iconColor={colors.primary}
            />
            <Text style={styles.settingText}>Notification Settings</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.settingItem}
            onPress={() => {}}
          >
            <IconButton 
              icon="help-circle" 
              size={20} 
              iconColor={colors.primary}
            />
            <Text style={styles.settingText}>Help & Support</Text>
          </TouchableOpacity>
        </View>
      )}
      <Animated.View 
        style={[
          styles.floating,
          styles.floating1,
          { transform: [{ translateY: translateY1 }] }
        ]}
      />
      <Animated.View 
        style={[
          styles.floating,
          styles.floating2,
          { transform: [{ translateY: translateY2 }] }
        ]}
      />
      <Animated.View 
        style={[
          styles.floating,
          styles.floating3,
          { transform: [{ translateY: translateY3 }] }
        ]}
      />
      <View style={styles.heroContent}>
        <Text style={styles.title}>Rent Anything, Anytime, Anywhere</Text>
        <Text style={styles.subtitle}>
          Your one-stop platform for renting construction equipment, vehicles, and more. 
          Connect with providers and renters seamlessly.
        </Text>
        {!isAuthenticated && (
          <TouchableOpacity 
            style={styles.loginButton}
            onPress={handleLoginPress}
          >
            <Text style={styles.loginButtonText}>Login / Register</Text>
          </TouchableOpacity>
        )}
        {isAuthenticated && (
          <View style={styles.actionButtonsContainer}>
            <TouchableOpacity 
              style={[styles.actionButton, styles.rentButton]}
              onPress={handleRentProperties}
            >
              <Text style={styles.actionButtonText}>Rent Properties</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.actionButton, styles.provideButton]}
              onPress={handleProvideProperties}
            >
              <Text style={styles.actionButtonText}>Provide Properties</Text>
            </TouchableOpacity>
          </View>
        )}
        <View style={styles.propertyImages}>
          <View style={[styles.propertyImg, { backgroundColor: 'rgba(255, 255, 255, 0.2)' }]}>
            <Text style={styles.propertyIcon}>🚚</Text>
          </View>
          <View style={[styles.propertyImg, { backgroundColor: 'rgba(255, 255, 255, 0.2)' }]}>
            <Text style={styles.propertyIcon}>🚜</Text>
          </View>
          <View style={[styles.propertyImg, { backgroundColor: 'rgba(255, 255, 255, 0.2)' }]}>
            <Text style={styles.propertyIcon}>🚗</Text>
          </View>
        </View>
        <View style={styles.handshakeContainer}>
          <Text style={styles.handshake}>🤝</Text>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Available Properties</Text>
          <Text style={styles.sectionSubtitle}>Properties uploaded by property owners</Text>
          <View style={styles.propertiesGrid}>
            {properties.map(property => (
              <PropertyCard
                key={property.id}
                property={property}
                onViewDetails={() => handleViewDetails(property)}
                onRent={() => handleRent(property)}
              />
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.primary,
    opacity: 0.9,
  },
  topRightContainer: {
    position: 'absolute',
    top: 50,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 100,
  },
  notificationIcon: {
    position: 'relative',
    marginRight: 15,
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: colors.danger,
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  menuToggle: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bar: {
    width: 25,
    height: 3,
    backgroundColor: colors.white,
    marginVertical: 3,
    borderRadius: 2,
  },
  heroMenu: {
    position: 'absolute',
    top: 110,
    right: 20,
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: 10,
    zIndex: 100,
    elevation: 5,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    minWidth: 200,
  },
  settingsMenu: {
    position: 'absolute',
    top: 110,
    right: 20,
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: 10,
    zIndex: 101,
    elevation: 6,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    minWidth: 250,
  },
  menuItem: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  menuItemWithIcon: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  menuText: {
    fontSize: 16,
    color: colors.text,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  settingText: {
    fontSize: 16,
    color: colors.text,
    marginLeft: 10,
  },
  floating: {
    position: 'absolute',
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  floating1: {
    width: 80,
    height: 80,
    top: '20%',
    left: '10%',
  },
  floating2: {
    width: 120,
    height: 120,
    top: '60%',
    right: '15%',
  },
  floating3: {
    width: 60,
    height: 60,
    bottom: '20%',
    left: '20%',
  },
  heroContent: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingTop: 100,
    paddingBottom: 50,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.white,
    textAlign: 'center',
    marginBottom: 20,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 16,
    color: colors.white,
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
  },
  loginButton: {
    backgroundColor: colors.white,
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 30,
    marginBottom: 30,
    elevation: 5,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
  },
  loginButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 30,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: 'center',
    marginHorizontal: 10,
    elevation: 5,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
  },
  rentButton: {
    backgroundColor: colors.white,
  },
  provideButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderWidth: 2,
    borderColor: colors.white,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  rentButtonText: {
    color: colors.primary,
  },
  provideButtonText: {
    color: colors.white,
  },
  propertyImages: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginVertical: 30,
    flexWrap: 'wrap',
  },
  propertyImg: {
    width: 100,
    height: 100,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 5,
  },
  propertyIcon: {
    fontSize: 30,
  },
  handshakeContainer: {
    marginVertical: 30,
  },
  handshake: {
    fontSize: 50,
    color: colors.secondary,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  section: {
    width: '100%',
    marginTop: 30,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.white,
    textAlign: 'center',
    marginBottom: 10,
  },
  sectionSubtitle: {
    fontSize: 16,
    color: colors.white,
    textAlign: 'center',
    marginBottom: 20,
    opacity: 0.9,
  },
  propertiesGrid: {
    width: '100%',
  },
});

export default HeroScreen;