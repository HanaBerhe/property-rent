import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { IconButton } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import CustomButton from '../../components/ui/CustomButton';

const ListingSuccessScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { equipmentId, equipmentTitle } = route.params || {};

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#4CAF50', '#66BB6A']}
        style={styles.gradient}
      >
        <View style={styles.content}>
          <View style={styles.iconContainer}>
            <IconButton icon="check-circle" size={80} iconColor="white" />
          </View>

          <Text style={styles.title}>Listing Created!</Text>
          <Text style={styles.subtitle}>
            Your equipment has been submitted successfully
          </Text>

          <View style={styles.infoCard}>
            <IconButton icon="information" size={24} iconColor="#FF9800" />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoTitle}>Pending Verification</Text>
              <Text style={styles.infoText}>
                Your listing is now pending admin approval. You'll receive a notification once it's verified and published.
              </Text>
            </View>
          </View>

          {equipmentTitle && (
            <View style={styles.detailsCard}>
              <Text style={styles.detailsLabel}>Equipment Title:</Text>
              <Text style={styles.detailsValue}>{equipmentTitle}</Text>
            </View>
          )}

          <View style={styles.buttonContainer}>
            <CustomButton
              title="View My Listings"
              onPress={() => navigation.navigate('PropertiesTab')}
              style={styles.primaryButton}
            />
            
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => navigation.navigate('AddProperty')}
            >
              <IconButton icon="plus" size={20} iconColor="#4CAF50" />
              <Text style={styles.secondaryButtonText}>Add Another Listing</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.tertiaryButton}
              onPress={() => navigation.navigate('DashboardTab')}
            >
              <Text style={styles.tertiaryButtonText}>Go to Dashboard</Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 20,
    width: '100%',
    maxWidth: 500,
  },
  iconContainer: {
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 30,
    textAlign: 'center',
  },
  infoCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
    width: '100%',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  infoTextContainer: {
    flex: 1,
    marginLeft: 10,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 5,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  detailsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 30,
    width: '100%',
  },
  detailsLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  detailsValue: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  buttonContainer: {
    width: '100%',
    gap: 12,
  },
  primaryButton: {
    backgroundColor: 'white',
    marginBottom: 0,
  },
  secondaryButton: {
    backgroundColor: 'white',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4CAF50',
    marginLeft: 5,
  },
  tertiaryButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  tertiaryButtonText: {
    fontSize: 14,
    color: 'white',
    textDecorationLine: 'underline',
  },
});

export default ListingSuccessScreen;
