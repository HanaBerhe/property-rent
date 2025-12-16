import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { IconButton } from 'react-native-paper';
import colors from '../../themes/colors';
import { generateMachineryWorkingHoursReport } from '../../services/reportService';

const WorkingHoursReport = () => {
  const navigation = useNavigation();
  const { machinery } = useSelector(state => state.machinery);
  const [reportData, setReportData] = useState(null);

  useEffect(() => {
    const report = generateMachineryWorkingHoursReport(machinery);
    setReportData(report);
  }, [machinery]);

  const renderMachineryItem = ({ item }) => (
    <View style={styles.machineryCard}>
      <View style={styles.machineryHeader}>
        <Text style={styles.machineryTitle}>{item.machineryType}</Text>
      </View>
      
      <View style={styles.machineryDetails}>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Plate Number:</Text> {item.plateNumber}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Engine Number:</Text> {item.engineNumber}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Total Hours:</Text> {item.totalHours}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Average Hours/Day:</Text> {item.averageHoursPerDay}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Total Days:</Text> {item.totalDays}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Last Updated:</Text> {item.lastUpdated}
        </Text>
      </View>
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
        <Text style={styles.headerTitle}>Machinery Working Hours Report</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Report Info */}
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
            renderItem={renderMachineryItem}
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
  machineryDetails: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 10,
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
});

export default WorkingHoursReport;