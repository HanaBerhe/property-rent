import React, { useState, useEffect } from 'react';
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
  BackHandler,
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
  { value: 'car', label: 'Car' },
  { value: 'construction_machinery', label: 'Construction Machinery' },
  { value: 'field_equipment', label: 'Field Equipment' },
  { value: 'truck', label: 'Truck' },
  { value: 'other', label: 'Other' },
];

const AddPropertyScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.user.userInfo);

  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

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
    priceWeekly: '',
    priceMonthly: '',
    securityDeposit: '',
    availability: 'true', 
    location: '',
    coordinates: null,
    images: [],
    documents: [],
    amenities: [],
    // Specifications
    brand: '',
    model: '',
    year: '',
    condition: 'good',
    // Driver option
    withDriver: false,
    driverCostPerDay: '',
  });

  const handleInputChange = (field, value) => {
    setHasUnsavedChanges(true);
    setPropertyData({
      ...propertyData,
      [field]: value,
    });

    // Auto-calculate weekly and monthly prices if daily price changes
    if (field === 'price' && value) {
      const dailyPrice = parseFloat(value);
      if (!isNaN(dailyPrice) && dailyPrice > 0) {
        // Only auto-fill if fields are empty
        if (!propertyData.priceWeekly) {
          setPropertyData(prev => ({
            ...prev,
            price: value,
            priceWeekly: (dailyPrice * 7 * 0.9).toFixed(2), // 10% discount for weekly
          }));
        }
        if (!propertyData.priceMonthly) {
          setPropertyData(prev => ({
            ...prev,
            price: value,
            priceMonthly: (dailyPrice * 30 * 0.8).toFixed(2), // 20% discount for monthly
          }));
        }
      }
    }
  };

  const toggleAmenity = (amenity) => {
    setHasUnsavedChanges(true);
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

  const selectType = (typeValue) => {
    if (typeValue === 'other') {
        setShowCustomCategoryInput(true);
        setPropertyData({ ...propertyData, type: 'other' });
    } else {
        setShowCustomCategoryInput(false);
        setCustomCategory('');
        setPropertyData({ ...propertyData, type: typeValue });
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
    if (propertyData.images.length >= 5) {
      Alert.alert('Maximum Reached', 'You can only upload up to 5 images');
      return;
    }

    Alert.alert(
      'Add Photo',
      'Choose an option',
      [
        {
          text: 'Take Photo',
          onPress: () => takePhoto(),
        },
        {
          text: 'Choose from Gallery',
          onPress: () => pickFromGallery(),
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]
    );
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Sorry, we need camera permissions to take photos!');
      return;
    }

    let result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setPropertyData({
        ...propertyData,
        images: [...propertyData.images, result.assets[0].uri],
      });
    }
  };

  const pickFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Sorry, we need camera roll permissions to make this work!');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7, // Compress to 70% quality
      allowsMultipleSelection: false,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setHasUnsavedChanges(true);
      setPropertyData({
        ...propertyData,
        images: [...propertyData.images, result.assets[0].uri],
      });
    }
  };

  // Handle back button press
  useEffect(() => {
    const backAction = () => {
      if (hasUnsavedChanges && !loading) {
        Alert.alert(
          'Discard Changes?',
          'You have unsaved changes. Are you sure you want to leave?',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Discard', style: 'destructive', onPress: () => navigation.goBack() },
          ]
        );
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

    return () => backHandler.remove();
  }, [hasUnsavedChanges, loading, navigation]);

  const pickDocument = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'We need permissions to access your files');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setPropertyData({
        ...propertyData,
        documents: [...propertyData.documents, result.assets[0].uri],
      });
    }
  };

  const removeImage = (index) => {
    const newImages = [...propertyData.images];
    newImages.splice(index, 1);
    setPropertyData({ ...propertyData, images: newImages });
  };

  const moveImageToFront = (index) => {
    if (index === 0) return; // Already at front
    const newImages = [...propertyData.images];
    const [movedImage] = newImages.splice(index, 1);
    newImages.unshift(movedImage);
    setPropertyData({ ...propertyData, images: newImages });
    Alert.alert('Cover Photo Set', 'This image is now your cover photo');
  };

  const removeDocument = (index) => {
    const newDocuments = [...propertyData.documents];
    newDocuments.splice(index, 1);
    setPropertyData({ ...propertyData, documents: newDocuments });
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
    if (!propertyData.name.trim()) {
      Alert.alert('Missing Field', 'Please enter a listing title');
      return;
    }

    if (!propertyData.type) {
      Alert.alert('Missing Field', 'Please select a category');
      return;
    }

    if (propertyData.type === 'other' && !customCategory.trim()) {
      Alert.alert('Missing Field', 'Please enter a custom category name');
      return;
    }

    if (!propertyData.price || parseFloat(propertyData.price) <= 0) {
      Alert.alert('Invalid Price', 'Please enter a valid daily rate');
      return;
    }

    if (!propertyData.location.trim()) {
      Alert.alert('Missing Field', 'Please enter a location');
      return;
    }

    if (propertyData.withDriver && (!propertyData.driverCostPerDay || parseFloat(propertyData.driverCostPerDay) <= 0)) {
      Alert.alert('Missing Field', 'Please enter driver cost per day when offering driver service');
      return;
    }

    if (propertyData.images.length === 0) {
      Alert.alert('Missing Images', 'Please add at least one photo of your equipment');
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
        // 1. Upload Images using the proper service
        const uploadedImageUrls = [];
        for (let i = 0; i < propertyData.images.length; i++) {
            const uri = propertyData.images[i];
            const uploadResult = await uploadImage(uri, 'equipment-images', `user_${currentUser.id}`);
            if (uploadResult.success) {
                uploadedImageUrls.push(uploadResult.url);
            } else {
                console.error("Failed to upload image:", uri, uploadResult.error);
                // Continue with other images even if one fails
            }
        }

        if (uploadedImageUrls.length === 0) {
            throw new Error('Failed to upload any images. Please try again.');
        }

        // 2. Upload Documents using the proper service
        const uploadedDocumentUrls = [];
        for (let i = 0; i < propertyData.documents.length; i++) {
            const uri = propertyData.documents[i];
            const uploadResult = await uploadImage(uri, 'equipment-documents', `user_${currentUser.id}`);
            if (uploadResult.success) {
                uploadedDocumentUrls.push(uploadResult.url);
            } else {
                console.error("Failed to upload document:", uri, uploadResult.error);
            }
        }

        // 3. Prepare Payload
        const finalCategory = propertyData.type === 'other' && customCategory.trim() 
            ? customCategory.trim() 
            : propertyData.type;
        
        // Parse location for city and region
        const locationParts = propertyData.location.split(',').map(s => s.trim());
        const city = locationParts[0] || 'Unknown City';
        const region = locationParts[1] || locationParts[0] || '';
        
        const payload = {
            title: propertyData.name.trim(),
            category: finalCategory,
            subcategory: propertyData.type === 'other' ? customCategory.trim() : null,
            description: propertyData.description.trim() || null,
            price_per_day: parseFloat(propertyData.price),
            price_per_week: propertyData.priceWeekly ? parseFloat(propertyData.priceWeekly) : null,
            price_per_month: propertyData.priceMonthly ? parseFloat(propertyData.priceMonthly) : null,
            security_deposit: propertyData.securityDeposit ? parseFloat(propertyData.securityDeposit) : 0,
            city: city,
            region: region,
            address: propertyData.location.trim(),
            latitude: propertyData.coordinates?.latitude || null,
            longitude: propertyData.coordinates?.longitude || null,
            images: uploadedImageUrls,
            documents: uploadedDocumentUrls,
            features: propertyData.amenities,
            // Specifications
            brand: propertyData.brand.trim() || null,
            model: propertyData.model.trim() || null,
            year: propertyData.year ? parseInt(propertyData.year) : null,
            condition: propertyData.condition,
            // Driver option
            with_driver: propertyData.withDriver,
            driver_cost_per_day: propertyData.withDriver && propertyData.driverCostPerDay 
                ? parseFloat(propertyData.driverCostPerDay) 
                : 0,
            vendor_id: currentUser.id,
            is_active: true,
            is_available: true,
            verification_status: 'pending', 
        };

        // 4. Insert into Database
        const result = await createEquipment(payload);

        if (result.success) {
             // Navigate to success screen
             navigation.replace('ListingSuccess', {
                equipmentId: result.equipment.id,
                equipmentTitle: payload.title,
             });
             
            // Optionally dispatch to Redux
            dispatch(addProperty({
                id: result.equipment.id,
                ...payload,
                owner: currentUser.full_name || currentUser.name || 'Me',
                image: uploadedImageUrls.length > 0 ? uploadedImageUrls[0] : null
            })); 
        } else {
            throw new Error(result.error || 'Failed to create listing');
        }

    } catch (error) {
        console.error('Submit error:', error);
        Alert.alert('Error', error.message || 'An unexpected error occurred. Please try again.');
    } finally {
        setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Custom Header */}
      <View style={styles.header}>
        <LinearGradient
            colors={['#263238', '#37474F']}
            style={styles.headerGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
        >
            <View style={styles.headerContent}>
                <TouchableOpacity 
                    onPress={() => {
                        if (hasUnsavedChanges && !loading) {
                            Alert.alert(
                                'Discard Changes?',
                                'You have unsaved changes. Are you sure you want to leave?',
                                [
                                    { text: 'Cancel', style: 'cancel' },
                                    { text: 'Discard', style: 'destructive', onPress: () => navigation.goBack() },
                                ]
                            );
                        } else {
                            navigation.goBack();
                        }
                    }} 
                    style={styles.backButton}
                >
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
              <Text style={styles.sectionHeader}>Property Images <Text style={{ color: '#F44336' }}>*</Text></Text>
              <Text style={styles.helperText}>Add up to 5 photos. First one is cover. Tap image to set as cover.</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imageList}>
                {propertyData.images.map((uri, index) => (
                  <View key={index} style={styles.imagePreviewContainer}>
                    <TouchableOpacity onPress={() => moveImageToFront(index)}>
                      <Image source={{ uri }} style={styles.imagePreview} />
                      {index === 0 && (
                        <View style={styles.coverBadge}>
                          <Text style={styles.coverBadgeText}>COVER</Text>
                        </View>
                      )}
                    </TouchableOpacity>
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
                    <IconButton icon="camera-plus" size={30} iconColor="#FF9800" />
                    <Text style={styles.addImageText}>Add Photo</Text>
                    </TouchableOpacity>
                )}
              </ScrollView>
            </View>

            {/* Basic Info Section */}
            <View style={styles.sectionSeparator} />
            <Text style={styles.sectionHeader}>Basic Information</Text>

            <View style={styles.inputContainer}>
                <Text style={styles.label}>Listing Title <Text style={{ color: '#F44336' }}>*</Text></Text>
                <TextInput
                    style={styles.input}
                    placeholder="e.g. 2023 Caterpillar Excavator"
                    value={propertyData.name}
                    onChangeText={(value) => handleInputChange('name', value)}
                />
            </View>
            
            <View style={styles.inputContainer}>
                <Text style={styles.label}>Category <Text style={{ color: '#F44336' }}>*</Text></Text>
                
                <Menu
                    visible={showCategoryMenu}
                    onDismiss={() => setShowCategoryMenu(false)}
                    anchor={
                        <TouchableOpacity 
                            onPress={() => setShowCategoryMenu(true)} 
                            style={[styles.input, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}
                        >
                            <Text style={{ color: propertyData.type ? '#333' : '#AAA' }}>
                                {propertyData.type 
                                    ? PROPERTY_TYPES.find(t => t.value === propertyData.type)?.label || 'Select Category'
                                    : 'Select Category'}
                            </Text>
                            <IconButton icon="chevron-down" size={20} />
                        </TouchableOpacity>
                    }
                    style={{ width: '80%', marginTop: 5 }} 
                    contentStyle={{ backgroundColor: 'white' }}
                >
                    {PROPERTY_TYPES.map((type) => (
                        <Menu.Item 
                            key={type.value} 
                            onPress={() => selectType(type.value)} 
                            title={type.label} 
                        />
                    ))}
                </Menu>

                {showCustomCategoryInput && (
                    <View style={{ marginTop: 10 }}>
                        <Text style={[styles.helperText, { marginBottom: 5 }]}>
                            Enter a custom category (e.g., "Agricultural Equipment", "Mining Tools")
                        </Text>
                        <TextInput
                            style={[styles.input, { borderColor: customCategory.trim() ? '#4CAF50' : '#FF9800' }]}
                            placeholder="Enter custom category..."
                            value={customCategory}
                            onChangeText={setCustomCategory}
                        />
                    </View>
                )}
            </View>
            
            <View style={styles.inputContainer}>
                <Text style={styles.label}>Daily Rate (ETB) <Text style={{ color: '#F44336' }}>*</Text></Text>
                <TextInput
                    style={styles.input}
                    placeholder="0.00"
                    keyboardType="numeric"
                    value={propertyData.price}
                    onChangeText={(value) => handleInputChange('price', value)}
                />
            </View>

            <View style={styles.inputContainer}>
                <Text style={styles.label}>Weekly Rate (ETB) - Optional</Text>
                <TextInput
                    style={styles.input}
                    placeholder="0.00"
                    keyboardType="numeric"
                    value={propertyData.priceWeekly}
                    onChangeText={(value) => handleInputChange('priceWeekly', value)}
                />
                <Text style={styles.helperText}>Auto-calculated with 10% discount. You can override.</Text>
            </View>

            <View style={styles.inputContainer}>
                <Text style={styles.label}>Monthly Rate (ETB) - Optional</Text>
                <TextInput
                    style={styles.input}
                    placeholder="0.00"
                    keyboardType="numeric"
                    value={propertyData.priceMonthly}
                    onChangeText={(value) => handleInputChange('priceMonthly', value)}
                />
                <Text style={styles.helperText}>Auto-calculated with 20% discount. You can override.</Text>
            </View>

            <View style={styles.inputContainer}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                    <Text style={styles.label}>Security Deposit (ETB)</Text>
                    <TouchableOpacity onPress={() => Alert.alert('Security Deposit', 'A refundable amount held to cover potential damages or violations. Typical range: 10-30% of total rental cost.')}>
                        <IconButton icon="help-circle" size={18} iconColor="#999" style={{ margin: 0, marginLeft: 5 }} />
                    </TouchableOpacity>
                </View>
                <TextInput
                    style={styles.input}
                    placeholder="0.00"
                    keyboardType="numeric"
                    value={propertyData.securityDeposit}
                    onChangeText={(value) => handleInputChange('securityDeposit', value)}
                />
                <Text style={styles.helperText}>Refundable deposit required from renters</Text>
            </View>

             {/* Specifications Section */}
            <View style={styles.sectionSeparator} />
            <Text style={styles.sectionHeader}>Equipment Specifications</Text>

            <View style={styles.inputContainer}>
                <Text style={styles.label}>Brand</Text>
                <TextInput
                    style={styles.input}
                    placeholder="e.g. Caterpillar, Toyota, John Deere"
                    value={propertyData.brand}
                    onChangeText={(value) => handleInputChange('brand', value)}
                />
            </View>

            <View style={styles.inputContainer}>
                <Text style={styles.label}>Model</Text>
                <TextInput
                    style={styles.input}
                    placeholder="e.g. 320D, Hilux, 6120M"
                    value={propertyData.model}
                    onChangeText={(value) => handleInputChange('model', value)}
                />
            </View>

            <View style={styles.inputContainer}>
                <Text style={styles.label}>Year</Text>
                <TextInput
                    style={styles.input}
                    placeholder="e.g. 2023"
                    keyboardType="numeric"
                    maxLength={4}
                    value={propertyData.year}
                    onChangeText={(value) => handleInputChange('year', value)}
                />
            </View>

            <View style={styles.inputContainer}>
                <Text style={styles.label}>Condition</Text>
                <View style={styles.conditionContainer}>
                    {['excellent', 'good', 'fair'].map((cond) => (
                        <TouchableOpacity
                            key={cond}
                            style={[
                                styles.conditionChip,
                                propertyData.condition === cond && styles.conditionChipActive
                            ]}
                            onPress={() => handleInputChange('condition', cond)}
                        >
                            <Text style={[
                                styles.conditionText,
                                propertyData.condition === cond && styles.conditionTextActive
                            ]}>
                                {cond.charAt(0).toUpperCase() + cond.slice(1)}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* Driver Option Section */}
            <View style={styles.sectionSeparator} />
            <Text style={styles.sectionHeader}>Driver / Operator Option</Text>

            <TouchableOpacity
                style={[styles.driverToggle, propertyData.withDriver && styles.driverToggleActive]}
                onPress={() => handleInputChange('withDriver', !propertyData.withDriver)}
            >
                <View style={styles.driverToggleContent}>
                    <IconButton 
                        icon={propertyData.withDriver ? 'checkbox-marked' : 'checkbox-blank-outline'} 
                        size={24} 
                        iconColor={propertyData.withDriver ? '#FF9800' : '#999'}
                        style={{ margin: 0 }}
                    />
                    <View style={{ flex: 1, marginLeft: 10 }}>
                        <Text style={styles.driverToggleTitle}>Include Driver/Operator</Text>
                        <Text style={styles.driverToggleSubtitle}>Offer this equipment with a professional operator</Text>
                    </View>
                </View>
            </TouchableOpacity>

            {propertyData.withDriver && (
                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Driver Cost Per Day (ETB) <Text style={{ color: '#F44336' }}>*</Text></Text>
                    <TextInput
                        style={styles.input}
                        placeholder="0.00"
                        keyboardType="numeric"
                        value={propertyData.driverCostPerDay}
                        onChangeText={(value) => handleInputChange('driverCostPerDay', value)}
                    />
                    <Text style={styles.helperText}>Additional daily cost for driver/operator service</Text>
                </View>
            )}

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

            {/* Documents Section */}
            <View style={styles.sectionSeparator} />
            <Text style={styles.sectionHeader}>Equipment Documents</Text>
            <Text style={styles.helperText}>Upload ownership proof, registration, insurance, etc.</Text>
            
            <View style={styles.documentsContainer}>
                {propertyData.documents.map((uri, index) => (
                    <View key={index} style={styles.documentItem}>
                        <IconButton icon="file-document" size={24} iconColor="#FF9800" />
                        <Text style={styles.documentName}>Document {index + 1}</Text>
                        <TouchableOpacity onPress={() => removeDocument(index)}>
                            <IconButton icon="close-circle" size={20} iconColor="#F44336" />
                        </TouchableOpacity>
                    </View>
                ))}
                <TouchableOpacity style={styles.addDocumentBtn} onPress={pickDocument}>
                    <IconButton icon="file-plus" size={24} iconColor="#FF9800" />
                    <Text style={styles.addDocumentText}>Add Document</Text>
                </TouchableOpacity>
            </View>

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
                        style={{ marginLeft: 10, backgroundColor: '#FF9800', borderRadius: 20, padding: 5 }}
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
              title={loading ? (uploadProgress.total > 0 ? `Uploading ${uploadProgress.current}/${uploadProgress.total}...` : "Publishing Listing...") : "Publish Listing"} 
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
  addImageText: {
    fontSize: 10,
    color: '#FF9800',
    fontWeight: '600',
    marginTop: -5,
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
  coverBadge: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255, 152, 0, 0.9)',
    paddingVertical: 2,
    alignItems: 'center',
  },
  coverBadgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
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
    backgroundColor: '#FFF3E0',
    borderColor: '#FF9800',
  },
  typeText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  activeTypeText: {
    color: '#FF9800',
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
    backgroundColor: '#FF9800',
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

  // Condition chips
  conditionContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  conditionChip: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#F5F5F5',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    alignItems: 'center',
  },
  conditionChipActive: {
    backgroundColor: '#FFF8E0',
    borderColor: '#FF9800',
  },
  conditionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  conditionTextActive: {
    color: '#FF9800',
  },

  // Driver toggle
  driverToggle: {
    backgroundColor: '#F9F9F9',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    marginBottom: 16,
  },
  driverToggleActive: {
    backgroundColor: '#FFF8E0',
    borderColor: '#FF9800',
  },
  driverToggleContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  driverToggleTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  driverToggleSubtitle: {
    fontSize: 13,
    color: '#666',
  },

  // Documents
  documentsContainer: {
    marginTop: 10,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9F9F9',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  documentName: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
  },
  addDocumentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF8E0',
    borderRadius: 10,
    padding: 12,
    borderWidth: 2,
    borderColor: '#FF9800',
    borderStyle: 'dashed',
  },
  addDocumentText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF9800',
    marginLeft: 8,
  },

  submitButton: {
    marginTop: 10,
  },
});

export default AddPropertyScreen;
