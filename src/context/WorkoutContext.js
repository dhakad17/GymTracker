import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const WorkoutContext = createContext();

export const useWorkout = () => useContext(WorkoutContext);

const STORAGE_KEY = '@gymrank_workout_session';

export const WorkoutProvider = ({ children }) => {
  const [isActive, setIsActive] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [selectedParts, setSelectedParts] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const intervalRef = useRef(null);

  // 1. Load state from storage on mount
  useEffect(() => {
    const loadState = async () => {
      try {
        const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
        if (jsonValue != null) {
          const saved = JSON.parse(jsonValue);
          setIsActive(saved.isActive);
          setSeconds(saved.seconds || 0);
          setSelectedParts(saved.selectedParts || []);
          setExercises(saved.exercises || []);
          // We don't auto-resume the timer (isRunning) for safety
        }
      } catch (e) {
        console.error('Failed to load workout state');
      } finally {
        setIsLoaded(true);
      }
    };
    loadState();
  }, []);

  // 2. Persist state to storage whenever it changes
  useEffect(() => {
    if (!isLoaded) return;
    const saveState = async () => {
      try {
        const state = { isActive, seconds, selectedParts, exercises };
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (e) {
        console.error('Failed to save workout state');
      }
    };
    saveState();
  }, [isActive, seconds, selectedParts, exercises, isLoaded]);

  // Drive the timer
  useEffect(() => {
    if (isRunning && isActive) {
      intervalRef.current = setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, isActive]);

  /** Call this when user taps Workout tab and no session is active */
  const startSession = useCallback(() => {
    setSeconds(0);
    setSelectedParts([]);
    setExercises([]);
    setIsRunning(true);
    setIsActive(true);
  }, []);

  /** Resume an existing session */
  const resumeSession = useCallback(() => {
    setIsRunning(true);
  }, []);

  /** Discard the whole session, reset everything */
  const discardSession = useCallback(async () => {
    clearInterval(intervalRef.current);
    setIsActive(false);
    setIsRunning(false);
    setSeconds(0);
    setSelectedParts([]);
    setExercises([]);
    await AsyncStorage.removeItem(STORAGE_KEY);
  }, []);

  /** Pause timer without clearing state */
  const pauseTimer = useCallback(() => setIsRunning(false), []);
  const resumeTimer = useCallback(() => setIsRunning(true), []);

  // ---- Exercise Mutation Helpers ----
  const toggleBodyPart = useCallback((part) => {
    setSelectedParts((prev) =>
      prev.includes(part) ? prev.filter((p) => p !== part) : [...prev, part]
    );
  }, []);

  const addExercise = useCallback((exerciseObj) => {
    setExercises((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        exerciseValue: exerciseObj.value,
        exerciseLabel: exerciseObj.label,
        isCollapsed: false,
        sets: [{ id: Date.now().toString() + '_set', reps: '', weight: '' }],
      },
    ]);
  }, []);

  const addSet = useCallback((exerciseId) => {
    setExercises((prev) =>
      prev.map((ex) =>
        ex.id === exerciseId
          ? { ...ex, sets: [...ex.sets, { id: Date.now().toString() + '_set', reps: '', weight: '' }] }
          : ex
      )
    );
  }, []);

  const removeSet = useCallback((exerciseId, setId) => {
    setExercises((prev) =>
      prev.map((ex) =>
        ex.id === exerciseId
          ? { ...ex, sets: ex.sets.filter((s) => s.id !== setId) }
          : ex
      )
    );
  }, []);

  const removeExercise = useCallback((exerciseId) => {
    setExercises((prev) => prev.filter((ex) => ex.id !== exerciseId));
  }, []);

  const updateSet = useCallback((exerciseId, setId, field, value) => {
    setExercises((prev) =>
      prev.map((ex) =>
        ex.id === exerciseId
          ? { ...ex, sets: ex.sets.map((s) => (s.id === setId ? { ...s, [field]: value } : s)) }
          : ex
      )
    );
  }, []);

  const toggleExerciseCollapse = useCallback((exerciseId) => {
    setExercises((prev) =>
      prev.map((ex) =>
        ex.id === exerciseId ? { ...ex, isCollapsed: !ex.isCollapsed } : ex
      )
    );
  }, []);

  /** Build the summary data for WorkoutSummaryScreen */
  const buildWorkoutData = useCallback(() => {
    let totalWeight = 0;
    exercises.forEach((ex) => {
      ex.sets.forEach((set) => {
        totalWeight += (parseInt(set.reps) || 0) * (parseInt(set.weight) || 0);
      });
    });
    return {
      duration: Math.max(1, Math.ceil(seconds / 60)),
      selectedParts,
      exercises,
      totalWeight,
    };
  }, [seconds, selectedParts, exercises]);

  return (
    <WorkoutContext.Provider
      value={{
        isActive,
        isRunning,
        seconds,
        selectedParts,
        exercises,
        startSession,
        resumeSession,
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
      }}
    >
      {children}
    </WorkoutContext.Provider>
  );
};
