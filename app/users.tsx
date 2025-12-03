import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';

export default function UsersScreen() {
  const insets = useSafeAreaInsets();

  // Dummy user settings
  const [userName] = useState('John Doe');
  const [userEmail] = useState('john.doe@example.com');

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => router.replace('/') },
    ]);
  };

  const handleChangePassword = () => {
    Alert.alert('Change Password', 'This would open password change flow.');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back-outline" size={28} color="#2D3748" />
        </TouchableOpacity>
        <Text style={styles.headerText}>Account Settings</Text>
      </View>

      {/* Account Options */}
      <View style={styles.section}>
        <View style={styles.option}>
          <Text style={styles.optionText}>Name</Text>
          <Text style={styles.optionValue}>{userName}</Text>
        </View>

        <View style={styles.option}>
          <Text style={styles.optionText}>Email</Text>
          <Text style={styles.optionValue}>{userEmail}</Text>
        </View>

        <TouchableOpacity style={styles.option} onPress={handleChangePassword}>
          <Text style={styles.optionText}>Change Password</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.option, styles.logoutButton]} onPress={handleLogout}>
          <Text style={[styles.optionText, { color: '#EF4444' }]}>Logout</Text>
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
  optionValue: { fontSize: 16, color: '#718096' },
  logoutButton: { justifyContent: 'center' },
});