import React, { useState, useEffect } from 'react';
import { 
    View, Text, StyleSheet, TouchableOpacity, FlatList, TextInput, Alert,
    Dimensions, Modal, ScrollView, KeyboardAvoidingView, Platform 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

// --- Constants & Types ---
const { width } = Dimensions.get('window');

const COLORS = {
  background: '#F0F4F8', 
  white: '#FFFFFF',      
  text: '#2D3748',       
  secondaryText: '#718096', 
  primary: '#6295E2',    
  danger: '#E63946',
  shadow: '#B0C0D0',     
  orange: '#FF8C00',
  dark: '#1A202C',
  purple: '#805AD5', // For AI button
};

const MOODS = [
    { level: 5, name: 'Excellent', icon: 'happy', emoji: '🤩', color: '#10B981' }, 
    { level: 4, name: 'Good', icon: 'heart', emoji: '😊', color: '#3B82F6' },     
    { level: 3, name: 'Neutral', icon: 'options', emoji: '😐', color: '#FCD34D' },   
    { level: 2, name: 'Bad', icon: 'sad', emoji: '😟', color: '#F97316' },        
    { level: 1, name: 'Awful', icon: 'sad-outline', emoji: '😭', color: '#EF4444' },     
];

interface MoodEntry {
    id: string;
    moodLevel: number;
    moodName: string;
    note: string;
    timestamp: string;
}

export default function MoodTrackerScreen() {
    const insets = useSafeAreaInsets();

    const [moodEntries, setMoodEntries] = useState<MoodEntry[]>([]);
    const [selectedMood, setSelectedMood] = useState<(typeof MOODS)[number] | null>(null);
    const [currentNote, setCurrentNote] = useState('');
    const [aiModalVisible, setAiModalVisible] = useState(false);
    const [aiAnalysis, setAiAnalysis] = useState({ title: '', summary: '', advice: '' });

    // --- AsyncStorage Handlers ---
    const saveMoodEntries = async (newEntries: MoodEntry[]) => {
        setMoodEntries(newEntries);
        try {
            await AsyncStorage.setItem("mood_entries", JSON.stringify(newEntries));
        } catch (error) {
            console.error("Failed to save mood entries:", error);
        }
    };

    const loadMoodEntries = async () => {
        try {
            const data = await AsyncStorage.getItem("mood_entries");
            if (data) setMoodEntries(JSON.parse(data));
        } catch (error) {
            console.error("Failed to load mood entries:", error);
        }
    };

    useEffect(() => { loadMoodEntries(); }, []);

    const handleSaveMood = () => {
        if (!selectedMood) return;

        const newEntry: MoodEntry = {
            id: Date.now().toString(),
            moodLevel: selectedMood.level,
            moodName: selectedMood.name,
            note: currentNote,
            timestamp: new Date().toISOString(),
        };

        const newEntries = [newEntry, ...moodEntries];
        saveMoodEntries(newEntries);
        setSelectedMood(null);
        setCurrentNote('');
    };

    const handleDeleteEntry = (id: string) => {
        Alert.alert("Delete Entry", "Are you sure you want to delete this note?", [
            { text: "Cancel", style: "cancel" },
            { text: "Delete", style: "destructive", onPress: () => saveMoodEntries(moodEntries.filter(e => e.id !== id)) },
        ]);
    };

    const generateAiInsights = () => {
        if (moodEntries.length < 3) {
            Alert.alert("Not Enough Data", "Log at least 3 moods to get AI insights!");
            return;
        }

        const totalScore = moodEntries.reduce((sum, entry) => sum + entry.moodLevel, 0);
        const average = totalScore / moodEntries.length;

        const counts: Record<string, number> = {};
        moodEntries.forEach(e => { counts[e.moodName] = (counts[e.moodName] || 0) + 1; });
        const dominantMood = Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);

        setAiAnalysis({
            title: `Your Dominant Mood: ${dominantMood}`,
            summary: `Average Mood Score: ${average.toFixed(1)}`,
            advice: average >= 4 ? "Keep up the positive mindset!" : "Consider mindfulness or journaling to improve mood."
        });
        setAiModalVisible(true);
    };

    const renderMoodOption = (mood: typeof MOODS[0]) => (
        <TouchableOpacity
            key={mood.level}
            style={[
                styles.moodButton,
                selectedMood?.level === mood.level && styles.selectedMoodButton,
            ]}
            onPress={() => setSelectedMood(mood)}
        >
            <Text style={styles.moodEmoji}>{mood.emoji}</Text>
            <Text style={styles.moodName}>{mood.name}</Text>
        </TouchableOpacity>
    );

    const renderHistoryItem = ({ item }: { item: MoodEntry }) => (
        <View style={styles.historyCard}>
            <View style={[styles.historyIcon, { backgroundColor: COLORS[item.moodLevel > 3 ? 'primary' : 'orange'] }]}>
                <Text style={{ fontSize: 18 }}>{MOODS.find(m => m.level === item.moodLevel)?.emoji}</Text>
            </View>
            <View style={styles.historyContent}>
                <Text style={styles.historyMoodText}>{item.moodName}</Text>
                <Text style={styles.historyDate}>{new Date(item.timestamp).toLocaleString()}</Text>
                {item.note ? <Text style={styles.historyNote}>{item.note}</Text> : null}
            </View>
            <TouchableOpacity onPress={() => handleDeleteEntry(item.id)} style={styles.deleteButton}>
                <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
            </TouchableOpacity>
        </View>
    );

    return (
        <KeyboardAvoidingView
            style={{ flex: 1, backgroundColor: COLORS.background }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            {/* Header */}
            <View style={[styles.customHeader, { paddingTop: insets.top + 10 }]}>
                <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                    <Ionicons name="arrow-back-outline" size={28} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.headerText}>Mood Tracker</Text>
                <View style={{ flex: 1 }} />
                <TouchableOpacity onPress={generateAiInsights} style={styles.aiHeaderBtn}>
                    <Ionicons name="sparkles" size={20} color={COLORS.primary} />
                </TouchableOpacity>
            </View>

            {/* Input & Mood Selection */}
            <ScrollView contentContainerStyle={{ paddingHorizontal: 15, paddingBottom: 20 }} keyboardShouldPersistTaps="handled">
                <Text style={styles.sectionHeader}>How are you feeling?</Text>
                <View style={styles.moodSelectorContainer}>{MOODS.map(renderMoodOption)}</View>

                <TextInput
                    style={styles.noteInput}
                    placeholder={selectedMood ? `Why do you feel ${selectedMood.name}?` : "Add a note..."}
                    placeholderTextColor={COLORS.secondaryText}
                    multiline
                    numberOfLines={3}
                    value={currentNote}
                    onChangeText={setCurrentNote}
                />

                <TouchableOpacity
                    style={[styles.saveButton, { opacity: selectedMood ? 1 : 0.6 }]}
                    onPress={handleSaveMood}
                    disabled={!selectedMood}
                >
                    <Text style={styles.saveButtonText}>Log Mood</Text>
                </TouchableOpacity>

                <View style={styles.historyHeaderRow}>
                    <Text style={styles.historyTitle}>History</Text>
                    <TouchableOpacity style={styles.aiButtonSmall} onPress={generateAiInsights}>
                        <Ionicons name="sparkles" size={16} color={COLORS.white} />
                        <Text style={styles.aiButtonText}>AI Insights</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            {/* Mood History List */}
            <FlatList
                data={moodEntries}
                renderItem={renderHistoryItem}
                keyExtractor={item => item.id}
                contentContainerStyle={{ paddingHorizontal: 15, paddingBottom: 40 }}
                keyboardShouldPersistTaps="handled"
            />

            {/* AI Insights Modal */}
            <Modal visible={aiModalVisible} animationType="fade" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.aiHeader}>
                            <Ionicons name="sparkles" size={24} color={COLORS.purple} />
                            <Text style={styles.aiTitle}>AI Evaluation</Text>
                        </View>

                        <ScrollView style={styles.aiBody}>
                            <Text style={styles.aiMainTitle}>{aiAnalysis.title}</Text>
                            <Text style={styles.aiLabel}>Summary:</Text>
                            <Text style={styles.aiText}>{aiAnalysis.summary}</Text>
                            <Text style={styles.aiLabel}>Suggestion:</Text>
                            <Text style={styles.aiText}>{aiAnalysis.advice}</Text>
                        </ScrollView>

                        <TouchableOpacity style={styles.closeAiButton} onPress={() => setAiModalVisible(false)}>
                            <Text style={styles.closeAiText}>Close Insights</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </KeyboardAvoidingView>
    );
}

