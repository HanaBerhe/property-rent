import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { IconButton } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import colors from '../../themes/colors';

const HomeButton = () => {
  const navigation = useNavigation();

  const handleGoHome = () => {
    // Navigate to the main home screen
    navigation.navigate('HomeTab', { screen: 'Home' });
  };

  return (
    <TouchableOpacity style={styles.container} onPress={handleGoHome}>
      <IconButton 
        icon="arrow-left-circle" 
        size={24} 
        iconColor={colors.primary}
        style={styles.button}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 40,
    left: 20,
    zIndex: 100,
  },
  button: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 20,
    elevation: 5,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
});

export default HomeButton;