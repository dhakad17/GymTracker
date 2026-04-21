/**
 * ProgressBar Component
 * A simple horizontal progress bar placeholder for the weekly graph.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, borderRadius, fontSize } from '../theme/colors';

const ProgressBar = ({ data }) => {
  const maxScore = Math.max(...data.map((d) => d.score));

  return (
    <View style={styles.container}>
      {data.map((item, index) => {
        const height = maxScore > 0 ? (item.score / maxScore) * 100 : 0;
        return (
          <View key={index} style={styles.barWrap}>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  {
                    height: `${Math.max(height, 4)}%`,
                    backgroundColor: item.score > 0 ? colors.primary : colors.border,
                  },
                ]}
              />
            </View>
            <Text style={styles.label}>{item.day}</Text>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    backgroundColor: colors.bgCard,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    paddingTop: spacing.lg,
    height: 160,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  barWrap: {
    flex: 1,
    alignItems: 'center',
  },
  barTrack: {
    width: 20,
    height: 90,
    backgroundColor: colors.bgInput,
    borderRadius: borderRadius.sm,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: borderRadius.sm,
  },
  label: {
    marginTop: spacing.xs,
    fontSize: fontSize.xs,
    color: colors.textMuted,
    fontWeight: '600',
  },
});

export default ProgressBar;
