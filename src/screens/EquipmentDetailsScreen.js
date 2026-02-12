import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
} from 'react-native';
import { colors, typography, spacing } from '../themes';
import Button from '../components/ui/Button';

const EquipmentDetailsScreen = ({ route, navigation }) => {
  const { equipment } = route.params;
  const [selectedImage, setSelectedImage] = useState(0);

  // Map database fields correctly from equipment table schema
  const images = equipment.images && equipment.images.length > 0 
    ? equipment.images 
    : ['https://via.placeholder.com/400'];
  
  const title = equipment.title || 'Equipment';
  const category = equipment.category || 'other';
  const description = equipment.description || 'No description available';
  const pricePerDay = equipment.price_per_day || 0;
  const condition = equipment.condition || 'Good';
  const city = equipment.city || 'Addis Ababa';
  const region = equipment.region || 'Addis Ababa';
  const year = equipment.year || new Date().getFullYear();
  const isAvailable = equipment.is_available !== false;
  const averageRating = equipment.average_rating || 0;
  const totalReviews = equipment.total_reviews || 0;
  const brand = equipment.brand || 'N/A';
  const model = equipment.model || 'N/A';
  const withDriver = equipment.with_driver || false;
  const driverCost = equipment.driver_cost_per_day || 0;
  
  // Owner info from vendor relationship
  const ownerName = equipment.vendor?.business_name || equipment.vendor?.full_name || 'Equipment Owner';
  const ownerPhone = equipment.vendor?.phone || 'Contact available';
  const ownerAvatar = equipment.vendor?.avatar_url;

  const handleBookNow = () => {
    navigation.navigate('BookingConfirmation', { equipment });
  };

  const handleContactOwner = () => {
    console.log('Contact owner:', equipment.vendor_id);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()}
          style={styles.headerButton}
        >
          <Text style={styles.backButton}>←</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.headerButton}>
          <Text style={styles.favoriteButton}>♡</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Image Gallery */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: images[selectedImage] }}
            style={styles.mainImage}
            resizeMode="cover"
          />
          {images.length > 1 && (
            <View style={styles.imageIndicators}>
              {images.map((_, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.indicator,
                    selectedImage === index && styles.indicatorActive,
                  ]}
                  onPress={() => setSelectedImage(index)}
                />
              ))}
            </View>
          )}
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Title & Category */}
          <View style={styles.titleSection}>
            <Text style={styles.title}>{title}</Text>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>
                {category.replace('_', ' ')}
              </Text>
            </View>
          </View>

          {/* Rating & Reviews */}
          {totalReviews > 0 && (
            <View style={styles.ratingSection}>
              <Text style={styles.ratingIcon}>⭐</Text>
              <Text style={styles.ratingText}>
                {averageRating.toFixed(1)}
              </Text>
              <Text style={styles.reviewCount}>
                ({totalReviews} {totalReviews === 1 ? 'review' : 'reviews'})
              </Text>
            </View>
          )}

          {/* Price */}
          <View style={styles.priceSection}>
            <View>
              <Text style={styles.priceLabel}>Daily Rate</Text>
              <Text style={styles.price}>ETB {pricePerDay.toFixed(2)}</Text>
            </View>
            {!isAvailable && (
              <View style={styles.unavailableBadge}>
                <Text style={styles.unavailableText}>Unavailable</Text>
              </View>
            )}
          </View>

          {/* Driver Option */}
          {withDriver && (
            <View style={styles.driverSection}>
              <Text style={styles.driverIcon}>🚗</Text>
              <View style={styles.driverInfo}>
                <Text style={styles.driverLabel}>Driver Available</Text>
                <Text style={styles.driverCost}>
                  +ETB {driverCost.toFixed(2)}/day
                </Text>
              </View>
            </View>
          )}

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>{description}</Text>
          </View>

          {/* Specifications */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Specifications</Text>
            <View style={styles.specGrid}>
              <View style={styles.specItem}>
                <Text style={styles.specLabel}>Brand</Text>
                <Text style={styles.specValue}>{brand}</Text>
              </View>
              <View style={styles.specItem}>
                <Text style={styles.specLabel}>Model</Text>
                <Text style={styles.specValue}>{model}</Text>
              </View>
              <View style={styles.specItem}>
                <Text style={styles.specLabel}>Year</Text>
                <Text style={styles.specValue}>{year}</Text>
              </View>
              <View style={styles.specItem}>
                <Text style={styles.specLabel}>Condition</Text>
                <Text style={styles.specValue}>{condition}</Text>
              </View>
              <View style={styles.specItem}>
                <Text style={styles.specLabel}>Location</Text>
                <Text style={styles.specValue}>{city}</Text>
              </View>
              <View style={styles.specItem}>
                <Text style={styles.specLabel}>Region</Text>
                <Text style={styles.specValue}>{region}</Text>
              </View>
            </View>
          </View>

          {/* Owner Info */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Owner</Text>
            <View style={styles.ownerCard}>
              {ownerAvatar ? (
                <Image 
                  source={{ uri: ownerAvatar }} 
                  style={styles.ownerAvatarImage}
                />
              ) : (
                <View style={styles.ownerAvatar}>
                  <Text style={styles.ownerAvatarText}>
                    {ownerName.charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}
              <View style={styles.ownerInfo}>
                <Text style={styles.ownerName}>{ownerName}</Text>
                <Text style={styles.ownerPhone}>{ownerPhone}</Text>
              </View>
              <TouchableOpacity
                style={styles.contactButton}
                onPress={handleContactOwner}
              >
                <Text style={styles.contactButtonText}>Contact</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.priceInfo}>
          <Text style={styles.bottomPriceLabel}>Total</Text>
          <Text style={styles.bottomPrice}>
            ETB {pricePerDay.toFixed(2)}/day
          </Text>
        </View>
        <Button
          title={isAvailable ? "Book Now" : "Unavailable"}
          onPress={handleBookNow}
          style={[styles.bookButton, !isAvailable && styles.bookButtonDisabled]}
          disabled={!isAvailable}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl + 10,
    zIndex: 10,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButton: {
    fontSize: 28,
    color: colors.white,
    fontWeight: 'bold',
  },
  favoriteButton: {
    fontSize: 24,
    color: colors.white,
  },
  imageContainer: {
    width: '100%',
    height: 300,
    backgroundColor: colors.lightGray,
  },
  mainImage: {
    width: '100%',
    height: '100%',
  },
  imageIndicators: {
    position: 'absolute',
    bottom: spacing.md,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  indicatorActive: {
    backgroundColor: colors.white,
    width: 24,
  },
  content: {
    padding: spacing.lg,
  },
  titleSection: {
    marginBottom: spacing.md,
  },
  title: {
    fontSize: typography.fontSize.xxl,
    fontWeight: typography.fontWeight.bold,
    color: colors.dark,
    marginBottom: spacing.sm,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FF9800',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 16,
  },
  categoryText: {
    fontSize: typography.fontSize.sm,
    color: colors.white,
    textTransform: 'capitalize',
    fontWeight: typography.fontWeight.bold,
  },
  ratingSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  ratingIcon: {
    fontSize: 20,
    marginRight: spacing.xs,
  },
  ratingText: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.dark,
    marginRight: spacing.xs,
  },
  reviewCount: {
    fontSize: typography.fontSize.sm,
    color: colors.gray,
  },
  priceSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.lightGray,
    marginBottom: spacing.lg,
  },
  priceLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.gray,
    marginBottom: 4,
  },
  price: {
    fontSize: typography.fontSize.xxl,
    fontWeight: typography.fontWeight.bold,
    color: '#FF9800',
  },
  unavailableBadge: {
    backgroundColor: colors.danger,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 16,
  },
  unavailableText: {
    color: colors.white,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
  },
  driverSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    padding: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.lg,
  },
  driverIcon: {
    fontSize: 24,
    marginRight: spacing.md,
  },
  driverInfo: {
    flex: 1,
  },
  driverLabel: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.dark,
    marginBottom: 2,
  },
  driverCost: {
    fontSize: typography.fontSize.sm,
    color: '#FF9800',
    fontWeight: typography.fontWeight.bold,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.dark,
    marginBottom: spacing.md,
  },
  description: {
    fontSize: typography.fontSize.md,
    color: colors.gray,
    lineHeight: 24,
  },
  specGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  specItem: {
    width: '47%',
    backgroundColor: colors.background,
    padding: spacing.md,
    borderRadius: 8,
  },
  specLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.gray,
    marginBottom: spacing.xs,
  },
  specValue: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.dark,
    textTransform: 'capitalize',
  },
  ownerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    padding: spacing.md,
    borderRadius: 12,
  },
  ownerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FF9800',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  ownerAvatarImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: spacing.md,
  },
  ownerAvatarText: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
  },
  ownerInfo: {
    flex: 1,
  },
  ownerName: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.dark,
    marginBottom: spacing.xs,
  },
  ownerPhone: {
    fontSize: typography.fontSize.sm,
    color: colors.gray,
  },
  contactButton: {
    backgroundColor: '#FF9800',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
  },
  contactButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderColor: colors.lightGray,
    elevation: 10,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  priceInfo: {
    flex: 1,
  },
  bottomPriceLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.gray,
  },
  bottomPrice: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: '#FF9800',
  },
  bookButton: {
    flex: 1,
    marginLeft: spacing.md,
  },
  bookButtonDisabled: {
    opacity: 0.5,
  },
});

export default EquipmentDetailsScreen;
