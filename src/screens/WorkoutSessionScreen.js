import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, fontSize } from '../theme/colors';
import PrimaryButton from '../components/PrimaryButton';
import BodyPartSelector from '../components/BodyPartSelector';
import ExerciseSelector from '../components/ExerciseSelector';
import SetInputRow from '../components/SetInputRow';
import { useWorkout } from '../context/WorkoutContext';

const formatTime = (secs) => {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

const WorkoutSessionScreen = ({ navigation }) => {
  const {
    isActive,
    isRunning,
    seconds,
    selectedParts,
    exercises,
    startSession,
    discardSession,
    pauseTimer,
    resumeTimer,
    toggleBodyPart,
    addExercise,
    addSet,
    removeSet,
    removeExercise,
    updateSet,
    toggleExerciseCollapse,
    buildWorkoutData,
    setIsActive,
  } = useWorkout();

  const [finishModalVisible, setFinishModalVisible] = useState(false);

  // If no active session yet, show the Start screen
  if (!isActive) {
    return (
      <View style={styles.startContainer}>
        <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
        <Ionicons name="barbell-outline" size={72} color={colors.primary} style={{ marginBottom: spacing.lg }} />
        <Text style={styles.startTitle}>Ready to Train?</Text>
        <Text style={styles.startSubtitle}>Start a new workout session and log your sets in real time.</Text>
        <TouchableOpacity style={styles.startBtn} onPress={startSession} activeOpacity={0.85}>
          <Ionicons name="play-circle" size={24} color="#fff" />
          <Text style={styles.startBtnText}>Start Workout</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleEndPress = () => {
    pauseTimer();
    setFinishModalVisible(true);
  };

  const handleFinishConfirm = () => {
    const workoutData = buildWorkoutData();
    setFinishModalVisible(false);
    setIsActive(false); // Mark session done before navigating
    navigation.navigate('WorkoutSummary', { workoutData });
  };

  const handleDiscard = () => {
    Alert.alert(
      'Discard Workout?',
      'All progress will be lost.',
      [
        { text: 'Keep Going', style: 'cancel', onPress: () => resumeTimer() },
        { text: 'Discard', style: 'destructive', onPress: () => { discardSession(); setFinishModalVisible(false); } },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />

      {/* Timer Bar */}
      <View style={styles.timerBar}>
        <View style={styles.timerInfo}>
          <Text style={styles.timerLabel}>ACTIVE SESSION</Text>
          <Text style={styles.timerText}>{formatTime(seconds)}</Text>
        </View>
        <View style={styles.timerActions}>
          <TouchableOpacity style={styles.timerBtn} onPress={isRunning ? pauseTimer : resumeTimer}>
            <Ionicons name={isRunning ? 'pause' : 'play'} size={20} color={colors.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.endBtn} onPress={handleEndPress}>
            <Text style={styles.endBtnText}>End</Text>
          </TouchableOpacity>
        </View>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          <BodyPartSelector selectedParts={selectedParts} onTogglePart={toggleBodyPart} />
          <ExerciseSelector selectedParts={selectedParts} onAddExercise={addExercise} />

          {exercises.map((ex) => (
            <View key={ex.id} style={styles.exerciseBlock}>
              <View style={styles.exerciseHeader}>
                <Text style={styles.exerciseTitle}>{ex.exerciseLabel}</Text>
                <View style={styles.exerciseHeaderActions}>
                  <TouchableOpacity onPress={() => toggleExerciseCollapse(ex.id)} style={styles.actionIconBtn}>
                    <Ionicons
                      name={ex.isCollapsed ? 'chevron-down' : 'chevron-up'}
                      size={20}
                      color={colors.textSecondary}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => removeExercise(ex.id)} style={styles.actionIconBtn}>
                    <Ionicons name="trash-outline" size={20} color={colors.danger} />
                  </TouchableOpacity>
                </View>
              </View>

              {ex.isCollapsed ? (
                <View style={styles.collapsedSummary}>
                  <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
                  <Text style={styles.summaryText}>
                    {'  '}{ex.sets.map((s) => `${s.reps || 0} × ${s.weight || 0}kg`).join('  •  ')}
                  </Text>
                </View>
              ) : (
                <>
                  {ex.sets.map((set, index) => (
                    <SetInputRow
                      key={set.id}
                      set={set}
                      index={index}
                      onUpdate={(setId, field, val) => updateSet(ex.id, setId, field, val)}
                      onRemove={(setId) => removeSet(ex.id, setId)}
                      disableRemove={ex.sets.length === 1}
                    />
                  ))}
                  <TouchableOpacity style={styles.addSetBtn} onPress={() => addSet(ex.id)} activeOpacity={0.7}>
                    <Ionicons name="add-circle-outline" size={18} color={colors.primary} />
                    <Text style={styles.addSetText}>Add Set</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.finishExerciseBtn}
                    onPress={() => toggleExerciseCollapse(ex.id)}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="checkmark-circle-outline" size={18} color="#fff" />
                    <Text style={styles.finishExerciseText}>Done — Finish Exercise</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          ))}

          <View style={{ height: 120 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* End Workout Modal */}
      <Modal visible={finishModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Finish Workout?</Text>
            <Text style={styles.modalSub}>
              {exercises.length === 0
                ? 'No exercises logged yet.'
                : `${exercises.length} exercise${exercises.length > 1 ? 's' : ''} logged.`}
            </Text>
            <TouchableOpacity style={styles.confirmBtn} onPress={handleFinishConfirm}>
              <Text style={styles.confirmBtnText}>✓ Finish & See Summary</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => { resumeTimer(); setFinishModalVisible(false); }}>
              <Text style={styles.cancelBtnText}>Keep Going</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleDiscard}>
              <Text style={styles.discardText}>Discard workout</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  // Start screen
  startContainer: {
    flex: 1,
    backgroundColor: colors.bg,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  startTitle: {
    fontSize: fontSize.xxl,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  startSubtitle: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: 22,
  },
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
    gap: spacing.sm,
  },
  startBtnText: {
    color: '#fff',
    fontSize: fontSize.lg,
    fontWeight: '700',
  },
  // Session screen
  container: { flex: 1, backgroundColor: colors.bg },
  timerBar: {
    backgroundColor: colors.bgCard,
    paddingTop: Platform.OS === 'ios' ? 60 : 44,
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  timerInfo: { flex: 1 },
  timerLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  timerText: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  timerActions: { flexDirection: 'row', alignItems: 'center' },
  timerBtn: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    backgroundColor: colors.bgElevated,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  endBtn: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    backgroundColor: colors.danger + '22',
    borderWidth: 1,
    borderColor: colors.danger,
    height: 44,
    justifyContent: 'center',
  },
  endBtnText: { color: colors.danger, fontWeight: '700', fontSize: fontSize.md },
  scroll: { padding: spacing.lg },
  exerciseBlock: {
    backgroundColor: colors.bgCard,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  exerciseTitle: { fontSize: fontSize.md, fontWeight: '700', color: colors.textPrimary, flex: 1 },
  exerciseHeaderActions: { flexDirection: 'row', alignItems: 'center' },
  actionIconBtn: { marginLeft: spacing.md },
  collapsedSummary: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.xs, flexWrap: 'wrap' },
  summaryText: { color: colors.textSecondary, fontSize: fontSize.sm, fontStyle: 'italic', flex: 1 },
  addSetBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: spacing.sm, marginTop: spacing.xs,
  },
  addSetText: { fontSize: fontSize.sm, color: colors.primary, fontWeight: '600', marginLeft: spacing.xs },
  finishExerciseBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.primary, borderRadius: borderRadius.md,
    paddingVertical: spacing.sm, marginTop: spacing.sm,
  },
  finishExerciseText: { fontSize: fontSize.sm, color: '#fff', fontWeight: '700', marginLeft: spacing.xs },
  // Modal
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center', alignItems: 'center', padding: spacing.lg,
  },
  modalContent: {
    width: '100%', backgroundColor: colors.bgCard,
    borderRadius: borderRadius.xl, padding: spacing.xl,
    borderWidth: 1, borderColor: colors.border,
  },
  modalTitle: {
    fontSize: fontSize.xl, fontWeight: '800', color: colors.textPrimary,
    marginBottom: spacing.sm, textAlign: 'center',
  },
  modalSub: {
    fontSize: fontSize.md, color: colors.textSecondary,
    marginBottom: spacing.lg, textAlign: 'center',
  },
  confirmBtn: {
    backgroundColor: colors.primary, borderRadius: borderRadius.md,
    paddingVertical: spacing.md, alignItems: 'center', marginBottom: spacing.sm,
  },
  confirmBtnText: { color: '#fff', fontWeight: '700', fontSize: fontSize.md },
  cancelBtn: {
    backgroundColor: colors.bgElevated, borderRadius: borderRadius.md,
    paddingVertical: spacing.md, alignItems: 'center',
    marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border,
  },
  cancelBtnText: { color: colors.textPrimary, fontWeight: '600', fontSize: fontSize.md },
  discardText: { textAlign: 'center', color: colors.danger, fontSize: fontSize.sm, paddingVertical: spacing.sm },
});

export default WorkoutSessionScreen;
