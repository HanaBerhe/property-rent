import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { useSelector, useDispatch } from 'react-redux';
import { supabase } from '../api/supabase/client';
import { updateProfile } from '../api/supabase/auth.service';
import { setUser } from '../store/slices/userSlice';
import { colors } from '../themes';

const DocumentUploadScreen = ({ navigation }) => {
  const { userInfo } = useSelector((state) => state.user);
  const dispatch = useDispatch();

  const [documents, setDocuments] = useState({
    businessLicense: null,
    tinCertificate: null,
    idCard: null,
    tradeLicense: null,
  });
  const [uploading, setUploading] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadExistingDocuments();
  }, []);

  const loadExistingDocuments = async () => {
    try {
      // Load document URLs from user profile
      const docs = {
        businessLicense: userInfo?.business_license_url || null,
        tinCertificate: userInfo?.tin_certificate_url || null,
        idCard: userInfo?.id_card_url || null,
        tradeLicense: userInfo?.trade_license_url || null,
      };
      setDocuments(docs);
    } catch (error) {
      console.error('Load documents error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const pickDocument = async (documentType) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/*', 'application/pdf'],
        copyToCacheDirectory: true,
      });

      if (result.type === 'success' || !result.canceled) {
        const file = result.assets ? result.assets[0] : result;
        await uploadDocument(documentType, file);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick document');
    }
  };

  const pickImage = async (documentType) => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please grant camera roll permissions');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled) {
        await uploadDocument(documentType, result.assets[0]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const uploadDocument = async (documentType, file) => {
    setUploading((prev) => ({ ...prev, [documentType]: true }));

    try {
      const fileExt = file.uri.split('.').pop();
      const fileName = `${userInfo.id}/${documentType}_${Date.now()}.${fileExt}`;
      const filePath = `documents/${fileName}`;

      // Convert file to blob for upload
      const response = await fetch(file.uri);
      const blob = await response.blob();

      // Upload to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('user-documents')
        .upload(filePath, blob, {
          contentType: file.mimeType || 'image/jpeg',
          upsert: true,
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('user-documents')
        .getPublicUrl(filePath);

      const publicUrl = urlData.publicUrl;

      // Update profile with document URL
      const fieldMap = {
        businessLicense: 'business_license_url',
        tinCertificate: 'tin_certificate_url',
        idCard: 'id_card_url',
        tradeLicense: 'trade_license_url',
      };

      const result = await updateProfile(userInfo.id, {
        [fieldMap[documentType]]: publicUrl,
      });

      if (result.success) {
        setDocuments((prev) => ({ ...prev, [documentType]: publicUrl }));
        dispatch(setUser({ ...userInfo, [fieldMap[documentType]]: publicUrl }));
        Alert.alert('Success', 'Document uploaded successfully');
      } else {
        throw new Error('Failed to update profile');
      }
    } catch (error) {
      console.error('Upload error:', error);
      Alert.alert('Error', 'Failed to upload document');
    } finally {
      setUploading((prev) => ({ ...prev, [documentType]: false }));
    }
  };

  const deleteDocument = async (documentType) => {
    Alert.alert(
      'Delete Document',
      'Are you sure you want to delete this document?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const fieldMap = {
                businessLicense: 'business_license_url',
                tinCertificate: 'tin_certificate_url',
                idCard: 'id_card_url',
                tradeLicense: 'trade_license_url',
              };

              const result = await updateProfile(userInfo.id, {
                [fieldMap[documentType]]: null,
              });

              if (result.success) {
                setDocuments((prev) => ({ ...prev, [documentType]: null }));
                dispatch(setUser({ ...userInfo, [fieldMap[documentType]]: null }));
                Alert.alert('Success', 'Document deleted');
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to delete document');
            }
          },
        },
      ]
    );
  };

  const renderDocumentCard = (title, documentType, icon, required = false) => {
    const hasDocument = documents[documentType];
    const isUploading = uploading[documentType];

    return (
      <View style={styles.documentCard}>
        <View style={styles.documentHeader}>
          <View style={styles.documentTitleRow}>
            <MaterialCommunityIcons name={icon} size={24} color={colors.primary} />
            <Text style={styles.documentTitle}>{title}</Text>
            {required && <Text style={styles.requiredBadge}>Required</Text>}
          </View>
          {hasDocument && (
            <MaterialCommunityIcons name="check-circle" size={24} color="#4CAF50" />
          )}
        </View>

        {hasDocument ? (
          <View style={styles.documentPreview}>
            {documents[documentType].includes('.pdf') ? (
              <View style={styles.pdfPreview}>
                <MaterialCommunityIcons name="file-pdf-box" size={48} color={colors.danger} />
                <Text style={styles.pdfText}>PDF Document</Text>
              </View>
            ) : (
              <Image source={{ uri: documents[documentType] }} style={styles.imagePreview} />
            )}
            <View style={styles.documentActions}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => pickImage(documentType)}
              >
                <MaterialCommunityIcons name="refresh" size={18} color={colors.primary} />
                <Text style={styles.actionButtonText}>Replace</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.deleteButton]}
                onPress={() => deleteDocument(documentType)}
              >
                <MaterialCommunityIcons name="delete" size={18} color={colors.danger} />
                <Text style={[styles.actionButtonText, { color: colors.danger }]}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.uploadSection}>
            {isUploading ? (
              <ActivityIndicator size="large" color={colors.primary} />
            ) : (
              <>
                <TouchableOpacity
                  style={styles.uploadButton}
                  onPress={() => pickImage(documentType)}
                >
                  <MaterialCommunityIcons name="image" size={24} color={colors.white} />
                  <Text style={styles.uploadButtonText}>Upload Image</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.uploadButton, styles.uploadButtonSecondary]}
                  onPress={() => pickDocument(documentType)}
                >
                  <MaterialCommunityIcons name="file-document" size={24} color={colors.primary} />
                  <Text style={[styles.uploadButtonText, { color: colors.primary }]}>
                    Upload PDF
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        )}
      </View>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.dark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Document Upload</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.infoCard}>
          <MaterialCommunityIcons name="information" size={24} color={colors.primary} />
          <Text style={styles.infoText}>
            Upload your business documents for verification. This helps build trust with customers.
          </Text>
        </View>

        {renderDocumentCard('Business License', 'businessLicense', 'certificate', true)}
        {renderDocumentCard('TIN Certificate', 'tinCertificate', 'file-certificate', true)}
        {renderDocumentCard('ID Card', 'idCard', 'card-account-details', false)}
        {renderDocumentCard('Trade License', 'tradeLicense', 'license', false)}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: colors.dark },
  content: { flex: 1, padding: 20 },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,152,0,0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,152,0,0.2)',
  },
  infoText: { flex: 1, marginLeft: 12, fontSize: 14, color: colors.dark, lineHeight: 20 },
  documentCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  documentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  documentTitleRow: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  documentTitle: { fontSize: 16, fontWeight: 'bold', color: colors.dark, marginLeft: 12 },
  requiredBadge: {
    fontSize: 11,
    fontWeight: 'bold',
    color: colors.danger,
    backgroundColor: 'rgba(255,0,0,0.1)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  uploadSection: { alignItems: 'center', paddingVertical: 20 },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 24,
    marginBottom: 12,
    width: '100%',
  },
  uploadButtonSecondary: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: colors.primary,
  },
  uploadButtonText: { fontSize: 16, fontWeight: 'bold', color: colors.white, marginLeft: 8 },
  documentPreview: { marginTop: 8 },
  imagePreview: { width: '100%', height: 200, borderRadius: 8, marginBottom: 12 },
  pdfPreview: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    marginBottom: 12,
  },
  pdfText: { fontSize: 14, color: colors.gray, marginTop: 8 },
  documentActions: { flexDirection: 'row', justifyContent: 'space-between' },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(255,152,0,0.1)',
    marginHorizontal: 4,
  },
  deleteButton: { backgroundColor: 'rgba(255,0,0,0.1)' },
  actionButtonText: { fontSize: 14, fontWeight: '600', color: colors.primary, marginLeft: 6 },
});

export default DocumentUploadScreen;
