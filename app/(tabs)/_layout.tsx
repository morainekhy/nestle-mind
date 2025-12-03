import React from 'react';
import { Stack } from 'expo-router'; // IMPORTANT: Using Stack, not Tabs

const COLORS = {
  background: '#F0F4F8', 
};

// This layout enforces a Stack structure for all main features, eliminating the tab bar.
export default function LayoutStack() {
  return (
    <Stack
      screenOptions={{
        headerShown: false, // We use custom headers on each screen for full control
        contentStyle: {
            backgroundColor: COLORS.background 
        }
      }}
    >
      {/* These screens are now navigated using router.push() and share the same stack */}
      <Stack.Screen name="index" options={{ title: 'Home' }} />
      <Stack.Screen name="music" options={{ title: 'Music Therapy' }} />
      <Stack.Screen name="timer" options={{ title: 'Focus Timer' }} />
      <Stack.Screen name="notes" options={{ title: 'Journal' }} />
      <Stack.Screen name="mood-tracker" options={{ title: 'Mood Tracker' }} />
    </Stack>
  );
}