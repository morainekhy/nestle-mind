import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router'; 

// Universal Color Palette
const COLORS = {
  background: '#F0F4F8', 
  primary: '#6295E2',    
  text: '#2D3748',       
  white: '#FFFFFF',      
  card: '#E1EBF5',       
  shadow: '#B0C0D0',     
  secondaryText: '#718096', 
  accent: '#A0BCEB',
};

// --- Mock Data for Soundscapes ---
const MOCK_SOUNDSCAPES = [
  { id: '1', title: 'Forest Ambience', artist: 'Nature', duration: '3:00', icon: 'leaf-outline' },
  { id: '2', title: 'Ocean Waves', artist: 'Calm', duration: '2:50', icon: 'water-outline' },
  { id: '3', title: 'Lofi Focus Beats', artist: 'ZenFlow', duration: '4:50', icon: 'volume-high-outline' },
  { id: '4', title: 'Meditation Chimes', artist: 'Gong', duration: '3:00', icon: 'sunny-outline' },
  { id: '5', title: 'Rain on Window', artist: 'Cozy', duration: '3:00', icon: 'cloudy-night-outline' },
  { id: '6', title: 'Ambient Space', artist: 'Astral', duration: '4:00', icon: 'planet-outline' },
];

// Calculate item width for a perfect 2-column grid
const screenWidth = Dimensions.get('window').width;
const itemMargin = 15;
const numColumns = 2;
// Calculate card width accounting for padding on the sides and margin between columns
const cardWidth = (screenWidth - (itemMargin * 3)) / numColumns;

// --- Component for the Grid Item ---
interface SoundscapeItemProps {
    item: typeof MOCK_SOUNDSCAPES[0];
    onSelectTrack: (track: typeof MOCK_SOUNDSCAPES[0]) => void; 
    isActive: boolean;
}

const SoundscapeItem: React.FC<SoundscapeItemProps> = ({ item, onSelectTrack, isActive }) => (
    <TouchableOpacity 
        style={[
            styles.soundscapeCard, 
            { width: cardWidth },
            isActive && styles.activeCard
        ]}
        onPress={() => onSelectTrack(item)} 
    >
        <Ionicons 
            name={item.icon as any} 
            size={40} 
            color={isActive ? COLORS.white : COLORS.primary} 
        />
        <Text style={[styles.soundscapeTitle, isActive && styles.activeText]} numberOfLines={1}>
            {item.title}
        </Text>
        <Text style={[styles.soundscapeDuration, isActive && styles.activeText]}>
            {item.duration}
        </Text>
        {isActive && (
            <View style={styles.playingIndicator}>
                <Ionicons name="radio-outline" size={16} color={COLORS.white} />
            </View>
        )}
    </TouchableOpacity>
);


