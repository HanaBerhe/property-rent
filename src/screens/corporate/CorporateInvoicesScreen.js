import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { format } from 'date-fns';

import { getCorporateAccount, generateMonthlyInvoice } from '../../api/supabase/corporate.service';

const CorporateInvoicesScreen = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector((state) => state.user);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [corporateAccount, setCorporateAccount] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      // Load corporate account
      const accountResult = await getCorporateAccount(userInfo.id);
      if (accountResult.success) {
        setCorporateAccount(accountResult.account);
        
        // Generate invoices for last 6 months
        await generateInvoices(accountResult.account.id);
      }
    } catch (error) {
      console.error('Load data error:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateInvoices = async (accountId) => {
    const generatedInvoices = [];
    const currentDate = new Date();
    
    // Generate invoices for last 6 months
    for (let i = 0; i < 6; i++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const month = date.getMonth() + 1;
      const year = date.getFullYear();
      
      const result = await generateMonthlyInvoice(accountId, month, year);
      if (result.success) {
        generatedInvoices.push(result.invoice);
      }
    }
    
    setInvoices(generatedInvoices);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleDownloadInvoice = (invoice) => {
    Alert.alert(
      'Download Invoice',
      `Download invoice for ${invoice.period}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Download', 
          onPress: () => {
            // In a real app, this would generate and download a PDF
            Alert.alert('Success', 'Invoice downloaded successfully');
          }
        }
      ]
    );
  };

  const renderInvoiceItem = ({ item }) => (
    <TouchableOpacity
      style={styles.invoiceCard}
      onPress={() => setSelectedPeriod(selectedPeriod === item.period ? null : item.period)}
    >
      <View style={styles.invoiceHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.invoicePeriod}>{item.period}</Text>
          <Text style={styles.invoiceCompany}>{item.companyName}</Text>
        </View>
        <View style={styles.invoiceAmountContainer}>
          <Text style={styles.invoiceAmount}>{item.totalAmount.toFixed(2)} ETB</Text>
          {item.outstandingAmount > 0 && (
            <View style={styles.outstandingBadge}>
              <Text style={styles.outstandingText}>
                {item.outstandingAmount.toFixed(2)} ETB due
              </Text>
            </View>
          )}
        </View>
      </View>

      {selectedPeriod === item.period && (
        <View style={styles.invoiceDetails}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Total Bookings:</Text>
            <Text style={styles.detailValue}>{item.totalBookings}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Total Amount:</Text>
            <Text style={styles.detailValue}>{item.totalAmount.toFixed(2)} ETB</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Paid:</Text>
            <Text style={[styles.detailValue, { color: '#4CAF50' }]}>
              {item.paidAmount.toFixed(2)} ETB
            </Text>
          </View>
          <View style={[styles.detailRow, styles.detailRowHighlight]}>
            <Text style={styles.detailLabelBold}>Outstanding:</Text>
            <Text style={[styles.detailValueBold, { color: '#F44336' }]}>
              {item.outstandingAmount.toFixed(2)} ETB
            </Text>
          </View>

          <View style={styles.invoiceActions}>
            <TouchableOpacity
              style={styles.downloadButton}
              onPress={() => handleDownloadInvoice(item)}
            >
              <MaterialCommunityIcons name="download" size={20} color="white" />
              <Text style={styles.downloadButtonText}>Download PDF</Text>
            </TouchableOpacity>
          </View>

          {/* Booking List */}
          {item.bookings && item.bookings.length > 0 && (
            <View style={styles.bookingsSection}>
              <Text style={styles.bookingsSectionTitle}>Bookings</Text>
              {item.bookings.map((booking, index) => (
                <View key={index} style={styles.bookingItem}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.bookingEquipment}>{booking.equipment}</Text>
                    <Text style={styles.bookingDates}>
                      {format(new Date(booking.startDate), 'MMM dd')} - {format(new Date(booking.endDate), 'MMM dd')}
                    </Text>
                  </View>
                  <Text style={styles.bookingAmount}>{booking.amount} ETB</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF9800" />
        <Text style={styles.loadingText}>Loading invoices...</Text>
      </View>
    );
  }

  if (!corporateAccount) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <LinearGradient colors={['#263238', '#37474F']} style={styles.headerGradient}>
            <View style={styles.headerContent}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <MaterialCommunityIcons name="arrow-left" size={24} color="white" />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Invoices</Text>
              <View style={{ width: 40 }} />
            </View>
          </LinearGradient>
        </View>

        <View style={styles.noCorporateContainer}>
          <MaterialCommunityIcons name="file-document-outline" size={64} color="#CCC" />
          <Text style={styles.noCorporateTitle}>No Corporate Account</Text>
          <Text style={styles.noCorporateSubtitle}>
            Register for a corporate account to access invoices
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <LinearGradient colors={['#263238', '#37474F']} style={styles.headerGradient}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <MaterialCommunityIcons name="arrow-left" size={24} color="white" />
            </TouchableOpacity>
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>Monthly Invoices</Text>
              <Text style={styles.headerSubtitle}>{corporateAccount.company_name}</Text>
            </View>
            <TouchableOpacity onPress={onRefresh}>
              <MaterialCommunityIcons name="refresh" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </View>

      <FlatList
        data={invoices}
        keyExtractor={(item) => item.period}
        renderItem={renderInvoiceItem}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF9800']} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="file-document-outline" size={64} color="#CCC" />
            <Text style={styles.emptyTitle}>No Invoices</Text>
            <Text style={styles.emptySubtitle}>Your invoices will appear here</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F7F7',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  header: {
    height: Platform.OS === 'ios' ? 100 : 80,
    zIndex: 10,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 2 },
      android: { elevation: 4 },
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
  listContent: {
    padding: 16,
  },
  invoiceCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4 },
      android: { elevation: 2 },
    }),
  },
  invoiceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  invoicePeriod: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  invoiceCompany: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  invoiceAmountContainer: {
    alignItems: 'flex-end',
  },
  invoiceAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FF9800',
  },
  outstandingBadge: {
    backgroundColor: '#FFEBEE',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 4,
  },
  outstandingText: {
    fontSize: 11,
    color: '#F44336',
    fontWeight: '700',
  },
  invoiceDetails: {
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    marginTop: 16,
    paddingTop: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  detailRowHighlight: {
    borderTopWidth: 2,
    borderTopColor: '#F0F0F0',
    paddingTop: 12,
    marginTop: 8,
  },
  detailLabelBold: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  detailValueBold: {
    fontSize: 18,
    fontWeight: '700',
  },
  invoiceActions: {
    marginTop: 16,
  },
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2196F3',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  downloadButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '700',
  },
  bookingsSection: {
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 16,
  },
  bookingsSectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  bookingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F9F9F9',
  },
  bookingEquipment: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  bookingDates: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  bookingAmount: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FF9800',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  noCorporateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  noCorporateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
  },
  noCorporateSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
  },
});

export default CorporateInvoicesScreen;
