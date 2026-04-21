import React, { useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, fontSize } from '../theme/colors';
import WorkoutSummaryCard from '../components/WorkoutSummaryCard';
import PrimaryButton from '../components/PrimaryButton';
import { PostContext } from '../context/PostContext';
import { useWorkout } from '../context/WorkoutContext';
import client from '../api/client';

const WorkoutSummaryScreen = ({ route, navigation }) => {
  const { workoutData } = route.params;
  const { addPost } = useContext(PostContext);
  const { discardSession } = useWorkout();

  const { duration, selectedParts, exercises, totalWeight } = workoutData;
  const totalExercises = exercises.length;

  // Find best highlight
  let bestHighlight = 'Good work!';
  let maxWeight = 0;
  exercises.forEach((ex) => {
    ex.sets.forEach((set) => {
      const w = parseInt(set.weight) || 0;
      if (w > maxWeight) {
        maxWeight = w;
        bestHighlight = `${ex.exerciseLabel} — ${w}kg`;
      }
    });
  });

  // Build payload matching backend JSON tags exactly
  const buildPayload = () => ({
    duration: duration * 60,
    total_weight: totalWeight,
    exercises: exercises.map((ex) => ({
      name: ex.exerciseLabel,
      body_part: selectedParts[0] || 'General',
      sets: ex.sets.map((s) => ({
        reps: parseInt(s.reps) || 0,
        weight: parseInt(s.weight) || 0,
      })),
    })),
  });

  const handlePostWorkout = async () => {
    try {
      const workoutRes = await client.post('/workouts', buildPayload());
      const workoutId = workoutRes.data.workout.id;
      await client.post('/posts', { workout_id: workoutId, image_url: '' });
      await addPost();
      discardSession(); // Reset global workout state
      navigation.popToTop();
      navigation.navigate('Tabs', { screen: 'Feed' });
    } catch (error) {
      const message = error?.response?.data?.error || 'Failed to post workout.';
      console.error('Failed to post workout:', error?.response?.data || error.message);
      Alert.alert('Could Not Post Workout', message);
    }
  };

  const handleSaveOnly = async () => {
    try {
      await client.post('/workouts', buildPayload());
      discardSession(); // Reset global workout state
      navigation.popToTop();
      navigation.navigate('Tabs', { screen: 'Feed' });
    } catch (error) {
      const message = error?.response?.data?.error || 'Failed to save workout.';
      console.error('Failed to save workout:', error?.response?.data || error.message);
      Alert.alert('Could Not Save Workout', message);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />

      <View style={styles.headerBar}>
        <Text style={styles.headerTitle}>Workout Complete 🎉</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Overview */}
        <WorkoutSummaryCard title="Overview" icon="time-outline">
          <View style={styles.row}>
            <Text style={styles.statLabel}>Duration:</Text>
            <Text style={styles.statVal}>{duration} mins</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.statLabel}>Body Parts:</Text>
            <Text style={styles.statVal}>{selectedParts.join(', ') || 'General'}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.statLabel}>Exercises:</Text>
            <Text style={styles.statVal}>{totalExercises}</Text>
          </View>
        </WorkoutSummaryCard>

        {/* Volume */}
        <WorkoutSummaryCard title="Total Volume" icon="barbell-outline">
          <Text style={styles.volumeText}>
            You lifted <Text style={styles.volumeHighlight}>{(totalWeight || 0).toLocaleString()} kg</Text> today 🔥
          </Text>
        </WorkoutSummaryCard>

        {/* Exercise Breakdown */}
        {exercises.length > 0 && (
          <WorkoutSummaryCard title="Breakdown" icon="list-outline">
            {exercises.map((ex, i) => (
              <View key={ex.id || i} style={styles.breakdownRow}>
                <Text style={styles.breakdownName}>{ex.exerciseLabel}</Text>
                <Text style={styles.breakdownSets}>
                  {ex.sets.map((s) => `${s.reps || 0}×${s.weight || 0}kg`).join('  ')}
                </Text>
              </View>
            ))}
          </WorkoutSummaryCard>
        )}

        {/* Highlight */}
        {maxWeight > 0 && (
          <WorkoutSummaryCard title="Best Set" icon="star-outline">
            <View style={styles.highlightBlock}>
              <Text style={styles.bestVal}>{bestHighlight}</Text>
            </View>
          </WorkoutSummaryCard>
        )}

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actionWrap}>
        <PrimaryButton
          title="Save Only"
          variant="outline"
          onPress={handleSaveOnly}
          style={styles.actionBtn}
        />
        <View style={{ width: spacing.md }} />
        <PrimaryButton
          title="Post to Feed"
          onPress={handlePostWorkout}
          style={styles.actionBtn}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  headerBar: {
    paddingTop: Platform.OS === 'ios' ? 60 : 44,
    paddingBottom: spacing.md,
    alignItems: 'center',
    backgroundColor: colors.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: fontSize.lg,
    fontWeight: '800',
    color: colors.primary,
  },
  scroll: { padding: spacing.lg },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  statLabel: { color: colors.textSecondary, fontSize: fontSize.md },
  statVal: { color: colors.textPrimary, fontSize: fontSize.md, fontWeight: '600' },
  volumeText: {
    fontSize: fontSize.lg,
    color: colors.textPrimary,
    textAlign: 'center',
    marginVertical: spacing.sm,
  },
  volumeHighlight: { color: colors.gold, fontWeight: '800' },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    flexWrap: 'wrap',
  },
  breakdownName: { color: colors.textPrimary, fontSize: fontSize.sm, fontWeight: '600' },
  breakdownSets: { color: colors.textSecondary, fontSize: fontSize.sm },
  highlightBlock: {
    backgroundColor: colors.gold + '1a',
    padding: spacing.md,
    borderRadius: borderRadius.sm,
  },
  bestVal: { color: colors.gold, fontSize: fontSize.md, fontWeight: '700' },
  actionWrap: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    padding: spacing.lg,
    paddingBottom: Platform.OS === 'ios' ? 36 : spacing.lg,
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  actionBtn: { flex: 1 },
});

export default WorkoutSummaryScreen;
