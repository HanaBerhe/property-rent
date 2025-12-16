import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { IconButton } from 'react-native-paper';
import colors from '../../themes/colors';
import CustomButton from './CustomButton';

const PropertyCard = ({ property, onRent, onViewDetails }) => {
  return (
    <View style={styles.card}>
      <View style={[styles.image, { backgroundColor: colors.primary }]}>
        <IconButton 
          icon={property.image} 
          size={40} 
          iconColor={colors.white} 
        />
      </View>
      
      <View style={styles.details}>
        <Text style={styles.title}>{property.name}</Text>
        
        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <IconButton 
              icon="account" 
              size={16} 
              iconColor={colors.textSecondary} 
            />
            <Text style={styles.metaText}>{property.owner}</Text>
          </View>
          
          <View style={styles.metaItem}>
            <IconButton 
              icon="map-marker" 
              size={16} 
              iconColor={colors.textSecondary} 
            />
            <Text style={styles.metaText}>{property.location}</Text>
          </View>
        </View>
        
        <Text style={styles.price}>${property.price}/day</Text>
        
        <View style={styles.actions}>
          <CustomButton 
            title="View Details" 
            onPress={() => onViewDetails(property)} 
            variant="secondary"
            style={styles.actionButton}
          />
          <CustomButton 
            title="Rent Now" 
            onPress={() => onRent(property)} 
            style={styles.actionButton}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 15,
    overflow: 'hidden',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 5,
    marginBottom: 20,
  },
  image: {
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  details: {
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 10,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginLeft: 5,
  },
  price: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 15,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 5,
  },
});

export default PropertyCard;