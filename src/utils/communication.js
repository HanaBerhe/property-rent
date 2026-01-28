/**
 * Communication Utilities
 * Handle phone calls and WhatsApp deep linking for vendor contact
 * Optimized for Ethiopian phone numbers
 */

import { Linking, Platform, Alert } from 'react-native';

/**
 * Format Ethiopian phone number
 * Converts various formats to standard format
 * @param {string} phone - Phone number
 * @returns {string} Formatted phone number
 */
export const formatEthiopianPhone = (phone) => {
  if (!phone) return '';

  // Remove all non-numeric characters
  let cleaned = phone.replace(/\D/g, '');

  // If starts with 0, replace with +251
  if (cleaned.startsWith('0')) {
    cleaned = '251' + cleaned.substring(1);
  }

  // If doesn't start with country code, add it
  if (!cleaned.startsWith('251')) {
    cleaned = '251' + cleaned;
  }

  // Add + prefix
  return '+' + cleaned;
};

/**
 * Validate Ethiopian phone number
 * @param {string} phone - Phone number
 * @returns {boolean} Is valid
 */
export const isValidEthiopianPhone = (phone) => {
  const formatted = formatEthiopianPhone(phone);
  // Ethiopian numbers: +251 9XX XXX XXX (9 digits after country code)
  const regex = /^\+251[9][0-9]{8}$/;
  return regex.test(formatted);
};

/**
 * Call vendor directly
 * Opens native phone dialer with vendor's number
 * @param {string} vendorPhone - Vendor's phone number
 * @param {string} vendorName - Vendor's name (for confirmation)
 */
export const callVendor = async (vendorPhone, vendorName = 'Vendor') => {
  try {
    if (!vendorPhone) {
      Alert.alert('Error', 'Vendor phone number not available');
      return { success: false, error: 'No phone number' };
    }

    const formattedPhone = formatEthiopianPhone(vendorPhone);

    if (!isValidEthiopianPhone(formattedPhone)) {
      Alert.alert('Error', 'Invalid phone number');
      return { success: false, error: 'Invalid phone number' };
    }

    // Confirm before calling
    Alert.alert(
      'Call Vendor',
      `Call ${vendorName} at ${formattedPhone}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Call',
          onPress: async () => {
            const phoneUrl = `tel:${formattedPhone}`;
            const canOpen = await Linking.canOpenURL(phoneUrl);

            if (canOpen) {
              await Linking.openURL(phoneUrl);
            } else {
              Alert.alert('Error', 'Cannot open phone dialer');
            }
          },
        },
      ]
    );

    return { success: true };
  } catch (error) {
    console.error('Call vendor error:', error);
    Alert.alert('Error', 'Failed to initiate call');
    return { success: false, error: error.message };
  }
};

/**
 * Open WhatsApp chat with vendor
 * Deep links to WhatsApp with pre-filled message
 * @param {string} vendorPhone - Vendor's phone number
 * @param {string} equipmentTitle - Equipment title for context
 * @param {string} customMessage - Custom message (optional)
 */
export const whatsappVendor = async (
  vendorPhone,
  equipmentTitle = '',
  customMessage = ''
) => {
  try {
    if (!vendorPhone) {
      Alert.alert('Error', 'Vendor phone number not available');
      return { success: false, error: 'No phone number' };
    }

    const formattedPhone = formatEthiopianPhone(vendorPhone);

    if (!isValidEthiopianPhone(formattedPhone)) {
      Alert.alert('Error', 'Invalid phone number');
      return { success: false, error: 'Invalid phone number' };
    }

    // Remove + from phone number for WhatsApp
    const whatsappPhone = formattedPhone.replace('+', '');

    // Default message
    const defaultMessage = equipmentTitle
      ? `Hello, I am interested in renting: ${equipmentTitle}`
      : 'Hello, I am interested in renting equipment from Ethioz';

    const message = customMessage || defaultMessage;
    const encodedMessage = encodeURIComponent(message);

    // WhatsApp deep link
    const whatsappUrl = `whatsapp://send?phone=${whatsappPhone}&text=${encodedMessage}`;

    // Check if WhatsApp is installed
    const canOpen = await Linking.canOpenURL(whatsappUrl);

    if (canOpen) {
      await Linking.openURL(whatsappUrl);
      return { success: true };
    } else {
      // Fallback to web WhatsApp
      Alert.alert(
        'WhatsApp Not Installed',
        'WhatsApp is not installed. Open in browser?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Open Browser',
            onPress: async () => {
              const webUrl = `https://wa.me/${whatsappPhone}?text=${encodedMessage}`;
              await Linking.openURL(webUrl);
            },
          },
        ]
      );
      return { success: false, error: 'WhatsApp not installed' };
    }
  } catch (error) {
    console.error('WhatsApp vendor error:', error);
    Alert.alert('Error', 'Failed to open WhatsApp');
    return { success: false, error: error.message };
  }
};

