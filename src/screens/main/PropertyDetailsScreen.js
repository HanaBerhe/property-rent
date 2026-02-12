import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Platform,
  Linking,
  Alert,
  StatusBar,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { IconButton, Chip, Surface } from 'react-native-paper';
import { callVendor, whatsappVendor } from '../../utils/communication';
import colors from '../../themes/colors';
import CustomButton from '../../components/ui/CustomButton';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

const PropertyDetailsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { equipment } = route.params || {};

  if (!equipment) {
    return (
      <View style={styles.centerContainer}>
        <Text>Equipment not found</Text>
      </View>
    );
  }

  // Handle Image Source
  const getImageSource = () => {
    if (equipment.image && (equipment.image.startsWith('http') || equipment.image.startsWith('file'))) {
      return { uri: equipment.image };
    }
    return null;
  };
  const imageSource = getImageSource();

  const handleCallVendor = () => {
    if (equipment.vendor?.phone) {
      callVendor(equipment.vendor.phone, equipment.vendor.business_name || equipment.vendor.full_name);
    } else {
      Alert.alert('Error', 'Vendor phone number not available');
    }
  };

  const handleWhatsAppVendor = () => {
    if (equipment.vendor?.phone) {
      whatsappVendor(equipment.vendor.phone, equipment.title);
    } else {
      Alert.alert('Error', 'Vendor phone number not available');
    }
  };

  const handleRentNow = () => {
    navigation.navigate('CreateBooking', { equipment });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <ScrollView style={styles.scrollView} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Hero Image Section */}
        <View style={styles.imageContainer}>
          {imageSource ? (
            <Image source={imageSource} style={styles.image} resizeMode="cover" />
          ) : (
            <View style={[styles.placeholderImage, { backgroundColor: colors.primaryLight }]}>
              <IconButton icon="excavator" size={80} iconColor={colors.primary} />
            </View>
          )}

          <LinearGradient
            colors={['rgba(0,0,0,0.6)', 'transparent', 'rgba(0,0,0,0.2)']}
            style={styles.imageOverlay}
          />

          {/* Header Buttons */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <IconButton icon="arrow-left" size={24} iconColor={colors.white} />
          </TouchableOpacity>

          <View style={styles.imageBadges}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{equipment.category?.replace('_', ' ').toUpperCase()}</Text>
            </View>
          </View>
        </View>

        {/* Content Container (Bottom Sheet Style) */}
        <Surface style={styles.contentContainer} elevation={0}>
          {/* Title & Price */}
          <View style={styles.headerSection}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{equipment.title || equipment.name}</Text>
              <View style={styles.locationRow}>
                <IconButton icon="map-marker" size={16} iconColor={colors.gray} style={{ margin: 0, marginLeft: -4 }} />
                <Text style={styles.locationText}>{equipment.location || `${equipment.city}, ${equipment.region}`}</Text>
              </View>
            </View>
            <View style={styles.ratingBox}>
              <IconButton icon="star" size={16} iconColor={colors.white} style={{ margin: 0 }} />
              <Text style={styles.ratingValue}>{equipment.rating || 'New'}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Vendor Info */}
          <View style={styles.vendorSection}>
            <View style={styles.vendorAvatar}>
              <Text style={styles.vendorInitial}>
                {(equipment.vendor?.business_name || equipment.vendor?.full_name || 'V').charAt(0)}
              </Text>
            </View>
            <View style={styles.vendorInfo}>
              <Text style={styles.vendorLabel}>Owner</Text>
              <Text style={styles.vendorName}>
                {equipment.vendor?.business_name || equipment.vendor?.full_name || equipment.owner || 'Vendor'}
              </Text>
            </View>
            <View style={styles.contactIcons}>
              <TouchableOpacity onPress={handleCallVendor} style={[styles.iconBtn, { backgroundColor: '#E3F2FD' }]}>
                <IconButton icon="phone" size={20} iconColor={colors.info} />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleWhatsAppVendor} style={[styles.iconBtn, { backgroundColor: '#E8F5E9' }]}>
                <IconButton icon="whatsapp" size={20} iconColor={colors.success} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.descriptionText}>
              {equipment.description || `High-quality ${equipment.title} available for rent in ${equipment.city}. suitable for heavy duty work.`}
            </Text>
          </View>

          {/* Features / Amenities */}
          {equipment.features && equipment.features.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Features</Text>
              <View style={styles.featuresContainer}>
                {equipment.features.map((feature, index) => (
                  <Chip
                    key={index}
                    icon="check"
                    style={styles.featureChip}
                    textStyle={{ fontSize: 12, color: colors.text }}
                  >
                    {feature}
                  </Chip>
                ))}
                {equipment.with_driver && (
                  <Chip icon="account-tie" style={[styles.featureChip, { backgroundColor: '#E8F5E9' }]}>
                    With Driver
                  </Chip>
                )}
              </View>
            </View>
          )}

          {/* Specifications */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Specifications</Text>
            <View style={styles.specsContainer}>
              <View style={styles.specItem}>
                <Text style={styles.specLabel}>Brand</Text>
                <Text style={styles.specValue}>{equipment.brand || 'N/A'}</Text>
              </View>
              <View style={styles.specItem}>
                <Text style={styles.specLabel}>Model</Text>
                <Text style={styles.specValue}>{equipment.model || 'N/A'}</Text>
              </View>
              <View style={styles.specItem}>
                <Text style={styles.specLabel}>Year</Text>
                <Text style={styles.specValue}>{equipment.year || 'N/A'}</Text>
              </View>
              <View style={styles.specItem}>
                <Text style={styles.specLabel}>Status</Text>
                <Text style={[styles.specValue, { color: colors.success }]}>Available</Text>
              </View>
            </View>
          </View>

        </Surface>
      </ScrollView>

      {/* Sticky Footer */}
      <View style={styles.footer}>
        <View style={styles.priceContainer}>
          <Text style={styles.priceLabel}>Daily Rate</Text>
          <Text style={styles.priceValue}>ETB {equipment.price_per_day || equipment.price}</Text>
        </View>
        <CustomButton
          title="Rent Now"
          onPress={handleRentNow}
          style={styles.rentButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
    backgroundColor: '#fff',
  },
  imageContainer: {
    height: 350,
    width: width,
    position: 'relative',
    backgroundColor: colors.dark,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  backButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 40,
    left: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    height: 40,
    width: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageBadges: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    flexDirection: 'row',
  },
  categoryBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.black,
  },
  contentContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -30,
    paddingHorizontal: 20,
    paddingTop: 30,
    minHeight: 500,
  },
  headerSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 14,
    color: colors.gray,
  },
  ratingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  ratingValue: {
    color: colors.white,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 20,
  },
  vendorSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  vendorAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  vendorInitial: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.white,
  },
  vendorInfo: {
    flex: 1,
    marginLeft: 15,
  },
  vendorLabel: {
    fontSize: 12,
    color: colors.gray,
  },
  vendorName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },
  contactIcons: {
    flexDirection: 'row',
  },
  iconBtn: {
    borderRadius: 25,
    marginLeft: 10,
    width: 45,
    height: 45,
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 12,
  },
  descriptionText: {
    fontSize: 15,
    lineHeight: 24,
    color: colors.gray,
  },
  featuresContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  featureChip: {
    backgroundColor: colors.lightGray,
  },
  specsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: colors.lightGray,
    borderRadius: 12,
    padding: 15,
  },
  specItem: {
    width: '50%',
    marginBottom: 15,
  },
  specLabel: {
    fontSize: 12,
    color: colors.gray,
    marginBottom: 4,
  },
  specValue: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingBottom: Platform.OS === 'ios' ? 25 : 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 20,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  priceContainer: {
    flex: 1,
  },
  priceLabel: {
    fontSize: 12,
    color: colors.gray,
  },
  priceValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primary,
  },
  rentButton: {
    flex: 1,
    borderRadius: 12,
  },
});

export default PropertyDetailsScreen;