// 💡 Main component with Back Navigation
export default function MusicScreen() {
  const insets = useSafeAreaInsets();
  const [currentTrack, setCurrentTrack] = useState(MOCK_SOUNDSCAPES[0]); 
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0.4); // Mock progress: 40%

  const togglePlayPause = () => {
      setIsPlaying(!isPlaying);
  };
  
  const handleSelectTrack = (track: typeof MOCK_SOUNDSCAPES[0]) => {
      setCurrentTrack(track);
      setIsPlaying(true); // Auto-play when a new track is selected
      setProgress(0); // Reset progress
      // In a real app, this is where you would start the audio file
  };

  return (
    <View style={styles.fullContainer}>
        {/* --- Custom Header with Back Button --- */}
        <View style={[styles.customHeader, { paddingTop: insets.top + 10 }]}>
            <TouchableOpacity 
                style={styles.backButton} 
                onPress={() => router.back()} // POP the current screen off the stack
            >
                <Ionicons name="arrow-back-outline" size={28} color={COLORS.text} />
            </TouchableOpacity>
            <Text style={styles.headerText}>Music Therapy</Text>
        </View>

        <View style={styles.contentContainer}>
            {/* --- 1. Music Player (Now Playing) --- */}
            <View style={styles.playerContainer}>
                <View style={styles.albumArtPlaceholder}>
                    <Ionicons name={currentTrack.icon as any} size={70} color={COLORS.primary} />
                </View>
                
                <View style={styles.trackInfo}>
                    <Text style={styles.trackTitle} numberOfLines={1}>{currentTrack.title}</Text>
                    <Text style={styles.trackArtist}>{currentTrack.artist}</Text>
                    
                    {/* Progress Bar */}
                    <View style={styles.progressBarContainer}>
                        <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]} />
                    </View>

                    {/* Player Controls */}
                    <View style={styles.controlsRow}>
                        {/* Mock Shuffle/Repeat */}
                        <TouchableOpacity><Ionicons name="shuffle-outline" size={24} color={COLORS.text} /></TouchableOpacity>
                        <TouchableOpacity><Ionicons name="play-skip-back" size={32} color={COLORS.text} /></TouchableOpacity>
                        
                        <TouchableOpacity 
                            style={styles.playButton} 
                            onPress={togglePlayPause}
                        >
                            <Ionicons 
                                name={isPlaying ? "pause" : "play"} 
                                size={32} 
                                color={COLORS.white} 
                            />
                        </TouchableOpacity>
                        
                        <TouchableOpacity><Ionicons name="play-skip-forward" size={32} color={COLORS.text} /></TouchableOpacity>
                        <TouchableOpacity><Ionicons name="repeat-outline" size={24} color={COLORS.text} /></TouchableOpacity>
                    </View>
                </View>
            </View>

            {/* --- 2. Soundscape Library --- */}
            <Text style={styles.playlistHeader}>Calming Soundscapes</Text>

            <FlatList
                data={MOCK_SOUNDSCAPES}
                renderItem={({ item }) => (
                    <SoundscapeItem 
                        item={item} 
                        onSelectTrack={handleSelectTrack} 
                        isActive={item.id === currentTrack.id}
                    />
                )}
                keyExtractor={item => item.id}
                numColumns={numColumns} 
                columnWrapperStyle={listStyles.row} 
                contentContainerStyle={listStyles.listContent}
                showsVerticalScrollIndicator={false}
            />
        </View>
        
    </View>
  );
}

const styles = StyleSheet.create({
  fullContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  
  // --- Header Styling ---
  customHeader: {
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 10,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.card,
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
  contentContainer: {
    flex: 1,
    paddingHorizontal: itemMargin,
    paddingTop: 20,
  },
  
  // --- Player Styling ---
  playerContainer: {
    flexDirection: 'row', 
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 15,
    marginBottom: 30,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  albumArtPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 10,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  trackInfo: {
    flex: 1, 
    justifyContent: 'space-between',
  },
  trackTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  trackArtist: {
    fontSize: 14,
    color: COLORS.secondaryText,
    marginBottom: 10,
  },
  progressBarContainer: {
    height: 6,
    backgroundColor: COLORS.card,
    borderRadius: 3,
    marginBottom: 10,
    width: '100%',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 3,
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  playButton: {
    backgroundColor: COLORS.primary,
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  
  // --- Soundscape Grid Styling ---
  playlistHeader: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 15,
  },
  soundscapeCard: {
    height: cardWidth + 20, // Make it slightly taller than wide
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 15,
    justifyContent: 'space-between', 
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 3,
    position: 'relative',
  },
  activeCard: {
      backgroundColor: COLORS.primary,
      shadowColor: COLORS.primary,
      shadowOpacity: 0.3,
      shadowRadius: 10,
  },
  activeText: {
      color: COLORS.white,
  },
  soundscapeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 5,
  },
  soundscapeDuration: {
    fontSize: 12,
    color: COLORS.secondaryText,
  },
  playingIndicator: {
      position: 'absolute',
      top: 10,
      right: 10,
      backgroundColor: COLORS.accent,
      borderRadius: 10,
      padding: 3,
  }
});

const listStyles = StyleSheet.create({
    listContent: {
        paddingBottom: 20, 
    },
    row: {
        justifyContent: 'space-between', 
        marginBottom: itemMargin,
    },
});