/**
 * Send SMS to vendor
 * Opens native SMS app with pre-filled message
 * @param {string} vendorPhone - Vendor's phone number
 * @param {string} message - SMS message
 */
export const smsVendor = async (vendorPhone, message = '') => {
  try {
    if (!vendorPhone) {
      Alert.alert('Error', 'Vendor phone number not available');
      return { success: false, error: 'No phone number' };
    }

    const formattedPhone = formatEthiopianPhone(vendorPhone);

    if (!isValidEthiopianPhone(formattedPhone)) {
      Alert.alert('Error', 'Invalid phone number');
      return { success: false, error: 'Invalid phone number' };
    }

    const separator = Platform.OS === 'ios' ? '&' : '?';
    const smsUrl = `sms:${formattedPhone}${separator}body=${encodeURIComponent(message)}`;

    const canOpen = await Linking.canOpenURL(smsUrl);

    if (canOpen) {
      await Linking.openURL(smsUrl);
      return { success: true };
    } else {
      Alert.alert('Error', 'Cannot open SMS app');
      return { success: false, error: 'Cannot open SMS' };
    }
  } catch (error) {
    console.error('SMS vendor error:', error);
    Alert.alert('Error', 'Failed to send SMS');
    return { success: false, error: error.message };
  }
};

/**
 * Show contact options for vendor
 * Displays action sheet with all contact methods
 * @param {Object} vendor - Vendor object with phone and name
 * @param {string} equipmentTitle - Equipment title for context
 */
export const showVendorContactOptions = (vendor, equipmentTitle = '') => {
  if (!vendor || !vendor.phone) {
    Alert.alert('Error', 'Vendor contact information not available');
    return;
  }

  const options = [
    {
      text: 'Call Vendor',
      onPress: () => callVendor(vendor.phone, vendor.full_name || vendor.business_name),
    },
    {
      text: 'WhatsApp',
      onPress: () => whatsappVendor(vendor.phone, equipmentTitle),
    },
    {
      text: 'Send SMS',
      onPress: () => smsVendor(vendor.phone, `Interested in: ${equipmentTitle}`),
    },
    {
      text: 'Cancel',
      style: 'cancel',
    },
  ];

  Alert.alert('Contact Vendor', 'Choose contact method:', options);
};

/**
 * Copy phone number to clipboard
 * @param {string} phone - Phone number
 */
export const copyPhoneNumber = async (phone) => {
  try {
    const { Clipboard } = await import('react-native');
    const formatted = formatEthiopianPhone(phone);
    await Clipboard.setString(formatted);
    Alert.alert('Success', 'Phone number copied to clipboard');
    return { success: true };
  } catch (error) {
    console.error('Copy phone error:', error);
    return { success: false, error: error.message };
  }
};

export default {
  formatEthiopianPhone,
  isValidEthiopianPhone,
  callVendor,
  whatsappVendor,
  smsVendor,
  showVendorContactOptions,
  copyPhoneNumber,
};
