import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Platform } from 'react-native';
import { IconButton, Surface } from 'react-native-paper';
import colors from '../../themes/colors';
import CustomButton from './CustomButton';

const PropertyCard = ({ property, onRent, onViewDetails }) => {
  // Enhanced image handling
  const getImageSource = () => {
    if (property.image && (property.image.startsWith('http') || property.image.startsWith('file'))) {
      return { uri: property.image };
    }
    // Fallback for when image is a string name (like 'tools') or missing
    return null;
  };

  const imageSource = getImageSource();

  return (
    <Surface style={styles.card} elevation={2}>
      <TouchableOpacity
        style={styles.cardContent}
        onPress={() => onViewDetails(property)}
        activeOpacity={0.9}
      >
        <View style={styles.imageContainer}>
          {imageSource ? (
            <Image
              source={imageSource}
              style={styles.image}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.placeholderImage, { backgroundColor: colors.primaryLight }]}>
              <IconButton
                icon={property.image || 'excavator'}
                size={40}
                iconColor={colors.primary}
              />
            </View>
          )}

          <View style={styles.priceBadge}>
            <Text style={styles.priceText}>ETB {property.price_per_day || property.price}</Text>
            <Text style={styles.perDay}>/day</Text>
          </View>

          {property.featured && (
            <View style={styles.featuredBadge}>
              <Text style={styles.featuredText}>FEATURED</Text>
            </View>
          )}
        </View>

        <View style={styles.detailsContainer}>
          <View style={styles.headerRow}>
            <Text style={styles.title} numberOfLines={1}>{property.title || property.name}</Text>
            <View style={styles.ratingContainer}>
              <IconButton icon="star" size={14} iconColor="#FFC107" style={{ margin: 0, height: 14, width: 14 }} />
              <Text style={styles.ratingText}>{property.rating || 'New'}</Text>
            </View>
          </View>

          <View style={styles.locationRow}>
            <IconButton icon="map-marker" size={16} iconColor={colors.gray} style={styles.icon} />
            <Text style={styles.locationText} numberOfLines={1}>
              {property.city || property.location?.split(',')[0]}, {property.region || property.location?.split(',')[1]}
            </Text>
          </View>

          <View style={styles.specsRow}>
            {/* Show key specs if available */}
            {property.type && (
              <View style={styles.specItem}>
                <Text style={styles.specLabel}>{property.type.toUpperCase()}</Text>
              </View>
            )}
            {property.with_driver && (
              <View style={[styles.specItem, { backgroundColor: '#E8F5E9' }]}>
                <Text style={[styles.specLabel, { color: colors.success }]}>WITH DRIVER</Text>
              </View>
            )}
          </View>

          <View style={styles.footer}>
            <Text style={styles.vendorText}>
              By {property.vendor?.business_name || property.vendor?.full_name || property.owner || 'Vendor'}
            </Text>
            <TouchableOpacity
              style={styles.rentButton}
              onPress={() => onRent(property)}
            >
              <Text style={styles.rentButtonText}>Rent Now</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Surface>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    marginBottom: 20,
    overflow: 'hidden',
    marginHorizontal: 4, // small margin for shadow visibility
  },
  cardContent: {
    flex: 1,
  },
  imageContainer: {
    height: 180,
    backgroundColor: colors.lightGray,
    position: 'relative',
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
  priceBadge: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  priceText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  perDay: {
    color: '#DDD',
    fontSize: 12,
    marginLeft: 2,
  },
  featuredBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  featuredText: {
    color: colors.black,
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  detailsContainer: {
    padding: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    flex: 1,
    marginRight: 10,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.lightGray,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 12,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.text,
    marginLeft: 2,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    marginLeft: -10, // Offset for icon padding
  },
  icon: {
    margin: 0,
    padding: 0,
  },
  locationText: {
    fontSize: 14,
    color: colors.gray,
    marginLeft: 4,
  },
  specsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  specItem: {
    backgroundColor: colors.lightGray,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  specLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: colors.gray,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
  },
  vendorText: {
    fontSize: 12,
    color: colors.gray,
    flex: 1,
  },
  rentButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  rentButtonText: {
    color: colors.black,
    fontWeight: '600',
    fontSize: 14,
  },
});

export default PropertyCard;