import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { IconButton } from 'react-native-paper';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';

// Import screens
import HeroScreen from '../screens/HeroScreen';
import DashboardScreen from '../screens/main/DashboardScreen';
import BookingsScreen from '../screens/main/BookingsScreen';
import VendorBookingsScreen from '../screens/main/VendorBookingsScreen';
import PropertiesScreen from '../screens/main/PropertiesScreen';
import PropertyDetailsScreen from '../screens/main/PropertyDetailsScreen';
import AddPropertyScreen from '../screens/main/AddPropertyScreen';
import EditPropertyScreen from '../screens/main/EditPropertyScreen';
import ListingSuccessScreen from '../screens/main/ListingSuccessScreen';
import ProfileScreen from '../screens/ProfileScreen';
import EquipmentBrowseScreen from '../screens/EquipmentBrowseScreen';
import EquipmentDetailsScreen from '../screens/EquipmentDetailsScreen';
import BookingRequestScreen from '../screens/BookingRequestScreen';
import BookingDetailsScreen from '../screens/BookingDetailsScreen';
import PaymentScreen from '../screens/PaymentScreen';
import ContractListScreen from '../screens/contracts/ContractListScreen';
import ContractDetailsScreen from '../screens/contracts/ContractDetailsScreen';
import CreateContractScreen from '../screens/contracts/CreateContractScreen';
import PaymentListScreen from '../screens/payments/PaymentListScreen';
import PaymentDetailsScreen from '../screens/payments/PaymentDetailsScreen';
import MachineryListScreen from '../screens/machinery/MachineryListScreen';
import MachineryDetailsScreen from '../screens/machinery/MachineryDetailsScreen';
import AddPerformanceScreen from '../screens/machinery/AddPerformanceScreen';
import AddMaintenanceScreen from '../screens/machinery/AddMaintenanceScreen';
import InsuranceListScreen from '../screens/insurance/InsuranceListScreen';
import InsuranceDetailsScreen from '../screens/insurance/InsuranceDetailsScreen';
import AddClaimScreen from '../screens/insurance/AddClaimScreen';
import DisputesListScreen from '../screens/disputes/DisputesListScreen';
import DisputeDetailsScreen from '../screens/disputes/DisputeDetailsScreen';
import AdminDisputesScreen from '../screens/disputes/AdminDisputesScreen';
import NotificationsListScreen from '../screens/notifications/NotificationsListScreen';
import ConversationsListScreen from '../screens/messages/ConversationsListScreen';
import ChatScreen from '../screens/messages/ChatScreen';
import AuditLogScreen from '../screens/audit/AuditLogScreen';
import ReportsScreen from '../screens/reports/ReportsScreen';
import PerformanceSheetReport from '../screens/reports/PerformanceSheetReport';
import PaymentHistoryReport from '../screens/reports/PaymentHistoryReport';
import WorkingHoursReport from '../screens/reports/WorkingHoursReport';
import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen';
import UserManagementScreen from '../screens/admin/UserManagementScreen';
import AdminGuideScreen from '../screens/admin/AdminGuideScreen';
import EquipmentVerificationScreen from '../screens/admin/EquipmentVerificationScreen';
import CategoryManagementScreen from '../screens/admin/CategoryManagementScreen';
import PaymentOversightScreen from '../screens/admin/PaymentOversightScreen';
import ComplianceControlScreen from '../screens/admin/ComplianceControlScreen';
import AnalyticsDashboardScreen from '../screens/admin/AnalyticsDashboardScreen';
import CorporateRegistrationScreen from '../screens/corporate/CorporateRegistrationScreen';
import BulkRentalScreen from '../screens/corporate/BulkRentalScreen';
import CorporateDashboardScreen from '../screens/corporate/CorporateDashboardScreen';
import CorporateInvoicesScreen from '../screens/corporate/CorporateInvoicesScreen';

// Import role utility functions
import { isAdmin, isLessee, isLessor } from '../utils/roleUtils';

