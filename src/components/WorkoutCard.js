/**
 * WorkoutCard Component
 * Displays a single exercise entry in the last workout summary.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, fontSize } from '../theme/colors';

const WorkoutCard = ({ exercise, weight, unit = 'kg' }) => {
  return (
    <View style={styles.card}>
      <View style={styles.iconWrap}>
        <Ionicons name="barbell-outline" size={20} color={colors.primary} />
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{exercise}</Text>
        <Text style={styles.detail}>Best Set</Text>
      </View>
      <Text style={styles.weight}>
        {weight}
        <Text style={styles.unit}> {unit}</Text>
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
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
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.primaryGlow,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  detail: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    marginTop: 2,
  },
  weight: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.accent,
  },
  unit: {
    fontSize: fontSize.sm,
    fontWeight: '400',
    color: colors.textSecondary,
  },
});

export default WorkoutCard;
