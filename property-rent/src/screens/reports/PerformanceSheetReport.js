import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  FlatList,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { IconButton } from 'react-native-paper';
import colors from '../../themes/colors';
import { generatePerformanceSheet } from '../../services/reportService';

const PerformanceSheetReport = () => {
  const navigation = useNavigation();
  const { machinery } = useSelector(state => state.machinery);
  const [selectedPeriod, setSelectedPeriod] = useState('');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleGenerateReport = () => {
    if (!selectedPeriod) {
      alert('Please enter a period (YYYY-MM)');
      return;
    }

    setLoading(true);
    try {
      const report = generatePerformanceSheet(machinery, selectedPeriod);
      setReportData(report);
    } catch (error) {
      console.error('Error generating report:', error);
      alert('Error generating report');
    } finally {
      setLoading(false);
    }
  };

  const renderMachineryPerformance = ({ item }) => (
    <View style={styles.machineryCard}>
      <View style={styles.machineryHeader}>
        <Text style={styles.machineryTitle}>{item.machineryType}</Text>
        <Text style={styles.totalHours}>{item.totalHours} hours</Text>
      </View>
      
      <View style={styles.machineryDetails}>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Plate Number:</Text> {item.plateNumber}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Engine Number:</Text> {item.engineNumber}
        </Text>
      </View>
      
      {item.records.length > 0 && (
        <View style={styles.recordsContainer}>
          <Text style={styles.sectionTitle}>Daily Records</Text>
          {item.records.map((record, index) => (
            <View key={index} style={styles.recordItem}>
              <Text style={styles.recordDate}>{record.date}</Text>
              <Text style={styles.recordHours}>{record.hours || 0} hours</Text>
              {record.notes && (
                <Text style={styles.recordNotes}>{record.notes}</Text>
              )}
              {record.breakdown && (
                <Text style={styles.breakdownTag}>Breakdown</Text>
              )}
            </View>
          ))}
        </View>
      )}
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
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
        <Text style={styles.headerTitle}>Performance Sheet Report</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Period Selection */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Select Period</Text>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Period (YYYY-MM) *</Text>
          <TextInput
            style={styles.input}
            value={selectedPeriod}
            onChangeText={setSelectedPeriod}
            placeholder="Enter period (e.g., 2023-05)"
          />
        </View>
        
        <TouchableOpacity 
          style={styles.generateButton}
          onPress={handleGenerateReport}
          disabled={loading}
        >
          <Text style={styles.generateButtonText}>
            {loading ? 'Generating...' : 'Generate Report'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Report Data */}
      {reportData && (
        <View style={styles.section}>
          <View style={styles.reportHeader}>
            <Text style={styles.reportTitle}>{reportData.reportType}</Text>
            <Text style={styles.reportDate}>
              Generated: {new Date(reportData.generatedAt).toLocaleString()}
            </Text>
          </View>
          
          <FlatList
            data={reportData.data}
            renderItem={renderMachineryPerformance}
            keyExtractor={(item, index) => index.toString()}
            contentContainerStyle={styles.listContainer}
          />
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: colors.primary,
  },
  backButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.white,
  },
  placeholder: {
    width: 40,
  },
  section: {
    backgroundColor: colors.white,
    margin: 15,
    borderRadius: 10,
    padding: 15,
    elevation: 2,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 15,
  },
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fafafa',
  },
  generateButton: {
    backgroundColor: colors.primary,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  generateButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  reportTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  reportDate: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  listContainer: {
    paddingBottom: 10,
  },
  machineryCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
  },
  machineryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  machineryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },
  totalHours: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: 'bold',
  },
  machineryDetails: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 10,
    marginBottom: 10,
  },
  detailText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 3,
  },
  detailLabel: {
    fontWeight: 'bold',
    color: colors.text,
  },
  recordsContainer: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 10,
  },
  recordItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  recordDate: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.text,
  },
  recordHours: {
    fontSize: 14,
    color: colors.primary,
  },
  recordNotes: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 3,
  },
  breakdownTag: {
    alignSelf: 'flex-start',
    backgroundColor: '#E17055',
    color: colors.white,
    fontSize: 10,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginTop: 5,
  },
});

export default PerformanceSheetReport;