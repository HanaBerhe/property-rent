import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { IconButton } from 'react-native-paper';
import colors from '../../themes/colors';
import StatusBadge from '../../components/ui/StatusBadge';
import CustomButton from '../../components/ui/CustomButton';

const BookingsScreen = () => {
  const navigation = useNavigation();
  const { bookings } = useSelector(state => state.bookings);

  const formatCurrency = (amount) => {
    return `$${amount}`;
  };

  return (
    <ScrollView style={styles.container}>
      {/* Back Button */}
      <TouchableOpacity 
        style={styles.backButton}
        onPress={() => navigation.navigate('Hero')}
      >
        <IconButton 
          icon="arrow-left" 
          size={24} 
          iconColor={colors.white} 
        />
      </TouchableOpacity>
      
      {/* Bookings Header */}
      <Text style={styles.sectionTitle}>My Bookings</Text>
      
      {/* Bookings Table */}
      <View style={styles.bookingsContainer}>
        <View style={styles.tableHeader}>
          <Text style={[styles.tableHeaderText, styles.propertyColumn]}>Property</Text>
          <Text style={[styles.tableHeaderText, styles.ownerColumn]}>Owner</Text>
          <Text style={[styles.tableHeaderText, styles.datesColumn]}>Dates</Text>
          <Text style={[styles.tableHeaderText, styles.costColumn]}>Cost</Text>
          <Text style={[styles.tableHeaderText, styles.statusColumn]}>Status</Text>
          <Text style={[styles.tableHeaderText, styles.actionsColumn]}>Actions</Text>
        </View>
        
        {bookings.map(booking => (
          <View key={booking.id} style={styles.tableRow}>
            <Text style={[styles.tableCell, styles.propertyColumn]}>{booking.property}</Text>
            <Text style={[styles.tableCell, styles.ownerColumn]}>{booking.owner}</Text>
            <Text style={[styles.tableCell, styles.datesColumn]}>{booking.dates}</Text>
            <Text style={[styles.tableCell, styles.costColumn]}>{formatCurrency(booking.totalCost)}</Text>
            <View style={[styles.tableCell, styles.statusColumn]}>
              <StatusBadge status={booking.status} />
            </View>
            <View style={[styles.tableCell, styles.actionsColumn]}>
              <CustomButton 
                title="View" 
                onPress={() => console.log('Viewing booking:', booking.id)}
                variant="secondary"
                style={styles.actionButton}
              />
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    marginTop: 70,
    padding: 20,
  },
  backButton: {
    position: 'absolute',
    top: 20,
    left: 20,
    backgroundColor: colors.primary,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    elevation: 5,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginVertical: 20,
  },
  bookingsContainer: {
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 15,
    elevation: 5,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 10,
    marginBottom: 10,
  },
  tableHeaderText: {
    fontWeight: 'bold',
    color: colors.text,
    fontSize: 14,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingVertical: 15,
  },
  tableCell: {
    color: colors.text,
    fontSize: 14,
  },
  propertyColumn: {
    flex: 2,
  },
  ownerColumn: {
    flex: 1.5,
  },
  datesColumn: {
    flex: 1.5,
  },
  costColumn: {
    flex: 1,
  },
  statusColumn: {
    flex: 1,
    justifyContent: 'center',
  },
  actionsColumn: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  actionButton: {
    minWidth: 60,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
});

export default BookingsScreen;