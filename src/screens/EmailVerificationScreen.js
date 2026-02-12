import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
} from 'react-native';
import { AuthService } from '../api';
import { colors, typography, spacing } from '../themes';
import { handleError, showSuccess } from '../utils/errorHandler';

const EmailVerificationScreen = ({ navigation, route }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [canResend, setCanResend] = useState(false);
    const [countdown, setCountdown] = useState(60);

    const email = route.params?.email || '';

    useEffect(() => {
        // Start countdown timer
        if (countdown > 0) {
            const timer = setTimeout(() => {
                setCountdown(countdown - 1);
            }, 1000);
            return () => clearTimeout(timer);
        } else {
            setCanResend(true);
        }
    }, [countdown]);

    const handleResendEmail = async () => {
        if (!canResend) return;

        setIsLoading(true);
        setCanResend(false);
        setCountdown(60);

        try {
            const result = await AuthService.resendVerificationEmail(email);

            if (result.success) {
                showSuccess(result.message);
            } else {
                handleError(result.error);
                setCanResend(true);
                setCountdown(0);
            }
        } catch (error) {
            console.error('Resend verification error:', error);
            handleError(error.message || 'Failed to resend verification email');
            setCanResend(true);
            setCountdown(0);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.content}>
                <View style={styles.iconContainer}>
                    <Text style={styles.iconText}>📧</Text>
                </View>

                <Text style={styles.title}>Verify Your Email</Text>
                <Text style={styles.subtitle}>
                    We've sent a verification link to
                </Text>
                <Text style={styles.email}>{email}</Text>

                <View style={styles.infoBox}>
                    <Text style={styles.infoTitle}>What to do next:</Text>
                    <Text style={styles.infoText}>
                        1. Check your email inbox{'\n'}
                        2. Click the verification link{'\n'}
                        3. Return here to sign in{'\n'}
                        {'\n'}
                        💡 Don't forget to check your spam folder!
                    </Text>
                </View>

                <TouchableOpacity
                    style={[
                        styles.button,
                        styles.secondaryButton,
                        (!canResend || isLoading) && styles.buttonDisabled
                    ]}
                    onPress={handleResendEmail}
                    disabled={!canResend || isLoading}
                >
                    {isLoading ? (
                        <ActivityIndicator color={colors.primary} />
                    ) : (
                        <Text style={styles.secondaryButtonText}>
                            {canResend
                                ? 'RESEND VERIFICATION EMAIL'
                                : `RESEND IN ${countdown}s`}
                        </Text>
                    )}
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.button, styles.primaryButton]}
                    onPress={() => navigation.navigate('Login')}
                >
                    <Text style={styles.buttonText}>GO TO LOGIN</Text>
                </TouchableOpacity>

                <View style={styles.helpBox}>
                    <Text style={styles.helpText}>
                        Wrong email address?{' '}
                        <Text
                            style={styles.helpLink}
                            onPress={() => navigation.navigate('Login')}
                        >
                            Sign up again
                        </Text>
                    </Text>
                </View>
            </View>
        </ScrollView>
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
    iconContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#e0f2fe',
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'center',
        marginBottom: spacing.lg,
    },
    iconText: {
        fontSize: 50,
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
        marginBottom: spacing.xs,
    },
    email: {
        fontSize: typography.fontSize.md,
        fontWeight: typography.fontWeight.semiBold,
        color: colors.primary,
        textAlign: 'center',
        marginBottom: spacing.xl,
    },
    infoBox: {
        backgroundColor: colors.white,
        borderRadius: 16,
        padding: spacing.lg,
        marginBottom: spacing.xl,
        elevation: 2,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    infoTitle: {
        fontSize: typography.fontSize.md,
        fontWeight: typography.fontWeight.bold,
        color: colors.dark,
        marginBottom: spacing.sm,
    },
    infoText: {
        fontSize: typography.fontSize.sm,
        color: colors.gray,
        lineHeight: 22,
    },
    button: {
        padding: spacing.md,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: spacing.md,
        minHeight: 54,
        justifyContent: 'center',
    },
    primaryButton: {
        backgroundColor: colors.primary,
    },
    secondaryButton: {
        backgroundColor: colors.white,
        borderWidth: 2,
        borderColor: colors.primary,
    },
    buttonDisabled: {
        opacity: 0.5,
    },
    buttonText: {
        color: colors.white,
        fontSize: typography.fontSize.lg,
        fontWeight: typography.fontWeight.bold,
    },
    secondaryButtonText: {
        color: colors.primary,
        fontSize: typography.fontSize.md,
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
});

export default EmailVerificationScreen;
