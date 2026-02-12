import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../themes';

const ReportsScreen = () => {
  const navigation = useNavigation();

  const reports = [
    {
      id: 'payment-history',
      title: 'Payment History',
      description: 'View all payment transactions and revenue',
      icon: 'cash-multiple',
      color: '#4CAF50',
      screen: 'PaymentHistoryReport',
    },
    {
      id: 'performance-sheet',
      title: 'Performance Sheet',
      description: 'Equipment performance and efficiency metrics',
      icon: 'chart-line',
      color: '#2196F3',
      screen: 'PerformanceSheetReport',
    },
    {
      id: 'working-hours',
      title: 'Working Hours',
      description: 'Equipment usage and working hours tracking',
      icon: 'clock-outline',
      color: '#FF9800',
      screen: 'WorkingHoursReport',
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <LinearGradient colors={['#263238', '#37474F']} style={styles.headerGradient}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <MaterialCommunityIcons name="arrow-left" size={24} color="white" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Reports</Text>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      <ScrollView style={styles.scrollView}>
        <View style={styles.introCard}>
          <MaterialCommunityIcons name="file-chart" size={48} color="#FF9800" />
          <Text style={styles.introTitle}>Business Reports</Text>
          <Text style={styles.introText}>
            Access comprehensive reports to track your equipment rental business performance
          </Text>
        </View>

        <View style={styles.reportsContainer}>
          {reports.map((report) => (
            <TouchableOpacity
              key={report.id}
              style={styles.reportCard}
              onPress={() => navigation.navigate(report.screen)}
            >
              <View style={[styles.reportIcon, { backgroundColor: `${report.color}20` }]}>
                <MaterialCommunityIcons name={report.icon} size={32} color={report.color} />
              </View>
              <View style={styles.reportInfo}>
                <Text style={styles.reportTitle}>{report.title}</Text>
                <Text style={styles.reportDescription}>{report.description}</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={24} color={colors.gray} />
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.tipsCard}>
          <View style={styles.tipsHeader}>
            <MaterialCommunityIcons name="lightbulb-outline" size={24} color="#FF9800" />
            <Text style={styles.tipsTitle}>Report Tips</Text>
          </View>
          <View style={styles.tipItem}>
            <MaterialCommunityIcons name="check-circle" size={16} color="#4CAF50" />
            <Text style={styles.tipText}>Export reports to PDF or Excel for sharing</Text>
          </View>
          <View style={styles.tipItem}>
            <MaterialCommunityIcons name="check-circle" size={16} color="#4CAF50" />
            <Text style={styles.tipText}>Filter by date range for specific periods</Text>
          </View>
          <View style={styles.tipItem}>
            <MaterialCommunityIcons name="check-circle" size={16} color="#4CAF50" />
            <Text style={styles.tipText}>Use charts to visualize trends and patterns</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  header: { height: Platform.OS === 'ios' ? 100 : 80, ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1 }, android: { elevation: 4 } }) },
  headerGradient: { flex: 1, justifyContent: 'flex-end', paddingBottom: 10 },
  headerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: 'white' },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  scrollView: { flex: 1 },
  introCard: { backgroundColor: 'white', margin: 16, borderRadius: 12, padding: 24, alignItems: 'center', elevation: 2 },
  introTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', marginTop: 12, marginBottom: 8 },
  introText: { fontSize: 14, color: colors.gray, textAlign: 'center', lineHeight: 20 },
  reportsContainer: { paddingHorizontal: 16 },
  reportCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 12, elevation: 2 },
  reportIcon: { width: 56, height: 56, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  reportInfo: { flex: 1 },
  reportTitle: { fontSize: 16, fontWeight: '700', color: '#333', marginBottom: 4 },
  reportDescription: { fontSize: 13, color: colors.gray, lineHeight: 18 },
  tipsCard: { backgroundColor: 'white', margin: 16, borderRadius: 12, padding: 16, elevation: 2 },
  tipsHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 8 },
  tipsTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  tipItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 8 },
  tipText: { fontSize: 13, color: colors.gray, flex: 1 },
});

export default ReportsScreen;
