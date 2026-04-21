import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { colors, spacing, borderRadius, fontSize } from '../theme/colors';
import { bodyPartsList } from '../data/mockData';

const BodyPartSelector = ({ selectedParts, onTogglePart }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Select Body Parts</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {bodyPartsList.map((part) => {
          const isSelected = selectedParts.includes(part);
          return (
            <TouchableOpacity
              key={part}
              activeOpacity={0.7}
              onPress={() => onTogglePart(part)}
              style={[
                styles.chip,
                isSelected && styles.chipActive
              ]}
            >
              <Text style={[
                styles.chipText,
                isSelected && styles.chipTextActive
              ]}>
                {part}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.lg,
  },
  label: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  scroll: {
    paddingVertical: spacing.xs,
  },
  chip: {
    backgroundColor: colors.bgElevated,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    marginRight: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primaryGlow,
    borderColor: colors.primary,
  },
  chipText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  chipTextActive: {
    color: colors.primary,
  },
});

export default BodyPartSelector;
