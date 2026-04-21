/**
 * LeaderboardRow Component
 * A single row in the leaderboard list.
 * Highlights the current user and shows medal icons for top 3.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, fontSize } from '../theme/colors';

const getMedalColor = (rank) => {
  if (rank === 1) return colors.gold;
  if (rank === 2) return colors.silver;
  if (rank === 3) return colors.bronze;
  return null;
};

const LeaderboardRow = ({ rank, name, score, title, distance, isCurrentUser }) => {
  const medalColor = getMedalColor(rank);
  const hasDistance = typeof distance === 'number';

  return (
    <View
      style={[
        styles.row,
        isCurrentUser && styles.highlighted,
      ]}
    >
      {/* Rank */}
      <View style={styles.rankWrap}>
        {medalColor ? (
          <Ionicons name="trophy" size={20} color={medalColor} />
        ) : (
          <Text style={styles.rankText}>{rank}</Text>
        )}
      </View>

      {/* Avatar placeholder */}
      <View style={[styles.avatar, isCurrentUser && styles.avatarHighlight]}>
        <Text style={styles.avatarText}>{(name || '?').charAt(0)}</Text>
      </View>

      {/* Name */}
      <View style={styles.nameWrap}>
        <Text style={[styles.name, isCurrentUser && styles.nameHighlight]}>
          {name}
          {isCurrentUser ? '  (You)' : ''}
        </Text>
        {(title || hasDistance) ? (
          <Text style={styles.metaText}>
            {title || 'Rookie'}
            {hasDistance ? `  •  ${distance.toFixed(1)} km away` : ''}
          </Text>
        ) : null}
      </View>

      {/* Score */}
      <Text style={[styles.score, isCurrentUser && styles.scoreHighlight]}>
        {Math.round(score || 0).toLocaleString()} pts
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgCard,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  highlighted: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryGlow,
  },
  rankWrap: {
    width: 32,
    alignItems: 'center',
    marginRight: spacing.md,
  },
  rankText: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    backgroundColor: colors.bgElevated,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  avatarHighlight: {
    backgroundColor: colors.primaryDark,
  },
  avatarText: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  nameWrap: {
    flex: 1,
  },
  name: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  metaText: {
    marginTop: 2,
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  nameHighlight: {
    color: colors.primaryLight,
  },
  score: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  scoreHighlight: {
    color: colors.primary,
  },
});

export default LeaderboardRow;
