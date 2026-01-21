import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { IconButton } from 'react-native-paper';
import colors from '../../themes/colors';
import CustomButton from '../../components/ui/CustomButton';

const PropertyDetailsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { property } = route.params || {};

  if (!property) {
    return (
      <View style={styles.container}>
        <Text>Property not found</Text>
      </View>
    );
  }

  // Check if this is a machinery property
  const isMachinery = property.machineryDetails !== undefined;
  const machineryDetails = property.machineryDetails;

  // Check if the image is a URI (local file path) or an icon name
  // More comprehensive detection for various URI formats
  const isImageUri = property.image && (
    property.image.startsWith('file:') || 
    property.image.startsWith('http') || 
    property.image.startsWith('data:image') ||
    property.image.includes('.') ||
    property.image.includes('_') ||
    property.image.length > 10 // Assume longer strings are likely URIs
  ) && property.image !== 'home' && property.image !== 'truck' && 
      property.image !== 'tools' && property.image !== 'tractor' && 
      property.image !== 'car'; // Exclude known icon names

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
      <View style={[styles.image, { backgroundColor: isImageUri ? 'transparent' : colors.primary }]}>
        {isImageUri ? (
          // Display actual image if it's a URI
          <Image 
            source={{ uri: property.image }} 
            style={styles.propertyImage}
            resizeMode="cover"
          />
        ) : (
          // Display icon if it's an icon name
          <IconButton 
            icon={property.image} 
            size={80} 
            iconColor={colors.white} 
          />
        )}
      </View>
      
      {/* Property Details */}
      <View style={styles.detailsContainer}>
        <Text style={styles.title}>{property.name}</Text>
        
        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <IconButton 
              icon="account" 
              size={20} 
              iconColor={colors.textSecondary} 
            />
            <Text style={styles.metaText}>{property.owner}</Text>
          </View>
          
          <View style={styles.metaItem}>
            <IconButton 
              icon="map-marker" 
              size={20} 
              iconColor={colors.textSecondary} 
            />
            <Text style={styles.metaText}>{property.location}</Text>
          </View>
          
          <View style={styles.metaItem}>
            <IconButton 
              icon="tag" 
              size={20} 
              iconColor={colors.textSecondary} 
            />
            <Text style={styles.metaText}>{property.type}</Text>
          </View>
        </View>
        
        <Text style={styles.price}>${property.price}/day</Text>
        
        <Text style={styles.description}>
          This is a detailed description of the {property.name}. 
          It is in excellent condition and perfect for your rental needs. 
          Located in {property.location}, it is easily accessible.
        </Text>
        
        {/* Machinery Specific Details */}
        {isMachinery && machineryDetails && (
          <View style={styles.machinerySection}>
            <Text style={styles.sectionTitle}>Machinery Details</Text>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Plate Number:</Text>
              <Text style={styles.detailValue}>{machineryDetails.plateNumber}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Engine Number:</Text>
              <Text style={styles.detailValue}>{machineryDetails.engineNumber}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Status:</Text>
              <Text style={styles.detailValue}>{machineryDetails.status}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Last Updated:</Text>
              <Text style={styles.detailValue}>{machineryDetails.lastUpdated}</Text>
            </View>
            
            {/* Performance Information */}
            {machineryDetails.dailyPerformance && machineryDetails.dailyPerformance.length > 0 && (
              <View style={styles.subSection}>
                <Text style={styles.subSectionTitle}>Recent Performance</Text>
                {machineryDetails.dailyPerformance.slice(0, 3).map((perf, index) => (
                  <View key={index} style={styles.performanceItem}>
                    <Text style={styles.perfDate}>{perf.date}</Text>
                    <Text style={styles.perfHours}>{perf.hours || 0} hours</Text>
                    {perf.breakdown && (
                      <Text style={styles.breakdownTag}>Breakdown</Text>
                    )}
                  </View>
                ))}
              </View>
            )}
            
            {/* Maintenance Information */}
            {machineryDetails.maintenanceRecords && machineryDetails.maintenanceRecords.length > 0 && (
              <View style={styles.subSection}>
                <Text style={styles.subSectionTitle}>Maintenance Records</Text>
                {machineryDetails.maintenanceRecords.slice(0, 2).map((maint, index) => (
                  <View key={index} style={styles.maintenanceItem}>
                    <Text style={styles.maintType}>{maint.type}</Text>
                    <Text style={styles.maintStatus}>{maint.status}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}
        
        <View style={styles.actions}>
          <CustomButton 
            title="Rent Now" 
            onPress={() => navigation.navigate('RentalForm', { property })}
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
  propertyImage: {
    width: '100%',
    height: '100%',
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