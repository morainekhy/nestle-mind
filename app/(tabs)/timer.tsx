import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router'; 

// Constants
const { width } = Dimensions.get('window');
const CIRCLE_SIZE = width * 0.7;

const COLORS = {
  background: '#F0F4F8', 
  primary: '#6295E2',    
  text: '#2D3748',       
  white: '#FFFFFF',      
  shadow: '#B0C0D0',     
  secondaryText: '#718096', 
  green: '#5cb85c',      // Focus color
  blue: '#5bc0de',       // Short Break color
  purple: '#9370DB',     // Long Break color
  card: '#FFFFFF',
};

// Timer settings (seconds)
const TIME_SETTINGS = {
  focus: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
};

type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

// Helper: format MM:SS
const formatTime = (totalSeconds: number): string => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2,'0')}:${seconds.toString().padStart(2,'0')}`;
};

export default function TimerScreen() {
  const insets = useSafeAreaInsets();

  const [mode, setMode] = useState<TimerMode>('focus');
  const [timeRemaining, setTimeRemaining] = useState(TIME_SETTINGS[mode]);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const currentPrimaryColor =
    mode === 'focus' ? COLORS.green :
    mode === 'shortBreak' ? COLORS.blue :
    COLORS.purple;

  const modeLabel =
    mode === 'focus' ? 'Focus' :
    mode === 'shortBreak' ? 'Short Break' :
    'Long Break';

  // --- Handlers ---
  const handleTimerCompletion = useCallback((completedMode: TimerMode) => {
    setSessionCount(prev => {
      let nextMode: TimerMode;
      let newSessionCount = prev;

      if (completedMode === 'focus') {
        newSessionCount += 1;
        nextMode = newSessionCount % 4 === 0 ? 'longBreak' : 'shortBreak';
        Alert.alert(
          `Focus Session #${newSessionCount} Complete!`,
          `Starting ${nextMode === 'longBreak' ? 'Long' : 'Short'} Break.`
        );
      } else {
        nextMode = 'focus';
        Alert.alert(`Break Over!`, `Time to start Focus Session #${newSessionCount + 1}.`);
      }

      setMode(nextMode);
      return newSessionCount;
    });
  }, []);

  const handleTick = useCallback(() => {
    setTimeRemaining(prev => {
      if (prev <= 1) {
        clearInterval(intervalRef.current!);
        setIsRunning(false);
        handleTimerCompletion(mode);
        return 0;
      }
      return prev - 1;
    });
  }, [mode, handleTimerCompletion]);

  const handleReset = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsRunning(false);
    setTimeRemaining(TIME_SETTINGS[mode]);
  }, [mode]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(handleTick, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, handleTick]);

  useEffect(() => {
    handleReset();
  }, [mode, handleReset]);

  const handleStartPause = () => {
    if (timeRemaining === 0) handleReset();
    setIsRunning(prev => !prev);
  };

  const handleSkip = () => {
    if (mode === 'focus') {
      Alert.alert(
        "Session Incomplete",
        "Are you sure you want to skip the remaining focus time?",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Skip", onPress: () => handleTimerCompletion(mode) }
        ]
      );
    } else {
      handleTimerCompletion(mode);
    }
  };

  // --- Mode Selector ---
  const renderModeSelector = () => (
    <View style={styles.modeSelector}>
      {Object.keys(TIME_SETTINGS).map((key) => {
        const currentKey = key as TimerMode;
        return (
          <TouchableOpacity
            key={key}
            style={[styles.modeButton, mode === currentKey && styles.modeButtonActive]}
            onPress={() => {
              if (isRunning) {
                Alert.alert(
                  "Stop Timer?",
                  "Switching modes will stop the current timer. Continue?",
                  [
                    { text: "Cancel", style: "cancel" },
                    { text: "Yes", onPress: () => setMode(currentKey) }
                  ]
                );
              } else {
                setMode(currentKey);
              }
            }}
          >
            <Text style={[styles.modeText, mode === currentKey && styles.modeTextActive]}>
              {currentKey === 'focus' ? 'Focus' : currentKey === 'shortBreak' ? 'Short Break' : 'Long Break'}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  return (
    <View style={styles.fullContainer}>
      {/* Header */}
      <View style={[styles.customHeader, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back-outline" size={28} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerText}>Focus Timer</Text>
      </View>

      <View style={styles.contentContainer}>
        {renderModeSelector()}

        {/* Timer Circle */}
        <View style={styles.timerWrapper}>
          <View style={[styles.timerCircle, { borderColor: currentPrimaryColor + '30' }]}>
            <View style={styles.timerFace}>
              <Text style={styles.timerTime}>{formatTime(timeRemaining)}</Text>
              <Text style={[styles.timerLabel, { color: currentPrimaryColor }]}>{modeLabel}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sessionCountText}>Completed Sessions: {sessionCount}</Text>

        {/* Controls */}
        <View style={styles.controlsRow}>
          <TouchableOpacity style={[styles.controlButton, { backgroundColor: COLORS.secondaryText + '20' }]} onPress={handleReset}>
            <Ionicons name="reload-outline" size={30} color={COLORS.secondaryText} />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.playPauseButton, { backgroundColor: currentPrimaryColor }]} onPress={handleStartPause}>
            <Ionicons name={isRunning ? "pause" : "play"} size={40} color={COLORS.white} />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.controlButton, { backgroundColor: COLORS.secondaryText + '20' }]} onPress={handleSkip}>
            <Ionicons name="play-forward-outline" size={30} color={COLORS.secondaryText} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fullContainer: { flex: 1, backgroundColor: COLORS.background },

  customHeader: {
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 10,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.shadow + '30',
    elevation: 3,
    shadowColor: COLORS.text,
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  backButton: { padding: 10, marginRight: 10 },
  headerText: { fontSize: 24, fontWeight: '700', color: COLORS.text, flex: 1 },

  contentContainer: { flex: 1, padding: 20, alignItems: 'center' },

  modeSelector: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 30,
    padding: 5,
    marginBottom: 40,
    shadowColor: COLORS.shadow,
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 2,
  },
  modeButton: { paddingVertical: 10, paddingHorizontal: 18, borderRadius: 30 },
  modeButtonActive: { backgroundColor: COLORS.primary },
  modeText: { fontSize: 14, fontWeight: '600', color: COLORS.secondaryText },
  modeTextActive: { color: COLORS.white },

  timerWrapper: { width: CIRCLE_SIZE, height: CIRCLE_SIZE, marginBottom: 50, justifyContent: 'center', alignItems: 'center' },
  timerCircle: { width: '100%', height: '100%', borderRadius: CIRCLE_SIZE / 2, borderWidth: 15, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.card },
  timerFace: { position: 'absolute', justifyContent: 'center', alignItems: 'center' },
  timerTime: { fontSize: 70, fontWeight: '200', color: COLORS.text },
  timerLabel: { fontSize: 18, fontWeight: '700', marginTop: 5 },

  sessionCountText: { fontSize: 16, color: COLORS.secondaryText, marginBottom: 40 },

  controlsRow: { flexDirection: 'row', width: '80%', justifyContent: 'space-around', alignItems: 'center' },
  controlButton: { width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center' },
  playPauseButton: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 5 },
});