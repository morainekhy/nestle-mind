import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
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

// Calculate screen dimensions
const screenWidth = Dimensions.get('window').width;
const itemMargin = 20; // Used for container padding

// --- 1. QUOTE SCROLLER DIMENSIONS ---
const quoteCardWidth = screenWidth * 0.8; // 80% of screen width for card
const quoteCardGap = 15;

// --- 2. FEATURE GRID DIMENSIONS ---
const numColumns = 2;
const gridCardWidth = (screenWidth - (itemMargin * (numColumns + 1))) / numColumns;


// --- Data: Motivational Quotes ---
const MOTIVATIONAL_QUOTES = [
  { id: '1', quote: "The best way to get started is to quit talking and begin doing.", author: "Walt Disney" },
  { id: '2', quote: "The mind is everything. What you think you become.", author: "Buddha" },
  { id: '3', quote: "You miss 100% of the shots you don't take.", author: "Wayne Gretzky" },
  { id: '4', quote: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
  { id: '5', quote: "Strive not to be a success, but rather to be of value.", author: "Albert Einstein" },
  { id: '6', quote: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
];

// --- Data: Feature Tiles (for the grid) ---
const FEATURE_TILES = [
  { id: '1', title: 'Focus Timer', subtitle: 'Start productive sessions', icon: 'timer-outline', target: '/timer' },
  { id: '2', title: 'Music Therapy', subtitle: 'Curated calming sounds', icon: 'musical-notes-outline', target: '/music' },
  { id: '3', title: 'Daily Journal', subtitle: 'Capture thoughts & feelings', icon: 'journal-outline', target: '/notes' },
  { id: '4', title: 'Mood Tracker', subtitle: 'Understand your emotions', icon: 'happy-outline', target: '/mood-tracker' },
];


// --- Quote Card Component (For the Top Scroller) ---
interface QuoteCardProps {
    quote: typeof MOTIVATIONAL_QUOTES[0];
}

const QuoteCard: React.FC<QuoteCardProps> = ({ quote }) => (
    <View 
        style={[styles.quoteCard, { width: quoteCardWidth }]}
    >
        <Ionicons name="bulb-outline" size={24} color={COLORS.primary} style={styles.quoteIcon} />
        <Text style={styles.quoteText}>{quote.quote}</Text>
        <Text style={styles.quoteAuthor}>— {quote.author}</Text>
    </View>
);

// --- Feature Tile Component (For the Bottom Grid) ---
interface FeatureTileProps {
    item: typeof FEATURE_TILES[0];
}

const FeatureTile: React.FC<FeatureTileProps> = ({ item }) => (
    <TouchableOpacity 
        style={[styles.featureCard, { width: gridCardWidth }]}
        onPress={() => router.push(item.target as any)}
    >
        <Ionicons name={item.icon as any} size={45} color={COLORS.primary} />
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
    </TouchableOpacity>
);


export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  
  return (
    <ScrollView style={styles.scrollContainer}>
        <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
            
            {/* --- Top Bar: Greeting & Modal Buttons --- */}
            <View style={styles.topBar}>
                <Text style={styles.headerText}>Nestle Mind</Text>
                <View style={styles.iconRow}>
                    <TouchableOpacity 
                        style={styles.iconButton} 
                        onPress={() => router.push('/notifications' as any)} 
                    >
                        <Ionicons name="notifications-outline" size={26} color={COLORS.text} />
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={styles.iconButton} 
                        onPress={() => router.push('/users' as any)} 
                    >
                        <Ionicons name="person-circle-outline" size={28} color={COLORS.text} />
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={styles.iconButton} 
                        onPress={() => router.push('/settings' as any)} 
                    >
                        <Ionicons name="settings-outline" size={26} color={COLORS.text} />
                    </TouchableOpacity>
                </View>
            </View>
            
            {/* --- DAILY INSPIRATION: Replaces Quick Start Card --- */}
            <Text style={styles.sectionHeaderSmall}>Daily Inspiration</Text>
            
            <ScrollView 
                horizontal={true}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.quoteScroller}
                snapToInterval={quoteCardWidth + quoteCardGap} 
                decelerationRate="fast" 
            >
                {MOTIVATIONAL_QUOTES.map((quote) => (
                    <QuoteCard key={quote.id} quote={quote} />
                ))}
            </ScrollView>
            
            {/* --- FEATURE GRID: Explore Tools (Restored) --- */}
            <Text style={styles.sectionHeader}>Explore Tools</Text>
            
            <View style={styles.featureGrid}>
                {FEATURE_TILES.map((item) => (
                    <FeatureTile key={item.id} item={item} />
                ))}
            </View>
        
        </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    paddingHorizontal: itemMargin,
  },
  
  // --- Top Bar ---
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  headerText: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.text,
  },
  iconRow: {
      flexDirection: 'row',
      gap: 5,
  },
  iconButton: {
    padding: 5,
  },
  
  // --- Quote Scroller (New Top Section) ---
  sectionHeaderSmall: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 10,
    paddingHorizontal: 0, 
  },
  quoteScroller: {
    paddingRight: itemMargin, 
    marginBottom: 40,
  },
  quoteCard: {
    height: 160, 
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 20,
    marginRight: quoteCardGap,
    justifyContent: 'space-between',
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  quoteIcon: {
      alignSelf: 'flex-start',
      opacity: 0.7,
      marginBottom: 5,
  },
  quoteText: {
    fontSize: 16,
    fontStyle: 'italic',
    color: COLORS.text,
    lineHeight: 24,
  },
  quoteAuthor: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
    textAlign: 'right',
  },

  // --- Feature Grid (Restored Bottom Section) ---
  sectionHeader: {
    fontSize: 22,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 15,
  },
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: 40,
  },
  featureCard: {
    height: gridCardWidth, 
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 20,
    marginBottom: itemMargin,
    justifyContent: 'space-between',
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  cardSubtitle: {
    fontSize: 12,
    color: COLORS.secondaryText,
  },
});