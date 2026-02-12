# Navigation Setup Guide

## Add New Screens to Navigation

To integrate the 8 newly created screens into your app navigation, update your `MainAppNavigator.js` file:

```javascript
import MachineryListScreen from '../screens/machinery/MachineryListScreen';
import MachineryDetailsScreen from '../screens/machinery/MachineryDetailsScreen';
import AddMaintenanceScreen from '../screens/machinery/AddMaintenanceScreen';
import AddPerformanceScreen from '../screens/machinery/AddPerformanceScreen';
import ReportsScreen from '../screens/reports/ReportsScreen';
import PaymentHistoryReport from '../screens/reports/PaymentHistoryReport';
import PerformanceSheetReport from '../screens/reports/PerformanceSheetReport';
import WorkingHoursReport from '../screens/reports/WorkingHoursReport';

// Inside your Stack.Navigator:
<Stack.Screen 
  name="MachineryList" 
  component={MachineryListScreen}
  options={{ headerShown: false }}
/>
<Stack.Screen 
  name="MachineryDetails" 
  component={MachineryDetailsScreen}
  options={{ headerShown: false }}
/>
<Stack.Screen 
  name="AddMaintenance" 
  component={AddMaintenanceScreen}
  options={{ headerShown: false }}
/>
<Stack.Screen 
  name="AddPerformance" 
  component={AddPerformanceScreen}
  options={{ headerShown: false }}
/>
<Stack.Screen 
  name="Reports" 
  component={ReportsScreen}
  options={{ headerShown: false }}
/>
<Stack.Screen 
  name="PaymentHistoryReport" 
  component={PaymentHistoryReport}
  options={{ headerShown: false }}
/>
<Stack.Screen 
  name="PerformanceSheetReport" 
  component={PerformanceSheetReport}
  options={{ headerShown: false }}
/>
<Stack.Screen 
  name="WorkingHoursReport" 
  component={WorkingHoursReport}
  options={{ headerShown: false }}
/>
```

## Navigation Flow

### Machinery Management Flow
```
DashboardScreen
  → MachineryList (Browse equipment)
    → MachineryDetails (View details)
      → AddMaintenance (Record maintenance)
      → AddPerformance (Track performance)
```

### Reports Flow
```
DashboardScreen
  → Reports (Reports hub)
    → PaymentHistoryReport (Payment transactions)
    → PerformanceSheetReport (Performance metrics)
    → WorkingHoursReport (Usage tracking)
```

## Dashboard Integration

Add navigation buttons to your `DashboardScreen.js`:

```javascript
// Machinery Management Button
<TouchableOpacity
  style={styles.menuCard}
  onPress={() => navigation.navigate('MachineryList')}
>
  <MaterialCommunityIcons name="excavator" size={32} color="#FF9800" />
  <Text style={styles.menuTitle}>Machinery</Text>
  <Text style={styles.menuDescription}>Manage equipment</Text>
</TouchableOpacity>

// Reports Button
<TouchableOpacity
  style={styles.menuCard}
  onPress={() => navigation.navigate('Reports')}
>
  <MaterialCommunityIcons name="chart-line" size={32} color="#FF9800" />
  <Text style={styles.menuTitle}>Reports</Text>
  <Text style={styles.menuDescription}>View analytics</Text>
</TouchableOpacity>
```

## Testing Navigation

Test each navigation path:

1. **Machinery List**: Navigate from dashboard → MachineryList
2. **Equipment Details**: Tap any equipment card → MachineryDetails
3. **Add Maintenance**: From MachineryDetails → AddMaintenance
4. **Add Performance**: From MachineryDetails → AddPerformance
5. **Reports Hub**: Navigate from dashboard → Reports
6. **Payment Report**: From Reports → PaymentHistoryReport
7. **Performance Report**: From Reports → PerformanceSheetReport
8. **Working Hours**: From Reports → WorkingHoursReport

All screens include back buttons that use `navigation.goBack()`.