// Create navigators
const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Home Stack (combines Hero and Properties)
function HomeStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="Home" 
        component={EquipmentBrowseScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="EquipmentDetails" 
        component={EquipmentDetailsScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="BookingRequest" 
        component={BookingRequestScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="BookingDetails" 
        component={BookingDetailsScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="Payment" 
        component={PaymentScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="Properties" 
        component={PropertiesScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="PropertyDetails" 
        component={PropertyDetailsScreen} 
        options={{ headerShown: false }} 
      />
    </Stack.Navigator>
  );
}

// Properties Stack (Direct access to Properties)
function PropertiesStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="Properties" 
        component={PropertiesScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="PropertyDetails" 
        component={PropertyDetailsScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="EditProperty" 
        component={EditPropertyScreen} 
        options={{ headerShown: false }} 
      />
    </Stack.Navigator>
  );
}

// Add Property Stack
function AddPropertyStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="AddProperty" 
        component={AddPropertyScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="ListingSuccess" 
        component={ListingSuccessScreen} 
        options={{ headerShown: false, gestureEnabled: false }} 
      />
    </Stack.Navigator>
  );
}

// Profile Stack
function ProfileStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="AuditLog" 
        component={AuditLogScreen} 
        options={{ headerShown: false }} 
      />
    </Stack.Navigator>
  );
}

// Contracts Stack
function ContractsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="ContractList" 
        component={ContractListScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="ContractDetails" 
        component={ContractDetailsScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="CreateContract" 
        component={CreateContractScreen} 
        options={{ headerShown: false }} 
      />
    </Stack.Navigator>
  );
}

// Payments Stack
function PaymentsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="PaymentList" 
        component={PaymentListScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="PaymentDetails" 
        component={PaymentDetailsScreen} 
        options={{ headerShown: false }} 
      />
    </Stack.Navigator>
  );
}

// Machinery Stack
function MachineryStack() {
  return (
    <Stack.Navigator>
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
        name="AddPerformance" 
        component={AddPerformanceScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="AddMaintenance" 
        component={AddMaintenanceScreen} 
        options={{ headerShown: false }} 
      />
    </Stack.Navigator>
  );
}

// Insurance Stack
function InsuranceStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="InsuranceList" 
        component={InsuranceListScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="InsuranceDetails" 
        component={InsuranceDetailsScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="AddClaim" 
        component={AddClaimScreen} 
        options={{ headerShown: false }} 
      />
    </Stack.Navigator>
  );
}

// Disputes Stack
function DisputesStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="DisputesList" 
        component={DisputesListScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="DisputeDetails" 
        component={DisputeDetailsScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="AdminDisputes" 
        component={AdminDisputesScreen} 
        options={{ headerShown: false }} 
      />
    </Stack.Navigator>
  );
}

// Notifications Stack
function NotificationsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="NotificationsList" 
        component={NotificationsListScreen} 
        options={{ headerShown: false }} 
      />
    </Stack.Navigator>
  );
}

// Messages Stack
function MessagesStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="ConversationsList" 
        component={ConversationsListScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="ChatScreen" 
        component={ChatScreen} 
        options={{ 
          headerShown: true,
          headerBackTitle: 'Back',
        }} 
      />
    </Stack.Navigator>
  );
}

// Reports Stack
function ReportsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="Reports" 
        component={ReportsScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="PerformanceSheetReport" 
        component={PerformanceSheetReport} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="PaymentHistoryReport" 
        component={PaymentHistoryReport} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="WorkingHoursReport" 
        component={WorkingHoursReport} 
        options={{ headerShown: false }} 
      />
    </Stack.Navigator>
  );
}

