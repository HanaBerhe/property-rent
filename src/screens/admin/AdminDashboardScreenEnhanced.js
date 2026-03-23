/**
 * Enhanced Admin Dashboard Screen
 * Modern UI with design system + proper backend connectivity
 */

import React, { useState, useCallback, useMemo } from 'react';
import { View, ScrollView, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

// Design System
import {
  Heading2,
  Heading3,
  Body,
  Caption,
  Card,
  Button,
  SkeletonCard,
  EmptyState,
  colors,
  spacing,
  shadows,
} from '../../design-system';

// API
import { getDashboardStatistics } from '../../api/supabase/admin.service';

const AdminDashboardScreenEnhanced = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector(state => state.user);
  
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // Fetch admin statistics
  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await getDashboardStatistics();

      if (result.success) {
        setStats(result.statistics);
      } else {
        setError(result.error || 'Failed to load statistics');
      }
    } catch (err) {
      console.error('Fetch stats error:', err);
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchStats();
    }, [fetchStats])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchStats();
    setRefreshing(false);
  };

  // Memoized admin actions
  const adminActions = useMemo(() => [
    {
      id: 'users',
      title: 'User Management',
      description: `${stats?.users?.total || 0} total users`,
      icon: 'account-multiple',
      color: colors.info.main,
      screen: 'UserManagement',
      badge: stats?.users?.pending || 0,
    },
    {
      id: 'equipment',
      title: 'Equipment Verification',
      description: `${stats?.equipment?.pending || 0} pending`,
      icon: 'clipboard-check',
      color: colors.warning.main,
      screen: 'EquipmentVerification',
      badge: stats?.equipment?.pending || 0,
      urgent: (stats?.equipment?.pending || 0) > 0,
    },
    {
      id: 'disputes',
      title: 'Dispute Resolution',
      description: `${stats?.disputes?.open || 0} open disputes`,
      icon: 'alert-circle',
      color: colors.error.main,
      screen: 'AdminDisputes',
      badge: stats?.disputes?.open || 0,
      urgent: (stats?.disputes?.open || 0) > 0,
    },
    {
      id: 'payments',
      title: 'Payment Oversight',
      description: `${stats?.payments?.pending || 0} pending`,
      icon: 'cash-multiple',
      color: colors.success.main,
      screen: 'PaymentOversight',
      badge: stats?.payments?.pending || 0,
    },
    {
      id: 'analytics',
      title: 'Analytics Dashboard',
      description: 'Revenue & insights',
      icon: 'chart-line',
      color: colors.secondary.main,
      screen: 'AnalyticsDashboard',
    },
    {
      id: 'audit',
      title: 'Audit Logs',
      description: 'System activity',
      icon: 'clipboard-list',
      color: colors.neutral[600],
      screen: 'AuditLog',
    },
  ], [stats]);

  // Memoized stat cards
  const statCards = useMemo(() => [
    {
      id: 'equipment',
      label: 'Total Equipment',
      value: stats?.equipment?.total || 0,
      icon: 'package-variant',
      color: colors.warning.main,
      bgColor: colors.warning.bg,
      subtitle: `${stats?.equipment?.verified || 0} verified`,
    },
    {
      id: 'users',
      label: 'Total Users',
      value: stats?.users?.total || 0,
      icon: 'account-group',
      color: colors.info.main,
      bgColor: colors.info.bg,
      subtitle: `${stats?.users?.vendors || 0} vendors`,
    },
    {
      id: 'bookings',
      label: 'Active Bookings',
      value: stats?.bookings?.active || 0,
      icon: 'calendar-check',
      color: colors.success.main,
      bgColor: colors.success.bg,
      subtitle: `${stats?.bookings?.total || 0} total`,
    },
    {
      id: 'revenue',
      label: 'Total Revenue',
      value: `${(stats?.bookings?.totalRevenue || 0).toFixed(2)} ETB`,
      icon: 'cash',
      color: colors.secondary.main,
      bgColor: colors.secondary[50],
      subtitle: `${stats?.bookings?.completed || 0} completed`,
    },
  ], [stats]);

  // Check admin access
  if (userInfo?.role !== 'admin') {
    return (
      <View style={styles.container}>
        <EmptyState
          icon="shield-lock"
          title="Admin Access Required"
          description="You don't have permission to access this area"
          actionLabel="Go Back"
          onActionPress={() => navigation.goBack()}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={colors.gradients.dark}
        style={styles.headerGradient}
      >
        <View style={styles.headerContent}>
          <View>
            <Heading2 color={colors.text.inverse}>Admin Dashboard</Heading2>
            <Caption color={colors.text.inverse} style={styles.headerSubtitle}>
              Welcome, {userInfo?.full_name || 'Administrator'}
            </Caption>
          </View>
          <TouchableOpacity onPress={onRefresh} style={styles.refreshButton}>
            <MaterialCommunityIcons name="refresh" size={24} color={colors.text.inverse} />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Error State */}
        {error && !loading && (
          <Card variant="outlined" padding="md" style={styles.errorCard}>
            <View style={styles.errorContent}>
              <MaterialCommunityIcons name="alert-circle" size={24} color={colors.error.main} />
              <View style={styles.errorText}>
                <Body color={colors.error.main}>{error}</Body>
                <Button variant="ghost" size="sm" onPress={fetchStats}>
                  Retry
                </Button>
              </View>
            </View>
          </Card>
        )}

        {/* Stats Cards */}
        <View style={styles.section}>
          <Heading3 style={styles.sectionTitle}>Overview</Heading3>
          {loading && !stats ? (
            <View style={styles.statsGrid}>
              {[1, 2, 3, 4].map(i => (
                <SkeletonCard key={i} style={styles.statCardSkeleton} />
              ))}
            </View>
          ) : (
            <View style={styles.statsGrid}>
              {statCards.map(stat => (
                <StatCard key={stat.id} {...stat} />
              ))}
            </View>
          )}
        </View>

        {/* Admin Actions */}
        <View style={styles.section}>
          <Heading3 style={styles.sectionTitle}>Administration Tools</Heading3>
          {loading && !stats ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : (
            adminActions.map(action => (
              <ActionCard
                key={action.id}
                {...action}
                onPress={() => navigation.navigate(action.screen)}
              />
            ))
          )}
        </View>

        <View style={{ height: spacing[12] }} />
      </ScrollView>
    </View>
  );
};

