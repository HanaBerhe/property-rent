import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { colors, typography, spacing } from '../../themes';

const Logo = ({ size = 'medium', showText = true, light = false }) => {
    const iconSize = size === 'large' ? 80 : size === 'small' ? 30 : 50;
    const fontSize = size === 'large' ? 32 : size === 'small' ? 14 : 20;

    return (
        <View style={styles.container}>
            <View style={[styles.iconContainer, { width: iconSize, height: iconSize }]}>
                {/* Logo icon - using emoji as placeholder */}
                <Text style={{ fontSize: iconSize * 0.7 }}>🚜</Text>
            </View>
            {showText && (
                <Text style={[
                    styles.text,
                    { fontSize, color: light ? colors.white : colors.black }
                ]}>
                    Ethioz<Text style={styles.boldText}> Rent</Text>
                </Text>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing.sm,
    },
    logoImage: {
        width: '100%',
        height: '100%',
    },
    text: {
        fontWeight: typography.fontWeight.medium,
        letterSpacing: 1,
    },
    boldText: {
        fontWeight: typography.fontWeight.bold,
    },
});

export default Logo;
