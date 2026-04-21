import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, fontSize } from '../theme/colors';

const FeedCard = ({ post, onLike, onComment }) => {
  // Safely derive display values from both flat mock data and nested API responses
  const username =
    typeof post.user === 'string'
      ? post.user
      : post.user?.name || 'Athlete';

  const initial = username.charAt(0).toUpperCase();

  // API response nests stats inside post.workout; mock data is flat
  const duration = post.duration ?? post.workout?.duration ?? 0;
  const exerciseCount = post.exercises ?? post.workout?.exercises?.length ?? 0;
  const totalWeight =
    post.totalWeight ?? post.total_weight ?? post.workout?.total_weight ?? 0;
  const likeCount = Array.isArray(post.likes) ? post.likes.length : (post.likes ?? 0);
  const commentCount = Array.isArray(post.comments) ? post.comments.length : (post.comments ?? 0);
  const highlight = post.highlight ?? (post.workout?.exercises?.[0]?.name ? `${post.workout.exercises[0].name}` : 'Great session!');

  const timestamp = post.timestamp
    ? post.timestamp
    : post.created_at
    ? new Date(post.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
    : '';

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
        <View style={styles.headerTextWrap}>
          <Text style={styles.username}>{username}</Text>
          <Text style={styles.timestamp}>{timestamp}</Text>
        </View>
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
          <Text style={styles.statText}>{duration} mins</Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons name="barbell-outline" size={14} color={colors.textSecondary} />
          <Text style={styles.statText}>{exerciseCount} exercises</Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons name="speedometer-outline" size={14} color={colors.textSecondary} />
          <Text style={styles.statText}>{(totalWeight || 0).toLocaleString()} kg</Text>
        </View>
      </View>

      {/* Highlight */}
      {!!highlight && (
        <View style={styles.highlightBlock}>
          <Ionicons name="star" size={14} color={colors.gold} />
          <Text style={styles.highlightText}>{highlight}</Text>
        </View>
      )}

      <View style={styles.divider} />

      {/* Actions */}
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => onLike && onLike(post.id)}
        >
          <Ionicons name="heart-outline" size={22} color={colors.textSecondary} />
          <Text style={styles.actionText}>{likeCount}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => onComment && onComment(post.id)}
        >
          <Ionicons name="chatbubble-outline" size={20} color={colors.textSecondary} />
          <Text style={styles.actionText}>{commentCount}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgCard,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primaryDark,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  avatarText: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  headerTextWrap: { flex: 1 },
  username: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  timestamp: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.md,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgElevated,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.md,
    marginRight: spacing.xs,
    marginBottom: spacing.xs,
  },
  statText: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginLeft: 4,
    fontWeight: '600',
  },
  highlightBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.gold + '20',
    padding: spacing.sm,
    borderRadius: borderRadius.sm,
    marginBottom: spacing.md,
  },
  highlightText: {
    fontSize: fontSize.sm,
    color: colors.gold,
    marginLeft: spacing.sm,
    fontWeight: '600',
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginBottom: spacing.md,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: spacing.xl,
    paddingVertical: spacing.xs,
  },
  actionText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginLeft: spacing.xs,
    fontWeight: '500',
  },
});

export default FeedCard;
