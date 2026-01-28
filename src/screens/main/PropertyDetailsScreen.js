import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { IconButton } from 'react-native-paper';
import { callVendor, whatsappVendor } from '../../utils/communication';
import colors from '../../themes/colors';
import CustomButton from '../../components/ui/CustomButton';

const PropertyDetailsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { equipment } = route.params || {};

  if (!equipment) {
    return (
      <View style={styles.container}>
        <Text>Equipment not found</Text>
      </View>
    );
  }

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
    <ScrollView style={styles.container}>
      {/* Back Button for all property types */}
      <TouchableOpacity 
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <IconButton 
          icon="arrow-left" 
          size={24} 
          iconColor={colors.white} 
        />
      </TouchableOpacity>
      
      {/* Property Image */}
      <View style={[styles.image, { backgroundColor: colors.primary }]}>
        <IconButton 
          icon={property.image} 
          size={80} 
          iconColor={colors.white} 
        />
      </View>
      
      {/* Equipment Details */}
      <View style={styles.detailsContainer}>
        <Text style={styles.title}>{equipment.title}</Text>
        
        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <IconButton 
              icon="account" 
              size={20} 
              iconColor={colors.textSecondary} 
            />
            <Text style={styles.metaText}>
              {equipment.vendor?.business_name || equipment.vendor?.full_name || 'Vendor'}
            </Text>
          </View>
          
          <View style={styles.metaItem}>
            <IconButton 
              icon="map-marker" 
              size={20} 
              iconColor={colors.textSecondary} 
            />
            <Text style={styles.metaText}>{equipment.city}, {equipment.region}</Text>
          </View>
          
          <View style={styles.metaItem}>
            <IconButton 
              icon="tag" 
              size={20} 
              iconColor={colors.textSecondary} 
            />
            <Text style={styles.metaText}>{equipment.category}</Text>
          </View>
        </View>
        
        <Text style={styles.price}>${equipment.price_per_day}/day</Text>
        
        {equipment.with_driver && (
          <View style={styles.driverInfo}>
            <IconButton icon="account-tie" size={20} iconColor={colors.success} />
            <Text style={styles.driverText}>
              Driver available (+${equipment.driver_cost_per_day}/day)
            </Text>
          </View>
        )}
        
        <Text style={styles.description}>
          {equipment.description || `High-quality ${equipment.title} available for rent. Located in ${equipment.city}.`}
        </Text>
        
        {/* Equipment Specifications */}
        {(equipment.brand || equipment.model || equipment.year) && (
          <View style={styles.specsSection}>
            <Text style={styles.sectionTitle}>Specifications</Text>
            
            {equipment.brand && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Brand:</Text>
                <Text style={styles.detailValue}>{equipment.brand}</Text>
              </View>
            )}
            
            {equipment.model && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Model:</Text>
                <Text style={styles.detailValue}>{equipment.model}</Text>
              </View>
            )}
            
            {equipment.year && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Year:</Text>
                <Text style={styles.detailValue}>{equipment.year}</Text>
              </View>
            )}
          </View>
        )}
        
        {/* Contact Vendor Section */}
        <View style={styles.contactSection}>
          <Text style={styles.sectionTitle}>Contact Vendor</Text>
          <View style={styles.contactButtons}>
            <TouchableOpacity 
              style={[styles.contactButton, styles.callButton]}
              onPress={handleCallVendor}
            >
              <IconButton icon="phone" size={20} iconColor={colors.white} />
              <Text style={styles.contactButtonText}>Call</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.contactButton, styles.whatsappButton]}
              onPress={handleWhatsAppVendor}
            >
              <IconButton icon="whatsapp" size={20} iconColor={colors.white} />
              <Text style={styles.contactButtonText}>WhatsApp</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={styles.actions}>
          <CustomButton 
            title="Rent Now" 
            onPress={handleRentNow}
            style={styles.rentButton}
          />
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
  backButton: {
    position: 'absolute',
    top: 40,
    left: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 20,
    zIndex: 100,
  },
  image: {
    height: 300,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailsContainer: {
    padding: 20,
    backgroundColor: colors.white,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -30,
    elevation: 10,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 15,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    flexWrap: 'wrap',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  metaText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginLeft: 5,
  },
  price: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 20,
  },
  description: {
    fontSize: 16,
    color: colors.text,
    lineHeight: 24,
    marginBottom: 30,
  },
  driverInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(46, 204, 113, 0.1)',
    padding: 10,
    borderRadius: 8,
    marginBottom: 20,
  },
  driverText: {
    fontSize: 14,
    color: colors.success,
    fontWeight: '600',
  },
  specsSection: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 20,
    marginTop: 20,
    marginBottom: 20,
  },
  contactSection: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 20,
    marginTop: 20,
    marginBottom: 20,
  },
  contactButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  contactButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 5,
  },
  callButton: {
    backgroundColor: colors.primary,
  },
  whatsappButton: {
    backgroundColor: '#25D366',
  },
  contactButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 5,
  },
  machinerySection: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 20,
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 15,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  detailLabel: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },
  subSection: {
    marginTop: 20,
  },
  subSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 10,
  },
  performanceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  perfDate: {
    fontSize: 14,
    color: colors.text,
  },
  perfHours: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.primary,
  },
  breakdownTag: {
    fontSize: 12,
    color: colors.danger,
    backgroundColor: 'rgba(231, 76, 60, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  maintenanceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  maintType: {
    fontSize: 14,
    color: colors.text,
  },
  maintStatus: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.success,
  },
  actions: {
    marginTop: 30,
    marginBottom: 20,
  },
  rentButton: {
    backgroundColor: colors.primary,
  },
});

export default PropertyDetailsScreen;