// Memoized Stat Card Component
const StatCard = React.memo(({ label, value, icon, color, bgColor, subtitle }) => (
  <Card variant="elevated" padding="md" style={styles.statCard}>
    <View style={[styles.statIconContainer, { backgroundColor: bgColor }]}>
      <MaterialCommunityIcons name={icon} size={28} color={color} />
    </View>
    <Body style={styles.statValue}>{value}</Body>
    <Caption color={colors.text.secondary} style={styles.statLabel}>
      {label}
    </Caption>
    {subtitle && (
      <Caption color={colors.text.hint} style={styles.statSubtitle}>
        {subtitle}
      </Caption>
    )}
  </Card>
));

// Memoized Action Card Component
const ActionCard = React.memo(({ title, description, icon, color, badge, urgent, onPress }) => (
  <Card variant="elevated" padding="none" onPress={onPress} style={styles.actionCard}>
    <View style={styles.actionCardContent}>
      <View style={[styles.actionIconContainer, { backgroundColor: color + '15' }]}>
        <MaterialCommunityIcons name={icon} size={24} color={color} />
      </View>
      
      <View style={styles.actionInfo}>
        <Body weight="semibold">{title}</Body>
        <Caption color={colors.text.secondary}>{description}</Caption>
      </View>

      <View style={styles.actionRight}>
        {badge > 0 && (
          <View style={[
            styles.badge,
            { backgroundColor: urgent ? colors.error.main : colors.primary }
          ]}>
            <Caption color={colors.text.inverse} weight="bold">
              {badge}
            </Caption>
          </View>
        )}
        <MaterialCommunityIcons 
          name="chevron-right" 
          size={24} 
          color={colors.text.secondary} 
        />
      </View>
    </View>
  </Card>
));

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface.background,
  },
  headerGradient: {
    paddingTop: spacing[12],
    paddingBottom: spacing[6],
    paddingHorizontal: spacing[5],
    borderBottomLeftRadius: spacing.component.radius['2xl'],
    borderBottomRightRadius: spacing.component.radius['2xl'],
    ...shadows.lg,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerSubtitle: {
    marginTop: spacing[1],
    opacity: 0.8,
  },
  refreshButton: {
    width: 44,
    height: 44,
    borderRadius: spacing.component.radius.full,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[5],
  },
  errorCard: {
    marginBottom: spacing[5],
    borderColor: colors.error.main,
  },
  errorContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  errorText: {
    flex: 1,
  },
  section: {
    marginBottom: spacing[6],
  },
  sectionTitle: {
    marginBottom: spacing[4],
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[3],
  },
  statCard: {
    width: `48%`,
    minWidth: 150,
    alignItems: 'center',
  },
  statCardSkeleton: {
    width: `48%`,
    height: 120,
  },
  statIconContainer: {
    width: 56,
    height: 56,
    borderRadius: spacing.component.radius.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing[3],
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: spacing[1],
  },
  statLabel: {
    textAlign: 'center',
  },
  statSubtitle: {
    marginTop: spacing[1],
    fontSize: 11,
  },
  actionCard: {
    marginBottom: spacing[3],
  },
  actionCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing[4],
  },
  actionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: spacing.component.radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing[4],
  },
  actionInfo: {
    flex: 1,
  },
  actionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  badge: {
    minWidth: 24,
    height: 24,
    borderRadius: spacing.component.radius.full,
    paddingHorizontal: spacing[2],
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default React.memo(AdminDashboardScreenEnhanced);
