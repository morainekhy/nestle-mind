import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, SafeAreaView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();

  // Toggles
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkModeEnabled, setDarkModeEnabled] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [pomodoroReminders, setPomodoroReminders] = useState(true);

  const resetAppData = async () => {
    Alert.alert(
      'Reset App Data',
      'Are you sure you want to clear all your data? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.clear();
              Alert.alert('Reset Complete', 'All app data has been cleared.');
              router.replace('/'); // Go back to home
            } catch (error) {
              console.error('Error clearing storage:', error);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back-outline" size={28} color="#2D3748" />
        </TouchableOpacity>
        <Text style={styles.headerText}>Settings</Text>
      </View>

      {/* App Preferences */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferences</Text>

        <View style={styles.option}>
          <Text style={styles.optionText}>Enable Notifications</Text>
          <Switch
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
            thumbColor="#6295E2"
          />
        </View>

        <View style={styles.option}>
          <Text style={styles.optionText}>Dark Mode</Text>
          <Switch
            value={darkModeEnabled}
            onValueChange={setDarkModeEnabled}
            thumbColor="#6295E2"
          />
        </View>

        <View style={styles.option}>
          <Text style={styles.optionText}>Music Therapy Sounds</Text>
          <Switch
            value={musicEnabled}
            onValueChange={setMusicEnabled}
            thumbColor="#6295E2"
          />
        </View>

        <View style={styles.option}>
          <Text style={styles.optionText}>Pomodoro Reminders</Text>
          <Switch
            value={pomodoroReminders}
            onValueChange={setPomodoroReminders}
            thumbColor="#6295E2"
          />
        </View>
      </View>

      {/* Danger Zone */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Danger Zone</Text>
        <TouchableOpacity style={[styles.option, styles.resetButton]} onPress={resetAppData}>
          <Text style={[styles.optionText, { color: '#EF4444' }]}>Reset App Data</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4F8' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#B0C0D030',
    paddingHorizontal: 15,
  },
  backButton: { padding: 5 },
  headerText: { fontSize: 22, fontWeight: '700', marginLeft: 10, color: '#2D3748' },

  section: { marginTop: 20, paddingHorizontal: 15 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#2D3748', marginBottom: 10 },

  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginTop: 10,
    shadowColor: '#B0C0D0',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 2,
  },
  optionText: { fontSize: 16, color: '#2D3748' },

  resetButton: { justifyContent: 'center' },
});