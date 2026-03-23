import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { colors, typography, spacing } from '../../themes';
import { isSupabaseConfigured } from '../../api/supabase/client';

const ConfigurationWarning = () => {
  if (isSupabaseConfigured) return null;

  const openSupabaseDocs = () => {
    Linking.openURL('https://app.supabase.com');
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.icon}>⚠️</Text>
        <Text style={styles.title}>Supabase Not Configured</Text>
        <Text style={styles.message}>
          Please configure your Supabase credentials in the .env file to enable backend features.
        </Text>
        
        <View style={styles.steps}>
          <Text style={styles.stepTitle}>Quick Setup:</Text>
          <Text style={styles.step}>1. Go to supabase.com and create/login to your project</Text>
          <Text style={styles.step}>2. Go to Settings → API</Text>
          <Text style={styles.step}>3. Copy Project URL and anon/public key</Text>
          <Text style={styles.step}>4. Update .env file in project root</Text>
          <Text style={styles.step}>5. Restart the app</Text>
        </View>

        <TouchableOpacity style={styles.button} onPress={openSupabaseDocs}>
          <Text style={styles.buttonText}>Open Supabase Dashboard</Text>
        </TouchableOpacity>

        <Text style={styles.note}>
          The app will work in demo mode until configured.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
    padding: spacing.lg,
  },
  content: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.xl,
    maxWidth: 400,
    width: '100%',
  },
  icon: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.dark,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  message: {
    fontSize: typography.fontSize.md,
    color: colors.gray,
    textAlign: 'center',
    marginBottom: spacing.lg,
    lineHeight: 22,
  },
  steps: {
    backgroundColor: colors.background,
    padding: spacing.md,
    borderRadius: 8,
    marginBottom: spacing.lg,
  },
  stepTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.dark,
    marginBottom: spacing.sm,
  },
  step: {
    fontSize: typography.fontSize.sm,
    color: colors.gray,
    marginBottom: spacing.xs,
    paddingLeft: spacing.sm,
  },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: 12,
    marginBottom: spacing.md,
  },
  buttonText: {
    color: colors.white,
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    textAlign: 'center',
  },
  note: {
    fontSize: typography.fontSize.sm,
    color: colors.gray,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default ConfigurationWarning;
