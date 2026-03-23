import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { supabase } from '../api/supabase/client';
import { handleError, showSuccess } from '../utils/errorHandler';

/**
 * Image Upload Service
 * Handles image selection, compression, and upload to Supabase Storage
 */

/**
 * Request camera permissions
 */
export const requestCameraPermission = async () => {
  const { status } = await ImagePicker.requestCameraPermissionsAsync();
  if (status !== 'granted') {
    handleError('Camera permission is required to take photos');
    return false;
  }
  return true;
};

/**
 * Request media library permissions
 */
export const requestMediaLibraryPermission = async () => {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') {
    handleError('Media library permission is required to select photos');
    return false;
  }
  return true;
};

/**
 * Pick image from gallery
 */
export const pickImageFromGallery = async (options = {}) => {
  try {
    const hasPermission = await requestMediaLibraryPermission();
    if (!hasPermission) return null;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: options.aspect || [4, 3],
      quality: options.quality || 0.8,
      allowsMultipleSelection: options.multiple || false,
    });

    if (!result.canceled) {
      return result.assets[0];
    }
    return null;
  } catch (error) {
    handleError(error, 'Failed to pick image');
    return null;
  }
};

/**
 * Take photo with camera
 */
export const takePhoto = async (options = {}) => {
  try {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) return null;

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: options.aspect || [4, 3],
      quality: options.quality || 0.8,
    });

    if (!result.canceled) {
      return result.assets[0];
    }
    return null;
  } catch (error) {
    handleError(error, 'Failed to take photo');
    return null;
  }
};

/**
 * Compress image
 */
export const compressImage = async (uri, quality = 0.7) => {
  try {
    const manipResult = await ImagePicker.launchImageLibraryAsync({
      uri,
      quality,
    });
    return manipResult.uri;
  } catch (error) {
    console.error('Image compression failed:', error);
    return uri; // Return original if compression fails
  }
};

/**
 * Upload image to Supabase Storage
 */
export const uploadImage = async (imageUri, bucket = 'equipment-images', folder = '') => {
  try {
    if (!imageUri) {
      throw new Error('No image URI provided');
    }

    // Generate unique filename
    const timestamp = Date.now();
    const fileExt = imageUri.split('.').pop().split('?')[0]; // Remove query params if any
    const fileName = `${folder ? folder + '/' : ''}${timestamp}.${fileExt}`;

    let blob;

    if (Platform.OS === 'web') {
      // Web approach: Fetch blob directly
      const response = await fetch(imageUri);
      blob = await response.blob();
    } else {
      // Native approach: Read as base64 then convert to blob
      const base64 = await FileSystem.readAsStringAsync(imageUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      // Convert base64 to blob
      blob = base64ToBlob(base64, `image/${fileExt}`);
    }

    // Upload to Supabase
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, blob, {
        contentType: `image/${fileExt}`,
        upsert: false,
      });

    if (error) throw error;

    // Get public URL
    const { data: urlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(fileName);

    return {
      success: true,
      url: urlData.publicUrl,
      path: fileName,
    };
  } catch (error) {
    handleError(error, 'Failed to upload image');
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Upload multiple images
 */
export const uploadMultipleImages = async (imageUris, bucket = 'equipment-images', folder = '') => {
  try {
    const uploadPromises = imageUris.map(uri => uploadImage(uri, bucket, folder));
    const results = await Promise.all(uploadPromises);
    
    const successful = results.filter(r => r.success);
    const failed = results.filter(r => !r.success);

    if (successful.length > 0) {
      showSuccess(`${successful.length} image(s) uploaded successfully`);
    }

    if (failed.length > 0) {
      handleError(`${failed.length} image(s) failed to upload`);
    }

    return {
      successful,
      failed,
      urls: successful.map(r => r.url),
    };
  } catch (error) {
    handleError(error, 'Failed to upload images');
    return {
      successful: [],
      failed: imageUris,
      urls: [],
    };
  }
};

/**
 * Delete image from Supabase Storage
 */
export const deleteImage = async (imagePath, bucket = 'equipment-images') => {
  try {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([imagePath]);

    if (error) throw error;

    return { success: true };
  } catch (error) {
    handleError(error, 'Failed to delete image');
    return { success: false, error: error.message };
  }
};

/**
 * Helper: Convert base64 to blob
 */
const base64ToBlob = (base64, contentType = '') => {
  const byteCharacters = atob(base64);
  const byteArrays = [];

  for (let offset = 0; offset < byteCharacters.length; offset += 512) {
    const slice = byteCharacters.slice(offset, offset + 512);
    const byteNumbers = new Array(slice.length);
    
    for (let i = 0; i < slice.length; i++) {
      byteNumbers[i] = slice.charCodeAt(i);
    }
    
    const byteArray = new Uint8Array(byteNumbers);
    byteArrays.push(byteArray);
  }

  return new Blob(byteArrays, { type: contentType });
};

/**
 * Get image URL from Supabase Storage
 */
export const getImageUrl = (imagePath, bucket = 'equipment-images') => {
  if (!imagePath) return null;
  
  const { data } = supabase.storage
    .from(bucket)
    .getPublicUrl(imagePath);
  
  return data.publicUrl;
};

export default {
  pickImageFromGallery,
  takePhoto,
  uploadImage,
  uploadMultipleImages,
  deleteImage,
  getImageUrl,
  compressImage,
};
