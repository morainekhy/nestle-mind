import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context'; // Import for safe area

const COLORS = {
  background: '#F0F4F8',
  white: '#FFFFFF',
  text: '#2D3748',
  secondaryText: '#718096',
  primary: '#6295E2',
  danger: '#E63946',
  shadow: '#B0C0D0', // Added shadow color for header
};

export default function NotesScreen() {
  const insets = useSafeAreaInsets(); // Get safe area insets
  const [entries, setEntries] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [currentText, setCurrentText] = useState('');
  const [editingEntry, setEditingEntry] = useState<any | null>(null);

  /** Load saved entries on mount */
  useEffect(() => {
    loadEntries();
  }, []);

  const loadEntries = async () => {
    const data = await AsyncStorage.getItem('journal_entries');
    if (data) setEntries(JSON.parse(data));
  };

  const saveEntries = async (newEntries: any[]) => {
    setEntries(newEntries);
    await AsyncStorage.setItem('journal_entries', JSON.stringify(newEntries));
  };

  const openNewEntryModal = () => {
    setEditingEntry(null);
    setCurrentText('');
    setModalVisible(true);
  };

  const openEditEntry = (entry: any) => {
    setEditingEntry(entry);
    setCurrentText(entry.text);
    setModalVisible(true);
  };

  const saveEntry = () => {
    if (currentText.trim().length === 0) return;

    if (editingEntry) {
      const updated = entries.map((e) =>
        e.id === editingEntry.id ? { ...e, text: currentText } : e
      );
      saveEntries(updated);
    } else {
      const newEntry = {
        id: Date.now(),
        text: currentText,
        date: new Date().toISOString(),
      };
      saveEntries([newEntry, ...entries]);
    }

    closeModal();
  };

  const deleteEntry = () => {
    if (!editingEntry) return;

    Alert.alert(
      'Delete Entry',
      'Are you sure you want to delete this journal entry?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const filtered = entries.filter((e) => e.id !== editingEntry.id);
            saveEntries(filtered);
            closeModal();
          },
        },
      ]
    );
  };

  const closeModal = () => {
    setModalVisible(false);
    setCurrentText('');
    setEditingEntry(null);
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  const renderItem = ({ item }: any) => (
    <TouchableOpacity style={styles.entryCard} onPress={() => openEditEntry(item)}>
      <Text style={styles.entryPreview} numberOfLines={3}>{item.text}</Text>
      <Text style={styles.entryDate}>{formatDate(item.date)}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.fullContainer}>
      {/* --- Custom Header with Back Button --- */}
      <View style={[styles.customHeader, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back-outline" size={28} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerText}>Daily Journal</Text>
      </View>

      {/* --- Main Content --- */}
      <View style={styles.contentContainer}>
        {entries.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="book-outline" size={60} color={COLORS.secondaryText} />
            <Text style={styles.emptyText}>Start writing your thoughts...</Text>
          </View>
        ) : (
          <FlatList
            data={entries}
            renderItem={renderItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={{ paddingBottom: 100 }}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>

      {/* Floating Add Button */}
      <TouchableOpacity style={styles.addButton} onPress={openNewEntryModal}>
        <Ionicons name="add" size={30} color={COLORS.white} />
      </TouchableOpacity>

      {/* Modal */}
      <Modal visible={modalVisible} animationType="slide">
        <View style={[styles.modalContainer, { paddingTop: insets.top }]}> 
          {/* Header */}
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={closeModal}>
              <Ionicons name="close" size={28} color={COLORS.text} />
            </TouchableOpacity>

            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {/* Delete button (only when editing) */}
              {editingEntry && (
                <TouchableOpacity onPress={deleteEntry} style={{ marginRight: 16 }}>
                  <Ionicons name="trash-outline" size={28} color={COLORS.danger} />
                </TouchableOpacity>
              )}

              <TouchableOpacity onPress={saveEntry}>
                <Ionicons name="checkmark" size={30} color={COLORS.primary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Text Area */}
          <TextInput
            style={styles.textInput}
            placeholder="Write your thoughts..."
            placeholderTextColor={COLORS.secondaryText}
            multiline
            value={currentText}
            onChangeText={setCurrentText}
          />
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  fullContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
    
  // --- CUSTOM HEADER STYLES (MATCHING TIMER/MUSIC) ---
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
  backButton: {
    padding: 10,
    marginRight: 10,
  },
  headerText: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    flex: 1,
  },
    
  // --- CONTENT STYLES ---
  contentContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
  },

  container: { // Removed the old container padding
    flex: 1,
    backgroundColor: COLORS.background,
  },

  entryCard: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 15,
    marginBottom: 15,
    elevation: 2,
  },

  entryPreview: {
    fontSize: 16,
    color: COLORS.text,
    marginBottom: 10,
  },

  entryDate: {
    fontSize: 12,
    color: COLORS.secondaryText,
    textAlign: 'right',
  },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  emptyText: {
    marginTop: 10,
    color: COLORS.secondaryText,
    fontSize: 16,
  },

  addButton: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    backgroundColor: COLORS.primary,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },

  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.white,
    paddingHorizontal: 20,
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
    paddingVertical: 10,
  },

  textInput: {
    flex: 1,
    fontSize: 18,
    color: COLORS.text,
    textAlignVertical: 'top',
  },
});