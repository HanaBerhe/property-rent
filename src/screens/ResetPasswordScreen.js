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
import { validatePasswordStrength } from '../utils/passwordValidator';

const ResetPasswordScreen = ({ navigation }) => {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState({
        password: '',
        confirmPassword: '',
    });

    const passwordStrength = validatePasswordStrength(password);

    const handlePasswordChange = (text) => {
        setPassword(text);
        if (errors.password) {
            setErrors({ ...errors, password: '' });
        }
    };

    const handleConfirmPasswordChange = (text) => {
        setConfirmPassword(text);
        if (errors.confirmPassword) {
            setErrors({ ...errors, confirmPassword: '' });
        }
    };

    const validateForm = () => {
        const newErrors = {
            password: '',
            confirmPassword: '',
        };

        if (!password) {
            newErrors.password = 'Password is required';
        } else if (password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        } else if (!passwordStrength.isValid) {
            newErrors.password = 'Please choose a stronger password';
        }

        if (!confirmPassword) {
            newErrors.confirmPassword = 'Please confirm your password';
        } else if (password !== confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        return !newErrors.password && !newErrors.confirmPassword;
    };

    const handleResetPassword = async () => {
        if (!validateForm()) return;

        setIsLoading(true);

        try {
            const result = await AuthService.resetPassword(password);

            if (result.success) {
                showSuccess('Password reset successfully!');
                // Navigate to login after a short delay
                setTimeout(() => {
                    navigation.navigate('Login');
                }, 1500);
            } else {
                setErrors({ ...errors, password: result.error });
                handleError(result.error);
            }
        } catch (error) {
            console.error('Reset password error:', error);
            const errorMsg = error.message || 'Failed to reset password';
            setErrors({ ...errors, password: errorMsg });
            handleError(errorMsg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ flex: 1 }}
        >
            <ScrollView contentContainerStyle={styles.container}>
                <View style={styles.content}>
                    <Text style={styles.title}>Reset Password</Text>
                    <Text style={styles.subtitle}>
                        Choose a strong password for your account
                    </Text>

                    <View style={styles.form}>
                        {/* New Password */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>New Password</Text>
                            <View style={styles.passwordContainer}>
                                <TextInput
                                    style={[
                                        styles.input,
                                        styles.passwordInput,
                                        errors.password && styles.inputError
                                    ]}
                                    value={password}
                                    onChangeText={handlePasswordChange}
                                    placeholder="Enter new password"
                                    secureTextEntry={!showPassword}
                                    editable={!isLoading}
                                />
                                <TouchableOpacity
                                    style={styles.eyeIcon}
                                    onPress={() => setShowPassword(!showPassword)}
                                >
                                    <Text style={styles.eyeIconText}>
                                        {showPassword ? '👁️' : '👁️‍🗨️'}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                            {errors.password ? (
                                <Text style={styles.errorText}>{errors.password}</Text>
                            ) : null}

                            {/* Password Strength Indicator */}
                            {password.length > 0 && (
                                <View style={styles.strengthContainer}>
                                    <View style={styles.strengthBarBackground}>
                                        <View
                                            style={[
                                                styles.strengthBarFill,
                                                {
                                                    width: `${passwordStrength.percentage}%`,
                                                    backgroundColor: passwordStrength.color,
                                                },
                                            ]}
                                        />
                                    </View>
                                    <View style={styles.strengthInfo}>
                                        <Text style={[styles.strengthText, { color: passwordStrength.color }]}>
                                            {passwordStrength.strengthText}
                                        </Text>
                                        <Text style={styles.strengthFeedback}>
                                            {passwordStrength.feedback}
                                        </Text>
                                    </View>
                                </View>
                            )}
                        </View>

                        {/* Confirm Password */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Confirm Password</Text>
                            <View style={styles.passwordContainer}>
                                <TextInput
                                    style={[
                                        styles.input,
                                        styles.passwordInput,
                                        errors.confirmPassword && styles.inputError
                                    ]}
                                    value={confirmPassword}
                                    onChangeText={handleConfirmPasswordChange}
                                    placeholder="Confirm new password"
                                    secureTextEntry={!showConfirmPassword}
                                    editable={!isLoading}
                                />
                                <TouchableOpacity
                                    style={styles.eyeIcon}
                                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                                >
                                    <Text style={styles.eyeIconText}>
                                        {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                            {errors.confirmPassword ? (
                                <Text style={styles.errorText}>{errors.confirmPassword}</Text>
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
                                <Text style={styles.buttonText}>RESET PASSWORD</Text>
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
    passwordContainer: {
        position: 'relative',
    },
    input: {
        borderWidth: 1,
        borderColor: colors.lightGray,
        borderRadius: 12,
        padding: spacing.md,
        fontSize: typography.fontSize.md,
        backgroundColor: colors.background,
    },
    passwordInput: {
        paddingRight: 50,
    },
    inputError: {
        borderColor: colors.danger,
        borderWidth: 2,
    },
    eyeIcon: {
        position: 'absolute',
        right: 12,
        top: 12,
        padding: 4,
    },
    eyeIconText: {
        fontSize: 20,
    },
    errorText: {
        color: colors.danger,
        fontSize: typography.fontSize.sm,
        marginTop: spacing.xs,
        marginLeft: spacing.xs,
    },
    strengthContainer: {
        marginTop: spacing.sm,
    },
    strengthBarBackground: {
        height: 6,
        backgroundColor: '#e5e7eb',
        borderRadius: 3,
        overflow: 'hidden',
    },
    strengthBarFill: {
        height: '100%',
        borderRadius: 3,
        transition: 'width 0.3s ease',
    },
    strengthInfo: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: spacing.xs,
    },
    strengthText: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.semiBold,
    },
    strengthFeedback: {
        fontSize: typography.fontSize.xs,
        color: colors.gray,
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
});

export default ResetPasswordScreen;
