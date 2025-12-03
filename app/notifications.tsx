import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';

const dummyNotifications = [
  { id: '1', title: 'Reminder', description: 'Time to check your mood journal!' },
  { id: '2', title: 'New Feature', description: 'Music Therapy added to your dashboard.' },
  { id: '3', title: 'Tip', description: 'Try focusing for 25 minutes with the Pomodoro Timer.' },
];

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back-outline" size={28} color="#2D3748" />
        </TouchableOpacity>
        <Text style={styles.headerText}>Notifications</Text>
      </View>

      {/* List */}
      <FlatList
        data={dummyNotifications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 15 }}
        renderItem={({ item }) => (
          <View style={styles.notificationCard}>
            <Text style={styles.notificationTitle}>{item.title}</Text>
            <Text style={styles.notificationDesc}>{item.description}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4F8' },
  header: { flexDirection: 'row', alignItems: 'center', paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: '#B0C0D030', paddingHorizontal: 15 },
  backButton: { padding: 5 },
  headerText: { fontSize: 22, fontWeight: '700', marginLeft: 10, color: '#2D3748' },
  notificationCard: { backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 10, shadowColor: '#B0C0D0', shadowOpacity: 0.1, shadowRadius: 5, elevation: 2 },
  notificationTitle: { fontSize: 16, fontWeight: '700', marginBottom: 5, color: '#2D3748' },
  notificationDesc: { fontSize: 14, color: '#718096' },
});
