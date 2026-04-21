import React from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, fontSize } from '../theme/colors';

const SetInputRow = ({ set, index, onUpdate, onRemove, disableRemove = false }) => {
  return (
    <View style={styles.setRow}>
      {/* Set Number */}
      <View style={styles.setNumber}>
        <Text style={styles.setNumberText}>{index + 1}</Text>
      </View>

      {/* Reps */}
      <View style={styles.inputWrap}>
        <TextInput
          style={styles.input}
          placeholder="Reps"
          placeholderTextColor={colors.textMuted}
          keyboardType="numeric"
          value={set.reps}
          onChangeText={(val) => onUpdate(set.id, 'reps', val)}
        />
      </View>

      {/* Weight */}
      <View style={styles.inputWrap}>
        <TextInput
          style={styles.input}
          placeholder="Weight (kg)"
          placeholderTextColor={colors.textMuted}
          keyboardType="numeric"
          value={set.weight}
          onChangeText={(val) => onUpdate(set.id, 'weight', val)}
        />
      </View>

      {/* Remove Button */}
      {!disableRemove && (
        <TouchableOpacity
          onPress={() => onRemove(set.id)}
          style={styles.removeBtn}
        >
          <Ionicons name="close-circle" size={22} color={colors.danger} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  setNumber: {
    width: 28,
    height: 28,
    borderRadius: borderRadius.full,
    backgroundColor: colors.bgElevated,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  setNumberText: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.textMuted,
  },
  inputWrap: {
    flex: 1,
    marginRight: spacing.sm,
  },
  input: {
    backgroundColor: colors.bgInput,
    borderRadius: borderRadius.sm,
    padding: spacing.sm,
    paddingHorizontal: spacing.md,
    fontSize: fontSize.md,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  removeBtn: {
    padding: spacing.xs,
  },
});

export default SetInputRow;
