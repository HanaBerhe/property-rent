import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { AuthService } from '../api';
import { colors, typography, spacing } from '../themes';
import { handleError, showSuccess } from '../utils/errorHandler';

const ForgotPasswordScreen = ({ navigation }) => {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [emailSent, setEmailSent] = useState(false);
    const [error, setError] = useState('');

    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email) return 'Email is required';
        if (!emailRegex.test(email)) return 'Invalid email format';
        return '';
    };

    const handleEmailChange = (text) => {
        setEmail(text);
        if (error) setError('');
    };

    const handleResetPassword = async () => {
        const emailError = validateEmail(email);
        if (emailError) {
            setError(emailError);
            return;
        }

        setIsLoading(true);

        try {
            const result = await AuthService.resetPasswordRequest(email);

            if (result.success) {
                setEmailSent(true);
                showSuccess(result.message);
            } else {
                // Even on error, show success message for security
                setEmailSent(true);
                showSuccess('If an account exists with this email, you will receive a password reset link.');
            }
        } catch (error) {
            console.error('Reset password error:', error);
            // Don't reveal if email exists
            setEmailSent(true);
            showSuccess('If an account exists with this email, you will receive a password reset link.');
        } finally {
            setIsLoading(false);
        }
    };

    if (emailSent) {
        return (
            <ScrollView contentContainerStyle={styles.container}>
                <View style={styles.content}>
                    <View style={styles.successIcon}>
                        <Text style={styles.successIconText}>✓</Text>
                    </View>

                    <Text style={styles.title}>Check Your Email</Text>
                    <Text style={styles.subtitle}>
                        We've sent password reset instructions to {email}
                    </Text>

                    <View style={styles.infoBox}>
                        <Text style={styles.infoText}>
                            • Check your spam folder if you don't see the email{'\n'}
                            • The link will expire in 1 hour{'\n'}
                            • Click the link to reset your password
                        </Text>
                    </View>

                    <TouchableOpacity
                        style={[styles.button, styles.primaryButton]}
                        onPress={() => navigation.navigate('Login')}
                    >
                        <Text style={styles.buttonText}>BACK TO LOGIN</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.resendButton}
                        onPress={() => {
                            setEmailSent(false);
                            setEmail('');
                        }}
                    >
                        <Text style={styles.resendText}>
                            Didn't receive the email? <Text style={styles.resendLink}>Try again</Text>
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        );
    }

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ flex: 1 }}
        >
            <ScrollView contentContainerStyle={styles.container}>
                <View style={styles.content}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.goBack()}
                    >
                        <Text style={styles.backButtonText}>← Back</Text>
                    </TouchableOpacity>

                    <Text style={styles.title}>Forgot Password?</Text>
                    <Text style={styles.subtitle}>
                        Enter your email address and we'll send you instructions to reset your password
                    </Text>

                    <View style={styles.form}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Email Address</Text>
                            <TextInput
                                style={[styles.input, error && styles.inputError]}
                                value={email}
                                onChangeText={handleEmailChange}
                                placeholder="Enter your email"
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoCorrect={false}
                                editable={!isLoading}
                            />
                            {error ? (
                                <Text style={styles.errorText}>{error}</Text>
                            ) : null}
                        </View>

                        <TouchableOpacity
                            style={[styles.button, styles.primaryButton, isLoading && styles.buttonDisabled]}
                            onPress={handleResetPassword}
                            activeOpacity={0.8}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <ActivityIndicator color={colors.white} />
                            ) : (
                                <Text style={styles.buttonText}>SEND RESET LINK</Text>
                            )}
                        </TouchableOpacity>
                    </View>

                    <View style={styles.helpBox}>
                        <Text style={styles.helpText}>
                            Remember your password?{' '}
                            <Text
                                style={styles.helpLink}
                                onPress={() => navigation.navigate('Login')}
                            >
                                Sign In
                            </Text>
                        </Text>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        backgroundColor: colors.background,
    },
    content: {
        padding: spacing.lg,
        paddingTop: spacing.xxl,
    },
    backButton: {
        marginBottom: spacing.lg,
    },
    backButtonText: {
        fontSize: typography.fontSize.md,
        color: colors.primary,
        fontWeight: typography.fontWeight.semiBold,
    },
    title: {
        fontSize: typography.fontSize.xxl,
        fontWeight: typography.fontWeight.bold,
        color: colors.dark,
        textAlign: 'center',
        marginBottom: spacing.sm,
    },
    subtitle: {
        fontSize: typography.fontSize.md,
        color: colors.gray,
        textAlign: 'center',
        marginBottom: spacing.xl,
        lineHeight: 22,
    },
    form: {
        backgroundColor: colors.white,
        borderRadius: 16,
        padding: spacing.lg,
        elevation: 3,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        marginBottom: spacing.lg,
    },
    inputGroup: {
        marginBottom: spacing.md,
    },
    label: {
        fontSize: typography.fontSize.md,
        fontWeight: typography.fontWeight.semiBold,
        color: colors.dark,
        marginBottom: spacing.xs,
    },
    input: {
        borderWidth: 1,
        borderColor: colors.lightGray,
        borderRadius: 12,
        padding: spacing.md,
        fontSize: typography.fontSize.md,
        backgroundColor: colors.background,
    },
    inputError: {
        borderColor: colors.danger,
        borderWidth: 2,
    },
    errorText: {
        color: colors.danger,
        fontSize: typography.fontSize.sm,
        marginTop: spacing.xs,
        marginLeft: spacing.xs,
    },
    button: {
        padding: spacing.md,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: spacing.md,
        minHeight: 54,
        justifyContent: 'center',
    },
    primaryButton: {
        backgroundColor: colors.primary,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    buttonText: {
        color: colors.white,
        fontSize: typography.fontSize.lg,
        fontWeight: typography.fontWeight.bold,
    },
    helpBox: {
        alignItems: 'center',
        marginTop: spacing.md,
    },
    helpText: {
        fontSize: typography.fontSize.md,
        color: colors.gray,
    },
    helpLink: {
        color: colors.primary,
        fontWeight: typography.fontWeight.bold,
    },
    successIcon: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: colors.success,
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'center',
        marginBottom: spacing.lg,
    },
    successIconText: {
        fontSize: 48,
        color: colors.white,
        fontWeight: typography.fontWeight.bold,
    },
    infoBox: {
        backgroundColor: '#e0f2fe',
        borderRadius: 12,
        padding: spacing.md,
        marginBottom: spacing.xl,
    },
    infoText: {
        fontSize: typography.fontSize.sm,
        color: '#0369a1',
        lineHeight: 20,
    },
    resendButton: {
        marginTop: spacing.md,
        alignItems: 'center',
    },
    resendText: {
        fontSize: typography.fontSize.md,
        color: colors.gray,
    },
    resendLink: {
        color: colors.primary,
        fontWeight: typography.fontWeight.bold,
    },
});

export default ForgotPasswordScreen;
