/**
 * ProfileScreen — User profile view
 * Shows user info, stats, personal records, and progress placeholder.
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, fontSize } from '../theme/colors';
import StatCard from '../components/StatCard';
import SectionHeader from '../components/SectionHeader';
import ProgressBar from '../components/ProgressBar';
import ActiveWorkoutBanner from '../components/ActiveWorkoutBanner';
import { currentUser, personalRecords, weeklyProgress } from '../data/mockData';

const ProfileScreen = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      <ActiveWorkoutBanner />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarLarge}>
            <Text style={styles.avatarLargeText}>
              {currentUser.name.charAt(0)}
            </Text>
          </View>
          <Text style={styles.name}>{currentUser.name}</Text>
          <Text style={styles.username}>{currentUser.username}</Text>

          {/* Rank pill */}
          <View style={styles.rankPill}>
            <Ionicons name="trophy" size={14} color={colors.gold} />
            <Text style={styles.rankPillText}>Rank #{currentUser.rank}</Text>
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsRow}>
          <StatCard
            icon="barbell-outline"
            label="Workouts"
            value={currentUser.totalWorkouts}
            color={colors.primary}
          />
          <View style={{ width: spacing.md }} />
          <StatCard
            icon="flame-outline"
            label="Streak"
            value={`${currentUser.currentStreak} days`}
            color={colors.warning}
          />
        </View>
        <View style={styles.statsRow}>
          <StatCard
            icon="trophy-outline"
            label="Score"
            value={currentUser.totalScore.toLocaleString()}
            color={colors.accent}
          />
          <View style={{ width: spacing.md }} />
          <StatCard
            icon="medal-outline"
            label="Rank"
            value={`#${currentUser.rank}`}
            color={colors.gold}
          />
        </View>

        {/* Personal Records */}
        <SectionHeader title="Personal Records 🏆" />
        {personalRecords.map((pr, idx) => (
          <View key={idx} style={styles.prCard}>
            <View style={styles.prLeft}>
              <View style={styles.prIcon}>
                <Ionicons name="ribbon-outline" size={20} color={colors.accent} />
              </View>
              <Text style={styles.prExercise}>{pr.exercise}</Text>
            </View>
            <Text style={styles.prWeight}>
              {pr.weight}
              <Text style={styles.prUnit}> {pr.unit}</Text>
            </Text>
          </View>
        ))}

        {/* Progress Graph Placeholder */}
        <SectionHeader title="Activity This Week" />
        <ProgressBar data={weeklyProgress} />

        {/* Settings / Logout placeholder */}
        <View style={styles.menuSection}>
          <TouchableOpacity onPress={() => navigation.navigate('Friends')}>
            <TouchableMenuItem icon="people-outline" label="Friends" />
          </TouchableOpacity>
          <TouchableMenuItem icon="settings-outline" label="Settings" />
          <TouchableMenuItem icon="help-circle-outline" label="Help & Support" />
          <TouchableMenuItem icon="log-out-outline" label="Log Out" danger />
        </View>

        {/* Bottom spacing */}
        <View style={{ height: spacing.xxl }} />
      </ScrollView>
    </View>
  );
};

/**
 * Simple menu item used in the profile section.
 */
const TouchableMenuItem = ({ icon, label, danger = false }) => (
  <TouchableOpacity style={menuStyles.item} activeOpacity={0.7}>
    <View style={menuStyles.left}>
      <Ionicons
        name={icon}
        size={20}
        color={danger ? colors.danger : colors.textSecondary}
      />
      <Text style={[menuStyles.label, danger && menuStyles.labelDanger]}>
        {label}
      </Text>
    </View>
    <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
  </TouchableOpacity>
);

const menuStyles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.bgCard,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    fontSize: fontSize.md,
    color: colors.textPrimary,
    marginLeft: spacing.md,
    fontWeight: '500',
  },
  labelDanger: {
    color: colors.danger,
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scroll: {
    padding: spacing.lg,
    paddingTop: spacing.xxl,
  },

  // Profile header
  profileHeader: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primaryDark,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
    borderWidth: 3,
    borderColor: colors.primary,
  },
  avatarLargeText: {
    fontSize: fontSize.hero,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  name: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  username: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  rankPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.gold + '20',
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginTop: spacing.sm,
  },
  rankPillText: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.gold,
    marginLeft: spacing.xs,
  },

  // Stats
  statsRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },

  // Personal records
  prCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.bgCard,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  prLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  prIcon: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.accentGlow,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  prExercise: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  prWeight: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.accent,
  },
  prUnit: {
    fontSize: fontSize.sm,
    fontWeight: '400',
    color: colors.textSecondary,
  },

  // Menu section
  menuSection: {
    marginTop: spacing.xl,
  },
});

export default ProfileScreen;
