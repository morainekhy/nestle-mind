import { Stack } from "expo-router";

// This is the top-level layout, defining a stack for the entire application.
// This structure ensures all screens are part of a sequential stack flow.
export default function RootLayout() {
  return (
    <Stack>
      {/* 1. The main feature group (Home, Timer, Music, etc.) */}
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      
      {/* 2. Modal screens, which slide up over the main stack */}
      <Stack.Screen name="settings" options={{ presentation: 'modal', headerShown: false }} />
      <Stack.Screen name="notifications" options={{ presentation: 'modal', headerShown: false }} />
      <Stack.Screen name="users" options={{ presentation: 'modal', headerShown: false }} />
    </Stack>
  );
}