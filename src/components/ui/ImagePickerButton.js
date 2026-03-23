import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { pickImageFromGallery, takePhoto, uploadImage } from '../../services/imageUpload.service';
import { colors, typography, spacing } from '../../themes';

const ImagePickerButton = ({
  onImageSelected,
  onUploadComplete,
  bucket = 'equipment-images',
  folder = '',
  multiple = false,
  style,
}) => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [uploading, setUploading] = useState(false);

  const showImageOptions = () => {
    Alert.alert(
      'Select Image',
      'Choose an option',
      [
        {
          text: 'Take Photo',
          onPress: handleTakePhoto,
        },
        {
          text: 'Choose from Gallery',
          onPress: handlePickImage,
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]
    );
  };

  const handlePickImage = async () => {
    const image = await pickImageFromGallery({ multiple });
    if (image) {
      setSelectedImage(image);
      if (onImageSelected) {
        onImageSelected(image);
      }
      await handleUpload(image.uri);
    }
  };

  const handleTakePhoto = async () => {
    const image = await takePhoto();
    if (image) {
      setSelectedImage(image);
      if (onImageSelected) {
        onImageSelected(image);
      }
      await handleUpload(image.uri);
    }
  };

  const handleUpload = async (uri) => {
    setUploading(true);
    const result = await uploadImage(uri, bucket, folder);
    setUploading(false);

    if (result.success && onUploadComplete) {
      onUploadComplete(result);
    }
  };

  return (
    <TouchableOpacity
      style={[styles.container, style]}
      onPress={showImageOptions}
      disabled={uploading}
    >
      {uploading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Uploading...</Text>
        </View>
      ) : selectedImage ? (
        <Image source={{ uri: selectedImage.uri }} style={styles.image} />
      ) : (
        <View style={styles.placeholder}>
          <Text style={styles.placeholderIcon}>📷</Text>
          <Text style={styles.placeholderText}>Add Photo</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.lightGray,
    borderStyle: 'dashed',
    overflow: 'hidden',
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  placeholderIcon: {
    fontSize: 48,
    marginBottom: spacing.sm,
  },
  placeholderText: {
    fontSize: typography.fontSize.md,
    color: colors.gray,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  loadingText: {
    marginTop: spacing.sm,
    fontSize: typography.fontSize.sm,
    color: colors.gray,
  },
});

export default ImagePickerButton;
