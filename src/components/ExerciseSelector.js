import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, fontSize } from '../theme/colors';
import { exercisesByBodyPart } from '../data/mockData';

const ExerciseSelector = ({ selectedParts, onAddExercise }) => {
  const [open, setOpen] = useState(false);

  // Flatten available exercises based on selected body parts
  // Fallback to all if none selected, or returning empty. For now, empty until user selects body part.
  let availableExercises = [];

  if (selectedParts.length === 0) {
    // If no body part is selected, maybe show all or show nothing?
    // Let's show a prompt to select a body part.
  } else {
    selectedParts.forEach(part => {
      if (exercisesByBodyPart[part]) {
        availableExercises = [...availableExercises, ...exercisesByBodyPart[part]];
      }
    });
  }

  if (selectedParts.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Select a body part to add exercises.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.trigger}
        onPress={() => setOpen(!open)}
        activeOpacity={0.7}
      >
        <Text style={styles.triggerText}>+ Add Exercise</Text>
        <Ionicons
          name={open ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={colors.primary}
        />
      </TouchableOpacity>

      {open && (
        <View style={styles.menu}>
          {availableExercises.map((opt) => (
            <TouchableOpacity
              key={opt.id}
              style={styles.menuItem}
              onPress={() => {
                onAddExercise(opt);
                setOpen(false);
              }}
            >
              <Text style={styles.menuItemText}>{opt.label}</Text>
              <Ionicons name="add-circle-outline" size={20} color={colors.primary} />
            </TouchableOpacity>
          ))}
          {availableExercises.length === 0 && (
            <View style={styles.menuItem}>
              <Text style={styles.emptyText}>No exercises found.</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  emptyContainer: {
    padding: spacing.md,
    backgroundColor: colors.bgInput,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.borderLight,
    borderStyle: 'dashed',
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
  },
  container: {
    marginBottom: spacing.lg,
    zIndex: 50, // Less than body parts just in case
  },
  trigger: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.primaryDark,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  triggerText: {
    fontSize: fontSize.md,
    color: colors.primary,
    fontWeight: '600',
  },
  menu: {
    marginTop: spacing.xs,
    backgroundColor: colors.bgElevated,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  menuItemText: {
    fontSize: fontSize.md,
    color: colors.textPrimary,
  },
});

export default ExerciseSelector;
