import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import colors from '../../themes/colors';
import PropertyCard from '../../components/ui/PropertyCard';
import HomeButton from '../../components/ui/HomeButton';

const PropertiesScreen = () => {
  const navigation = useNavigation();
  const { properties } = useSelector(state => state.properties);
  const { machinery } = useSelector(state => state.machinery);

  const handleViewDetails = (property) => {
    navigation.navigate('PropertyDetails', { property });
  };

  const handleViewMachineryDetails = (machine) => {
    // Convert machinery data to match property structure for consistency
    const machineAsProperty = {
      id: machine.id,
      name: `${machine.type} - ${machine.plateNumber}`,
      owner: 'Machinery Department',
      location: 'Multiple Locations',
      type: 'Machinery',
      price: 0, // Price would need to be added to machinery data
      image: 'tools',
      featured: true,
      machineryDetails: machine // Include full machinery details
    };
    
    navigation.navigate('PropertyDetails', { property: machineAsProperty });
  };

  const handleRent = (property) => {
    // Handle rent action
    console.log('Renting property:', property.name);
  };

  // Group properties by type
  const groupPropertiesByType = (properties) => {
    return properties.reduce((groups, property) => {
      const type = property.type;
      if (!groups[type]) {
        groups[type] = [];
      }
      groups[type].push(property);
      return groups;
    }, {});
  };

  // Group non-machinery properties by type
  const groupedProperties = groupPropertiesByType(properties);

  return (
    <ScrollView style={styles.container}>
      <HomeButton />
      
      {/* Properties Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Available Properties</Text>
        <Text style={styles.subtitle}>Properties uploaded by property owners</Text>
      </View>
      
      {/* Render properties by category */}
      {Object.keys(groupedProperties).map((type) => (
        <View key={type} style={styles.categorySection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{type}</Text>
          </View>
          <View style={styles.propertiesGrid}>
            {groupedProperties[type].map(property => (
              <PropertyCard
                key={property.id}
                property={property}
                onViewDetails={handleViewDetails}
                onRent={handleRent}
              />
            ))}
          </View>
        </View>
      ))}
      
      {/* Machinery Section Header */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Machinery</Text>
        <Text style={styles.sectionSubtitle}>Specialized equipment with detailed tracking</Text>
      </View>
      
      {/* Machinery Grid */}
      <View style={styles.propertiesGrid}>
        {machinery.map(machine => (
          <PropertyCard
            key={machine.id}
            property={{
              id: machine.id,
              name: `${machine.type} - ${machine.plateNumber}`,
              owner: 'Machinery Department',
              location: 'Multiple Locations',
              type: 'Machinery',
              price: 0,
              image: 'tools',
              featured: true,
              machineryDetails: machine
            }}
            onViewDetails={handleViewMachineryDetails}
            onRent={handleRent}
          />
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginVertical: 20,
    marginTop: 80, // Add extra margin to account for the home button
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  categorySection: {
    marginBottom: 30,
  },
  sectionHeader: {
    alignItems: 'center',
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 10,
  },
  sectionSubtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  propertiesGrid: {
    paddingBottom: 20,
  },
});

export default PropertiesScreen;