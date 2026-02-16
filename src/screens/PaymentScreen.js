import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Platform,
  Linking,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useSelector } from 'react-redux';
import { colors, typography, spacing } from '../themes';
import Button from '../components/ui/Button';
import { PaymentService, BookingService } from '../api';
import { handleError, showSuccess } from '../utils/errorHandler';

const PaymentScreen = ({ route, navigation }) => {
  const { bookingId, amount, vendorId, customerId } = route.params;
  const { userInfo } = useSelector((state) => state.user);

  const [selectedMethod, setSelectedMethod] = useState(null);
  const [referenceNumber, setReferenceNumber] = useState('');
  const [paymentProof, setPaymentProof] = useState(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const paymentMethods = [
    {
      id: 'bank_transfer',
      name: 'Bank Transfer',
      icon: 'bank',
      color: colors.primary,
      description: 'Transfer to vendor bank account',
      requiresProof: true,
    },
    {
      id: 'mobile_money',
      name: 'Mobile Money',
      icon: 'cellphone',
      color: '#00C853',
      description: 'M-Pesa, Telebirr, etc.',
      requiresProof: true,
    },
    {
      id: 'cash',
      name: 'Cash Payment',
      icon: 'cash',
      color: '#FF6F00',
      description: 'Pay in person (admin verification required)',
      requiresProof: false,
    },
    {
      id: 'chapa',
      name: 'Online Payment',
      icon: 'credit-card',
      color: '#2196F3',
      description: 'Pay online with Chapa',
      requiresProof: false,
    },
  ];

  const handleSelectMethod = (method) => {
    setSelectedMethod(method);
    setReferenceNumber('');
    setPaymentProof(null);
    setNotes('');
  };

  const handlePickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please grant camera roll permissions');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        setPaymentProof(result.assets[0]);
      }
    } catch (error) {
      handleError(error, 'Failed to pick image');
    }
  };

  const handleSubmitPayment = async () => {
    // Validation
    if (!selectedMethod) {
      Alert.alert('Select Payment Method', 'Please select a payment method');
      return;
    }

    if (selectedMethod.requiresProof && !referenceNumber) {
      Alert.alert('Reference Number Required', 'Please enter the transaction reference number');
      return;
    }

    if (selectedMethod.requiresProof && !paymentProof) {
      Alert.alert('Payment Proof Required', 'Please upload payment proof (screenshot/receipt)');
      return;
    }

    // Confirm payment
    Alert.alert(
      'Confirm Payment',
      `Submit payment of ETB ${amount.toFixed(2)} via ${selectedMethod.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm', onPress: processPayment },
      ]
    );
  };

  const processPayment = async () => {
    try {
      setLoading(true);

      if (selectedMethod.id === 'chapa') {
        await processChapaPayment();
      } else {
        await processManualPayment();
      }
    } catch (error) {
      handleError(error, 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  const processManualPayment = async () => {
    try {
      // Create payment record
      const paymentData = {
        bookingId,
        payerId: customerId,
        receiverId: vendorId,
        amount,
        paymentMethod: selectedMethod.id,
        referenceNumber: referenceNumber || null,
        notes,
      };

      const result = await PaymentService.createPayment(paymentData);

      if (!result.success) {
        throw new Error(result.error || 'Failed to create payment');
      }

      const paymentId = result.payment.id;

      // Upload payment proof if provided
      if (paymentProof) {
        const uploadResult = await PaymentService.uploadPaymentProof(
          paymentId,
          userInfo.id,
          paymentProof.uri,
          `payment_proof_${Date.now()}.jpg`
        );

        if (!uploadResult.success) {
          console.warn('Failed to upload payment proof:', uploadResult.error);
        }
      }

      // For cash payments, mark as pending verification
      // For bank/mobile money, mark as pending until admin verifies
      showSuccess(
        selectedMethod.id === 'cash'
          ? 'Payment recorded. Awaiting admin verification.'
          : 'Payment submitted. Awaiting verification.'
      );

      // Navigate back to booking details
      navigation.replace('BookingDetails', { bookingId });
    } catch (error) {
      throw error;
    }
  };

  const processChapaPayment = async () => {
    try {
      const txRef = PaymentService.generateTxRef();

      const chapaData = {
        amount,
        email: userInfo.email || `${userInfo.phone}@ethioz.com`,
        firstName: userInfo.full_name?.split(' ')[0] || 'Customer',
        lastName: userInfo.full_name?.split(' ')[1] || '',
        phone: userInfo.phone,
        txRef,
        callbackUrl: `https://ethioz.com/payment/callback`,
        returnUrl: `https://ethioz.com/payment/return`,
      };

      const result = await PaymentService.initializeChapaPayment(chapaData);

      if (!result.success) {
        throw new Error(result.error || 'Failed to initialize Chapa payment');
      }

      // Create payment record
      await PaymentService.createPayment({
        bookingId,
        payerId: customerId,
        receiverId: vendorId,
        amount,
        paymentMethod: 'chapa',
        transactionId: txRef,
        notes: 'Chapa online payment',
      });

      // Open Chapa checkout URL
      const supported = await Linking.canOpenURL(result.checkoutUrl);
      if (supported) {
        await Linking.openURL(result.checkoutUrl);
        
        Alert.alert(
          'Payment Initiated',
          'Complete the payment in your browser. Return here after payment.',
          [
            { text: 'OK', onPress: () => navigation.replace('BookingDetails', { bookingId }) },
          ]
        );
      } else {
        throw new Error('Cannot open payment URL');
      }
    } catch (error) {
      throw error;
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.dark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Make Payment</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Amount Card */}
        <View style={styles.amountCard}>
          <Text style={styles.amountLabel}>Total Amount</Text>
          <Text style={styles.amountValue}>ETB {amount.toFixed(2)}</Text>
          <Text style={styles.amountNote}>Including security deposit</Text>
        </View>

        {/* Payment Methods */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Payment Method</Text>
          {paymentMethods.map((method) => (
            <TouchableOpacity
              key={method.id}
              style={[
                styles.methodCard,
                selectedMethod?.id === method.id && styles.methodCardActive,
              ]}
              onPress={() => handleSelectMethod(method)}
            >
              <View style={[styles.methodIcon, { backgroundColor: method.color + '20' }]}>
                <MaterialCommunityIcons name={method.icon} size={32} color={method.color} />
              </View>
              <View style={styles.methodInfo}>
                <Text style={styles.methodName}>{method.name}</Text>
                <Text style={styles.methodDescription}>{method.description}</Text>
              </View>
              <MaterialCommunityIcons
                name={selectedMethod?.id === method.id ? 'radiobox-marked' : 'radiobox-blank'}
                size={24}
                color={selectedMethod?.id === method.id ? colors.primary : colors.gray}
              />
            </TouchableOpacity>
          ))}
        </View>

        {/* Payment Details Form */}
        {selectedMethod && selectedMethod.requiresProof && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payment Details</Text>

            {/* Bank/Mobile Money Instructions */}
            <View style={styles.instructionsCard}>
              <MaterialCommunityIcons name="information" size={24} color={colors.info} />
              <View style={styles.instructionsText}>
                <Text style={styles.instructionsTitle}>Instructions:</Text>
                <Text style={styles.instructionsContent}>
                  {selectedMethod.id === 'bank_transfer'
                    ? '1. Transfer to vendor bank account\n2. Save transaction reference\n3. Upload payment receipt'
                    : '1. Send money via mobile money\n2. Save transaction ID\n3. Upload payment confirmation'}
                </Text>
              </View>
            </View>

            {/* Reference Number Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Transaction Reference Number *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter reference/transaction ID"
                value={referenceNumber}
                onChangeText={setReferenceNumber}
                autoCapitalize="characters"
              />
            </View>

            {/* Payment Proof Upload */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Payment Proof (Screenshot/Receipt) *</Text>
              <TouchableOpacity style={styles.uploadButton} onPress={handlePickImage}>
                <MaterialCommunityIcons
                  name={paymentProof ? 'check-circle' : 'cloud-upload'}
                  size={24}
                  color={paymentProof ? colors.success : colors.primary}
                />
                <Text style={styles.uploadButtonText}>
                  {paymentProof ? 'Image Selected ✓' : 'Upload Image'}
                </Text>
              </TouchableOpacity>
              {paymentProof && (
                <Text style={styles.uploadedFileName}>{paymentProof.fileName || 'Image selected'}</Text>
              )}
            </View>

            {/* Notes */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Additional Notes (Optional)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Any additional information..."
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={3}
              />
            </View>
          </View>
        )}

        {/* Cash Payment Info */}
        {selectedMethod && selectedMethod.id === 'cash' && (
          <View style={styles.section}>
            <View style={styles.cashInfoCard}>
              <MaterialCommunityIcons name="information" size={24} color={colors.warning} />
              <View style={styles.cashInfoText}>
                <Text style={styles.cashInfoTitle}>Cash Payment</Text>
                <Text style={styles.cashInfoContent}>
                  You can pay in cash when you pick up the equipment. An admin will verify the payment before the rental starts.
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Chapa Payment Info */}
        {selectedMethod && selectedMethod.id === 'chapa' && (
          <View style={styles.section}>
            <View style={styles.chapaInfoCard}>
              <MaterialCommunityIcons name="shield-check" size={24} color={colors.success} />
              <View style={styles.chapaInfoText}>
                <Text style={styles.chapaInfoTitle}>Secure Online Payment</Text>
                <Text style={styles.chapaInfoContent}>
                  You will be redirected to Chapa's secure payment gateway. Payment is instant and secure.
                </Text>
              </View>
            </View>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Submit Button */}
      {selectedMethod && (
        <View style={styles.bottomBar}>
          <Button
            title={loading ? 'Processing...' : 'Submit Payment'}
            onPress={handleSubmitPayment}
            disabled={loading}
            style={styles.submitButton}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGray,
    ...Platform.select({
      ios: {
        paddingTop: 50,
      },
      android: {
        paddingTop: spacing.md,
      },
    }),
  },
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.dark,
  },
  amountCard: {
    backgroundColor: colors.primary,
    padding: spacing.xl,
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  amountLabel: {
    fontSize: typography.fontSize.md,
    color: colors.white,
    marginBottom: spacing.xs,
  },
  amountValue: {
    fontSize: 36,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
    marginBottom: spacing.xs,
  },
  amountNote: {
    fontSize: typography.fontSize.sm,
    color: colors.white,
    opacity: 0.9,
  },
  section: {
    backgroundColor: colors.white,
    padding: spacing.lg,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.dark,
    marginBottom: spacing.md,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.background,
    borderRadius: 12,
    marginBottom: spacing.sm,
    borderWidth: 2,
    borderColor: colors.lightGray,
  },
  methodCardActive: {
    borderColor: colors.primary,
    backgroundColor: '#FFF8E0',
  },
  methodIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  methodInfo: {
    flex: 1,
  },
  methodName: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.dark,
    marginBottom: spacing.xs,
  },
  methodDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.gray,
  },
  instructionsCard: {
    flexDirection: 'row',
    backgroundColor: '#E3F2FD',
    padding: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.md,
  },
  instructionsText: {
    flex: 1,
    marginLeft: spacing.md,
  },
  instructionsTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.info,
    marginBottom: spacing.xs,
  },
  instructionsContent: {
    fontSize: typography.fontSize.sm,
    color: colors.dark,
    lineHeight: 20,
  },
  inputContainer: {
    marginBottom: spacing.md,
  },
  inputLabel: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.medium,
    color: colors.dark,
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.lightGray,
    borderRadius: 8,
    padding: spacing.md,
    fontSize: typography.fontSize.md,
    color: colors.dark,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    borderWidth: 2,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    borderRadius: 8,
    padding: spacing.lg,
  },
  uploadButtonText: {
    marginLeft: spacing.sm,
    fontSize: typography.fontSize.md,
    color: colors.primary,
    fontWeight: typography.fontWeight.medium,
  },
  uploadedFileName: {
    marginTop: spacing.xs,
    fontSize: typography.fontSize.sm,
    color: colors.success,
  },
  cashInfoCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF8E1',
    padding: spacing.md,
    borderRadius: 12,
  },
  cashInfoText: {
    flex: 1,
    marginLeft: spacing.md,
  },
  cashInfoTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.warning,
    marginBottom: spacing.xs,
  },
  cashInfoContent: {
    fontSize: typography.fontSize.sm,
    color: colors.dark,
    lineHeight: 20,
  },
  chapaInfoCard: {
    flexDirection: 'row',
    backgroundColor: '#E8F5E9',
    padding: spacing.md,
    borderRadius: 12,
  },
  chapaInfoText: {
    flex: 1,
    marginLeft: spacing.md,
  },
  chapaInfoTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.success,
    marginBottom: spacing.xs,
  },
  chapaInfoContent: {
    fontSize: typography.fontSize.sm,
    color: colors.dark,
    lineHeight: 20,
  },
  bottomBar: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.lightGray,
    elevation: 10,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  submitButton: {
    width: '100%',
  },
});

export default PaymentScreen;