// --- Styles ---
const styles = StyleSheet.create({
    fullContainer: { flex: 1, backgroundColor: COLORS.background },

    // Header
    customHeader: {
        backgroundColor: COLORS.white,
        flexDirection: 'row',
        alignItems: 'center',
        paddingBottom: 10,
        paddingHorizontal: 10,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.shadow + '30',
    },
    backButton: { padding: 10 },
    headerText: { fontSize: 24, fontWeight: '700', color: COLORS.text, marginLeft: 10 },
    aiHeaderBtn: { padding: 10 },

    // Mood Selection
    sectionHeader: { fontSize: 20, fontWeight: '700', color: COLORS.text, marginTop: 20, marginBottom: 15 },
    moodSelectorContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
    moodButton: {
        width: (width - 60) / 5,
        alignItems: 'center',
        paddingVertical: 10,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.shadow,
        backgroundColor: COLORS.white,
    },
    selectedMoodButton: { borderColor: COLORS.dark, borderWidth: 2, transform: [{ scale: 1.05 }] },
    moodEmoji: { fontSize: 28, marginBottom: 5 },
    moodName: { fontSize: 10, fontWeight: '600' },

    // Input & Save
    noteInput: {
        backgroundColor: COLORS.white,
        borderRadius: 12,
        padding: 15,
        fontSize: 16,
        color: COLORS.text,
        minHeight: 80,
        textAlignVertical: 'top',
        marginBottom: 15,
        borderWidth: 1,
        borderColor: COLORS.shadow,
    },
    saveButton: {
        backgroundColor: COLORS.primary,
        padding: 15,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 30,
    },
    saveButtonText: { color: COLORS.white, fontSize: 18, fontWeight: '700' },

    // History
    historyHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
    historyTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text },
    aiButtonSmall: { flexDirection: 'row', backgroundColor: COLORS.purple, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, alignItems: 'center', gap: 5 },
    aiButtonText: { color: COLORS.white, fontWeight: '600', fontSize: 12 },
    historyCard: { flexDirection: 'row', backgroundColor: COLORS.white, borderRadius: 12, padding: 15, marginBottom: 10, alignItems: 'center', shadowColor: COLORS.shadow, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 },
    historyIcon: { padding: 8, borderRadius: 8, marginRight: 15 },
    historyContent: { flex: 1 },
    historyMoodText: { fontSize: 16, fontWeight: '700', marginBottom: 2 },
    historyDate: { fontSize: 12, color: COLORS.secondaryText, marginBottom: 5 },
    historyNote: { fontSize: 14, color: COLORS.text },
    deleteButton: { padding: 8 },

    // AI Modal
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
    modalContent: { backgroundColor: COLORS.white, borderRadius: 20, padding: 20, maxHeight: '60%' },
    aiHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15, gap: 10 },
    aiTitle: { fontSize: 20, fontWeight: 'bold', color: COLORS.purple },
    aiBody: { marginBottom: 20 },
    aiMainTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: 15 },
    aiLabel: { fontSize: 14, fontWeight: '700', color: COLORS.secondaryText, marginTop: 10 },
    aiText: { fontSize: 16, color: COLORS.text, lineHeight: 22 },
    closeAiButton: { backgroundColor: COLORS.purple, padding: 12, borderRadius: 12, alignItems: 'center' },
    closeAiText: { color: COLORS.white, fontWeight: '700', fontSize: 16 },
});