import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Image,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { IconButton, Chip, Menu, Divider } from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';

import colors from '../../themes/colors';
import CustomButton from '../../components/ui/CustomButton';
import { uploadImage } from '../../services/imageUpload.service';
import { createEquipment } from '../../api/supabase/equipment.service';
import { addProperty } from '../../store/slices/propertiesSlice';

const AMENITIES_LIST = [
  'Wifi', 'Parking', 'Security', 'Operator Included', 
  'Fuel Included', 'Insurance', 'GPS', 'Maintenance'
];

const PROPERTY_TYPES = [
  'car', 'construction_machinery', 'field_equipment', 'truck', 'other'
];

const AddPropertyScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.user.userInfo);

  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);

  // State for Dropdowns and Custom Inputs
  const [showCategoryMenu, setShowCategoryMenu] = useState(false);
  const [customCategory, setCustomCategory] = useState('');
  const [showCustomCategoryInput, setShowCustomCategoryInput] = useState(false);
  const [newAmenity, setNewAmenity] = useState('');
  
  const [propertyData, setPropertyData] = useState({
    name: '',
    type: '',
    description: '',
    price: '',
    availability: 'true', 
    location: '',
    coordinates: null,
    images: [],
    amenities: [],
  });

  const handleInputChange = (field, value) => {
    setPropertyData({
      ...propertyData,
      [field]: value,
    });
  };

  const toggleAmenity = (amenity) => {
    const currentAmenities = [...propertyData.amenities];
    if (currentAmenities.includes(amenity)) {
      setPropertyData({
        ...propertyData,
        amenities: currentAmenities.filter(item => item !== amenity),
      });
    } else {
      setPropertyData({
        ...propertyData,
        amenities: [...currentAmenities, amenity],
      });
    }
  };

  const selectType = (type) => {
    if (type === 'other') {
        setShowCustomCategoryInput(true);
        setPropertyData({ ...propertyData, type: '' });
    } else {
        setShowCustomCategoryInput(false);
        setPropertyData({ ...propertyData, type });
    }
    setShowCategoryMenu(false);
  };
  
  const addCustomAmenity = () => {
    if (newAmenity.trim() && !propertyData.amenities.includes(newAmenity.trim())) {
        setPropertyData({
            ...propertyData,
            amenities: [...propertyData.amenities, newAmenity.trim()]
        });
        setNewAmenity('');
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Sorry, we need camera roll permissions to make this work!');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
      allowsMultipleSelection: false,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setPropertyData({
        ...propertyData,
        images: [...propertyData.images, result.assets[0].uri],
      });
    }
  };

  const removeImage = (index) => {
    const newImages = [...propertyData.images];
    newImages.splice(index, 1);
    setPropertyData({ ...propertyData, images: newImages });
  };

  const getCurrentLocation = async () => {
    setLocationLoading(true);
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Permission to access location was denied');
        setLocationLoading(false);
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      
      let addressResult = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      let addressString = '';
      if (addressResult && addressResult.length > 0) {
        const addr = addressResult[0];
        // Construct a readable address
        const parts = [addr.city, addr.region, addr.country].filter(Boolean);
        addressString = parts.join(', ');
        if (addr.street) addressString = `${addr.street}, ${addressString}`;
      }

      setPropertyData({
        ...propertyData,
        coordinates: {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        },
        location: addressString || `Lat: ${location.coords.latitude.toFixed(4)}, Long: ${location.coords.longitude.toFixed(4)}`,
      });
    } catch (error) {
      Alert.alert('Error', 'Could not fetch location: ' + error.message);
    } finally {
      setLocationLoading(false);
    }
  };

  const handleSubmit = async () => {
    // Basic validation
    if (!propertyData.name || (!propertyData.type && !customCategory) || !propertyData.price || !propertyData.location) {
      Alert.alert('Missing Fields', 'Please fill in all required fields (Name, Category, Price, Location)');
      return;
    }

    if (!currentUser?.id) {
        Alert.alert(
            'Authentication Error', 
            'You must be logged in to post a property.',
            [
                { text: 'Login', onPress: () => navigation.navigate('Login') },
                { text: 'Cancel', style: 'cancel' }
            ]
        );
        return;
    }

    setLoading(true);

    try {
        // 1. Upload Images
        const uploadedImageUrls = [];
        for (const uri of propertyData.images) {
            const uploadResult = await uploadImage(uri, 'equipment-images', `user_${currentUser.id}`);
            if (uploadResult.success) {
                uploadedImageUrls.push(uploadResult.url);
            } else {
                console.error("Failed to upload image:", uri, uploadResult.error);
                // Continue with other images
            }
        }

        // 2. Prepare Payload
        const finalCategory = showCustomCategoryInput && customCategory ? customCategory : propertyData.type;
        
        const payload = {
            title: propertyData.name,
            category: finalCategory,
            description: propertyData.description,
            price_per_day: parseFloat(propertyData.price),
            city: propertyData.location.split(',')[0] || 'Unknown City', 
            region: propertyData.location.split(',')[1] || '',
            address: propertyData.location,
            latitude: propertyData.coordinates?.latitude || null,
            longitude: propertyData.coordinates?.longitude || null,
            images: uploadedImageUrls,
            features: propertyData.amenities, 
            vendor_id: currentUser.id,
            is_active: true,
            is_available: true,
            verification_status: 'pending', 
        };

        // 3. Insert into Database
        const result = await createEquipment(payload);

        if (result.success) {
             Alert.alert(
                'Success', 
                'Property listed successfully! It is pending approval.',
                [{ text: 'OK', onPress: () => navigation.goBack() }]
            );
            // Update local Redux state
            dispatch(addProperty({
                id: result.equipment.id,
                ...payload,
                owner: currentUser.name || 'Me',
                image: uploadedImageUrls.length > 0 ? uploadedImageUrls[0] : 'home'
            })); 
        } else {
            throw new Error(result.error || 'Failed to create listing');
        }

    } catch (error) {
        Alert.alert('Error', error.message || 'An unexpected error occurred.');
    } finally {
        setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Custom Header */}
      <View style={styles.header}>
        <LinearGradient
            colors={['#0F2027', '#203A43', '#2C5364']}
            style={styles.headerGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
        >
            <View style={styles.headerContent}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <IconButton icon="arrow-left" size={24} iconColor="white" />
                </TouchableOpacity>
                <View style={styles.headerTextContainer}>
                    <Text style={styles.headerTitle}>List New Property</Text>
                    <Text style={styles.headerSubtitle}>Add equipment to your inventory</Text>
                </View>
                <View style={{ width: 40 }} /> 
            </View>
        </LinearGradient>
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          <View style={styles.formCard}>
            
            {/* Images Selection */}
            <View style={styles.formGroup}>
              <Text style={styles.sectionHeader}>Property Images</Text>
              <Text style={styles.helperText}>Add up to 5 photos. First one is cover.</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imageList}>
                {propertyData.images.map((uri, index) => (
                  <View key={index} style={styles.imagePreviewContainer}>
                    <Image source={{ uri }} style={styles.imagePreview} />
                    <TouchableOpacity 
                      style={styles.removeImageBtn}
                      onPress={() => removeImage(index)}
                    >
                      <IconButton icon="close" size={14} iconColor="white" />
                    </TouchableOpacity>
                  </View>
                ))}
                {propertyData.images.length < 5 && (
                    <TouchableOpacity style={styles.addImageBtn} onPress={pickImage}>
                    <IconButton icon="camera-plus" size={30} iconColor={colors.primary} />
                    </TouchableOpacity>
                )}
              </ScrollView>
            </View>

            {/* Basic Info Section */}
            <View style={styles.sectionSeparator} />
            <Text style={styles.sectionHeader}>Basic Information</Text>

            <View style={styles.inputContainer}>
                <Text style={styles.label}>Listing Title *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="e.g. 2023 Caterpillar Excavator"
                    value={propertyData.name}
                    onChangeText={(value) => handleInputChange('name', value)}
                />
            </View>
            
            <View style={styles.inputContainer}>
                <Text style={styles.label}>Category *</Text>
                
                <Menu
                    visible={showCategoryMenu}
                    onDismiss={() => setShowCategoryMenu(false)}
                    anchor={
                        <TouchableOpacity 
                            onPress={() => setShowCategoryMenu(true)} 
                            style={[styles.input, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}
                        >
                            <Text style={{ color: propertyData.type || customCategory ? '#333' : '#AAA' }}>
                                {propertyData.type ? propertyData.type.replace('_', ' ').toUpperCase() : (showCustomCategoryInput ? "Other / Custom" : "Select Category")}
                            </Text>
                            <IconButton icon="chevron-down" size={20} />
                        </TouchableOpacity>
                    }
                    style={{ width: '80%', marginTop: 5 }} 
                    contentStyle={{ backgroundColor: 'white' }}
                >
                    {PROPERTY_TYPES.map((type) => (
                        <Menu.Item 
                            key={type} 
                            onPress={() => selectType(type)} 
                            title={type.replace('_', ' ').toUpperCase()} 
                        />
                    ))}
                </Menu>

                {showCustomCategoryInput && (
                    <TextInput
                        style={[styles.input, { marginTop: 10, borderColor: colors.primary }]}
                        placeholder="Enter custom category..."
                        value={customCategory}
                        onChangeText={setCustomCategory}
                    />
                )}
            </View>
            
            <View style={styles.inputContainer}>
                <Text style={styles.label}>Daily Rate (ETB) *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="0.00"
                    keyboardType="numeric"
                    value={propertyData.price}
                    onChangeText={(value) => handleInputChange('price', value)}
                />
            </View>

             {/* Location Section */}
            <View style={styles.sectionSeparator} />
            <Text style={styles.sectionHeader}>Location</Text>

            <View style={styles.locationContainer}>
                <TextInput
                    style={[styles.input, styles.locationInput]}
                    placeholder="Street Address or City"
                    value={propertyData.location}
                    onChangeText={(value) => handleInputChange('location', value)}
                />
                <TouchableOpacity 
                    style={styles.geoButton} 
                    onPress={getCurrentLocation}
                    disabled={locationLoading}
                >
                    {locationLoading ? (
                        <ActivityIndicator size="small" color="white" />
                    ) : (
                        <IconButton icon="crosshairs-gps" size={24} iconColor="white" />
                    )}
                </TouchableOpacity>
            </View>
            {propertyData.coordinates && (
                <View style={styles.coordinatesBadge}>
                     <IconButton icon="check-circle" size={12} iconColor="green" style={{margin: 0}}/>
                     <Text style={styles.coordinatesText}>
                        Coordinates Set
                    </Text>
                </View>
               
            )}

            {/* Details Section */}
            <View style={styles.sectionSeparator} />
            <Text style={styles.sectionHeader}>Details & Specs</Text>

            <View style={styles.inputContainer}>
                <Text style={styles.label}>Amenities & Features</Text>
                <View style={styles.amenitiesContainer}>
                    {AMENITIES_LIST.map((amenity) => (
                    <Chip
                        key={amenity}
                        selected={propertyData.amenities.includes(amenity)}
                        onPress={() => toggleAmenity(amenity)}
                        style={[
                            styles.amenityChip,
                            propertyData.amenities.includes(amenity) && { backgroundColor: '#E3F2FD' }
                        ]}
                        selectedColor={colors.primary}
                        showSelectedOverlay
                    >
                        {amenity}
                    </Chip>
                    ))}
                    {/* Display Custom Amenities */}
                    {propertyData.amenities.filter(a => !AMENITIES_LIST.includes(a)).map((amenity) => (
                         <Chip
                            key={amenity}
                            selected={true}
                            onPress={() => toggleAmenity(amenity)}
                            style={{ backgroundColor: '#E3F2FD', marginBottom: 6 }}
                            selectedColor={colors.primary}
                            onClose={() => toggleAmenity(amenity)}
                        >
                            {amenity}
                        </Chip>
                    ))}
                </View>
                
                {/* Add Custom Amenity Input */}
                 <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
                    <TextInput
                        style={[styles.input, { flex: 1, paddingVertical: 8, height: 40 }]}
                        placeholder="Add other feature..."
                        value={newAmenity}
                        onChangeText={setNewAmenity}
                    />
                    <TouchableOpacity 
                        onPress={addCustomAmenity}
                        style={{ marginLeft: 10, backgroundColor: colors.primary, borderRadius: 20, padding: 5 }}
                    >
                         <IconButton icon="plus" size={20} iconColor="white" style={{ margin: 0 }} />
                    </TouchableOpacity>
                </View>

            </View>

            <View style={styles.inputContainer}>
                <Text style={styles.label}>Description</Text>
                <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Describe features, conditions, usage terms..."
                    multiline
                    numberOfLines={4}
                    value={propertyData.description}
                    onChangeText={(value) => handleInputChange('description', value)}
                />
            </View>

            <CustomButton 
              title={loading ? "Publishing Listing..." : "Publish Listing"} 
              onPress={handleSubmit}
              style={styles.submitButton}
              disabled={loading}
              loading={loading}
            />

          </View>
          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F7F7',
  },
  header: {
    height: Platform.OS === 'ios' ? 100 : 80,
    zIndex: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 4,
      },
      web: {
        boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
      },
    }),
  },
  headerGradient: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 10,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  headerTextContainer: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  headerSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  backButton: {
    width: 40, 
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 16,
  },
  formCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
      },
      android: {
        elevation: 2,
      },
      web: {
        boxShadow: '0px 2px 5px rgba(0, 0, 0, 0.05)',
      },
    }),
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  sectionSeparator: {
    height: 1,
    backgroundColor: '#EEEEEE',
    marginVertical: 20,
  },
  helperText: {
    fontSize: 12,
    color: '#888',
    marginBottom: 10,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#EEEEEE',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    backgroundColor: '#F9F9F9',
    color: '#333',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  
  // Image List
  imageList: {
    flexDirection: 'row',
  },
  imagePreviewContainer: {
    width: 80,
    height: 80,
    marginRight: 10,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
  },
  addImageBtn: {
    width: 80,
    height: 80,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#CCC',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  removeImageBtn: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Type Chips
  typeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  activeTypeChip: {
    backgroundColor: '#E3F2FD',
    borderColor: colors.primary,
  },
  typeText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  activeTypeText: {
    color: colors.primary,
    fontWeight: '700',
  },

  // Location
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationInput: {
    flex: 1,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
    marginRight: 0,
  },
  geoButton: {
    backgroundColor: colors.primary,
    height: 56, // matches input height roughly
    width: 56,
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  coordinatesBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  coordinatesText: {
    fontSize: 12,
    color: 'green',
    fontWeight: '600',
  },

  // Amenities
  amenitiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  amenityChip: {
    marginBottom: 6,
    backgroundColor: '#F5F5F5',
  },

  submitButton: {
    marginTop: 10,
  },
});

export default AddPropertyScreen;