// Admin Dashboard Stack
function AdminDashboardStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="AdminDashboard" 
        component={AdminDashboardScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="AdminGuide" 
        component={AdminGuideScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="UserManagement" 
        component={UserManagementScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="AuditLog" 
        component={AuditLogScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="AdminDisputes" 
        component={AdminDisputesScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="EquipmentVerification" 
        component={EquipmentVerificationScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="CategoryManagement" 
        component={CategoryManagementScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="PaymentOversight" 
        component={PaymentOversightScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="ComplianceControl" 
        component={ComplianceControlScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="AnalyticsDashboard" 
        component={AnalyticsDashboardScreen} 
        options={{ headerShown: false }} 
      />
    </Stack.Navigator>
  );
}

// User Management Stack
function UserManagementStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="UserManagement" 
        component={UserManagementScreen} 
        options={{ headerShown: false }} 
      />
    </Stack.Navigator>
  );
}

// Dashboard Stack (for customers/vendors)
function DashboardStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="Dashboard" 
        component={DashboardScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="Bookings" 
        component={BookingsScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="VendorBookings" 
        component={VendorBookingsScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="BookingDetails" 
        component={BookingDetailsScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="Payment" 
        component={PaymentScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="Contracts" 
        component={ContractListScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="ContractDetails" 
        component={ContractDetailsScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="CreateContract" 
        component={CreateContractScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="Insurance" 
        component={InsuranceListScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="InsuranceDetails" 
        component={InsuranceDetailsScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="AddClaim" 
        component={AddClaimScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="Disputes" 
        component={DisputesListScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="DisputeDetails" 
        component={DisputeDetailsScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="Machinery" 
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
      <Stack.Screen 
        name="Payments" 
        component={PaymentListScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="PaymentDetails" 
        component={PaymentDetailsScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="Notifications" 
        component={NotificationsListScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="CorporateRegistration" 
        component={CorporateRegistrationScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="BulkRental" 
        component={BulkRentalScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="CorporateDashboard" 
        component={CorporateDashboardScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="CorporateInvoices" 
        component={CorporateInvoicesScreen} 
        options={{ headerShown: false }} 
      />
    </Stack.Navigator>
  );
}

// Customer (Lessee) Tab Navigator
function CustomerTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          
          if (route.name === 'DashboardTab') {
            iconName = 'view-dashboard';
          } else if (route.name === 'HomeTab') {
            iconName = 'home';
          } else if (route.name === 'AddPropertyTab') {
            iconName = 'plus-circle';
          } else if (route.name === 'PropertiesTab') {
            iconName = 'view-list';
          } else if (route.name === 'ProfileTab') {
            iconName = 'account';
          } else if (route.name === 'MessagesTab') {
            iconName = 'message';
          }
          
          return (
            <IconButton
              icon={iconName}
              size={size}
              iconColor={color}
            />
          );
        },
        tabBarActiveTintColor: '#FF9800',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
        tabBarStyle: {
          backgroundColor: 'white',
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        tabBarItemStyle: {
          paddingBottom: 5,
          paddingTop: 5,
        }
      })}
    >
      <Tab.Screen 
        name="DashboardTab" 
        component={DashboardStack} 
        options={{ 
          title: 'Dashboard',
          tabBarTestID: 'dashboard-tab'
        }} 
      />
      <Tab.Screen 
        name="HomeTab" 
        component={HomeStack} 
        options={{ 
          title: 'Browse',
          tabBarTestID: 'home-tab'
        }} 
      />
      <Tab.Screen 
        name="AddPropertyTab" 
        component={AddPropertyStack} 
        options={{ 
          title: 'Add',
          tabBarTestID: 'add-property-tab'
        }} 
      />
      <Tab.Screen 
        name="PropertiesTab" 
        component={PropertiesStack} 
        options={{ 
          title: 'Properties',
          tabBarTestID: 'properties-tab'
        }} 
      />
      <Tab.Screen 
        name="ProfileTab" 
        component={ProfileStack} 
        options={{ 
          title: 'Profile',
          tabBarTestID: 'profile-tab'
        }} 
      />
      <Tab.Screen 
        name="MessagesTab" 
        component={MessagesStack} 
        options={{ 
          title: 'Messages',
          tabBarTestID: 'messages-tab'
        }} 
      />
    </Tab.Navigator>
  );
}

// Admin Tab Navigator - Simplified for admin-only functionality
function AdminTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          
          if (route.name === 'AdminDashboardTab') {
            iconName = 'view-dashboard';
          } else if (route.name === 'PropertiesTab') {
            iconName = 'view-list';
          } else if (route.name === 'ProfileTab') {
            iconName = 'account';
          } else if (route.name === 'ContractsTab') {
            iconName = 'file-document';
          } else if (route.name === 'PaymentsTab') {
            iconName = 'currency-usd';
          } else if (route.name === 'MachineryTab') {
            iconName = 'tools';
          } else if (route.name === 'NotificationsTab') {
            iconName = 'bell';
          } else if (route.name === 'MessagesTab') {
            iconName = 'message';
          } else if (route.name === 'ReportsTab') {
            iconName = 'chart-bar';
          }
          
          return (
            <IconButton
              icon={iconName}
              size={size}
              iconColor={color}
            />
          );
        },
        tabBarActiveTintColor: '#FF9800',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
        tabBarStyle: {
          backgroundColor: 'white',
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        tabBarItemStyle: {
          paddingBottom: 5,
          paddingTop: 5,
        }
      })}
    >
      <Tab.Screen 
        name="AdminDashboardTab" 
        component={AdminDashboardStack} 
        options={{ 
          title: 'Dashboard',
          tabBarTestID: 'dashboard-tab'
        }} 
      />
      <Tab.Screen 
        name="PropertiesTab" 
        component={PropertiesStack} 
        options={{ 
          title: 'Properties',
          tabBarTestID: 'properties-tab'
        }} 
      />
      <Tab.Screen 
        name="ProfileTab" 
        component={ProfileStack} 
        options={{ 
          title: 'Profile',
          tabBarTestID: 'profile-tab'
        }} 
      />
      <Tab.Screen 
        name="ContractsTab" 
        component={ContractsStack} 
        options={{ 
          title: 'Contracts',
          tabBarTestID: 'contracts-tab'
        }} 
      />
      <Tab.Screen 
        name="PaymentsTab" 
        component={PaymentsStack} 
        options={{ 
          title: 'Payments',
          tabBarTestID: 'payments-tab'
        }} 
      />
      <Tab.Screen 
        name="MachineryTab" 
        component={MachineryStack} 
        options={{ 
          title: 'Machinery',
          tabBarTestID: 'machinery-tab'
        }} 
      />
      <Tab.Screen 
        name="NotificationsTab" 
        component={NotificationsStack} 
        options={{ 
          title: 'Notifications',
          tabBarTestID: 'notifications-tab'
        }} 
      />
      <Tab.Screen 
        name="MessagesTab" 
        component={MessagesStack} 
        options={{ 
          title: 'Messages',
          tabBarTestID: 'messages-tab'
        }} 
      />
      <Tab.Screen 
        name="ReportsTab" 
        component={ReportsStack} 
        options={{ 
          title: 'Reports',
          tabBarTestID: 'reports-tab'
        }} 
      />
    </Tab.Navigator>
  );
}

// Main App Navigator with Role-Based Routing
export default function MainAppNavigator() {
  const { userInfo } = useSelector(state => state.user);
  
  // Determine which navigator to show based on user role
  // Admin gets full admin dashboard
  if (isAdmin(userInfo)) {
    return <AdminTabNavigator />;
  }
  
  // Support staff gets admin dashboard (with limited permissions handled in components)
  if (userInfo?.role === 'support') {
    return <AdminTabNavigator />;
  }
  
  // Vendor gets customer navigator (can list equipment and manage bookings)
  if (userInfo?.role === 'vendor') {
    return <CustomerTabNavigator />;
  }
  
  // Corporate gets customer navigator (can book with special features)
  if (userInfo?.role === 'corporate') {
    return <CustomerTabNavigator />;
  }
  
  // Customer gets customer navigator
  if (userInfo?.role === 'customer') {
    return <CustomerTabNavigator />;
  }
  
  // Default to customer navigator for any other case
  return <CustomerTabNavigator />;
}