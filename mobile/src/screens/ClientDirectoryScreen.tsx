import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  SafeAreaView,
} from "react-native";
import { Theme } from "../theme/Theme";
import { useMockData, ProfessionalProfile } from "../context/MockDataContext";
import { Feather } from "@expo/vector-icons";

interface ClientDirectoryScreenProps {
  onBackToLanding: () => void;
  onSelectProfessional: (id: string) => void;
}

const CATEGORIES = [
  { id: "all", label: "All Specialists" },
  { id: "health", label: "Healthcare & Wellness" },
  { id: "design", label: "Design & UX" },
  { id: "consulting", label: "Finance & Advisory" },
];

export const ClientDirectoryScreen: React.FC<ClientDirectoryScreenProps> = ({
  onBackToLanding,
  onSelectProfessional,
}) => {
  const { profiles } = useMockData();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const matchesCategory = (prof: ProfessionalProfile, category: string) => {
    if (category === "all") return true;
    const specialty = prof.profession.toLowerCase();
    if (category === "health") {
      return specialty.includes("dietitian") || specialty.includes("nutritionist") || specialty.includes("therapist") || specialty.includes("physio");
    }
    if (category === "design") {
      return specialty.includes("design") || specialty.includes("creative") || specialty.includes("artist");
    }
    if (category === "consulting") {
      return specialty.includes("accountant") || specialty.includes("advisor") || specialty.includes("consultant") || specialty.includes("ca ");
    }
    return true;
  };

  const filteredProfiles = profiles.filter((prof) => {
    // Category match
    const categoryMatch = matchesCategory(prof, selectedCategory);
    
    // Search query match (name, specialty, location)
    const text = `${prof.name} ${prof.profession} ${prof.location}`.toLowerCase();
    const queryMatch = text.includes(searchQuery.toLowerCase());
    
    return categoryMatch && queryMatch;
  });

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={onBackToLanding}>
          <Feather name="arrow-left" size={20} color={Theme.colors.textPrimary} />
          <Text style={styles.backBtnText}>Home</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Find Specialists</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* Search Bar */}
      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Feather name="search" size={18} color={Theme.colors.textMuted} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search dietitian, Mumbai, Bangalore..."
            placeholderTextColor={Theme.colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Feather name="x" size={16} color={Theme.colors.textSecondary} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Category Tabs */}
      <View style={styles.categoriesWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesScroll}>
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[styles.categoryBadge, isSelected && styles.categoryBadgeSelected]}
                onPress={() => setSelectedCategory(cat.id)}
              >
                <Text style={[styles.categoryText, isSelected && styles.categoryTextSelected]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Directory List */}
      <ScrollView contentContainerStyle={styles.listContainer} showsVerticalScrollIndicator={false}>
        {filteredProfiles.length === 0 ? (
          <View style={styles.emptyCard}>
            <Feather name="users" size={48} color={Theme.colors.textMuted} />
            <Text style={styles.emptyText}>No specialists matching your criteria were found.</Text>
          </View>
        ) : (
          filteredProfiles.map((prof) => (
            <TouchableOpacity
              key={prof.id}
              style={styles.profileCard}
              activeOpacity={0.9}
              onPress={() => onSelectProfessional(prof.id)}
            >
              <View style={styles.cardTop}>
                <Image source={{ uri: prof.photo_url }} style={styles.avatar} />
                <View style={styles.infoCol}>
                  <Text style={styles.profName}>{prof.name}</Text>
                  <Text style={styles.profSpecialty}>{prof.profession}</Text>
                  <Text style={styles.profLocation}>📍 {prof.location}</Text>
                </View>
              </View>
              
              <Text style={styles.profBio} numberOfLines={2}>
                “{prof.bio}”
              </Text>
              
              <View style={styles.cardFooter}>
                <View style={styles.bookingBadge}>
                  <Feather name="zap" size={10} color={Theme.colors.primary} />
                  <Text style={styles.bookingBadgeText}>Instantly Bookable</Text>
                </View>
                <View style={styles.bookBtn}>
                  <Text style={styles.bookBtnText}>Book Appointment</Text>
                  <Feather name="chevron-right" size={14} color="#ffffff" />
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Theme.spacing.md,
    height: 56,
    backgroundColor: Theme.colors.cardBackground,
    borderBottomWidth: 1,
    borderColor: Theme.colors.border,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    width: 60,
  },
  backBtnText: {
    fontSize: Theme.typography.sizes.sm,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  headerTitle: {
    fontSize: Theme.typography.sizes.md,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  searchSection: {
    backgroundColor: Theme.colors.cardBackground,
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: Theme.spacing.sm,
    borderBottomWidth: 1,
    borderColor: Theme.colors.borderLight,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Theme.colors.background,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    borderRadius: Theme.borderRadius.md,
    paddingHorizontal: Theme.spacing.sm,
    height: 40,
  },
  searchIcon: {
    marginRight: Theme.spacing.xs,
  },
  searchInput: {
    flex: 1,
    fontSize: Theme.typography.sizes.sm,
    color: Theme.colors.textPrimary,
    height: "100%",
  },
  categoriesWrapper: {
    backgroundColor: Theme.colors.cardBackground,
    paddingVertical: Theme.spacing.sm,
    borderBottomWidth: 1,
    borderColor: Theme.colors.border,
  },
  categoriesScroll: {
    paddingHorizontal: Theme.spacing.lg,
    gap: Theme.spacing.sm,
  },
  categoryBadge: {
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: 6,
    borderRadius: Theme.borderRadius.round,
    backgroundColor: Theme.colors.background,
    borderWidth: 1,
    borderColor: Theme.colors.border,
  },
  categoryBadgeSelected: {
    backgroundColor: Theme.colors.primary,
    borderColor: Theme.colors.primary,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: "600",
    color: Theme.colors.textSecondary,
  },
  categoryTextSelected: {
    color: "#ffffff",
    fontWeight: "bold",
  },
  listContainer: {
    padding: Theme.spacing.lg,
    gap: Theme.spacing.md,
    paddingBottom: Theme.spacing.xxl,
  },
  emptyCard: {
    backgroundColor: Theme.colors.cardBackground,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.xl,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Theme.colors.border,
    marginTop: Theme.spacing.lg,
  },
  emptyText: {
    fontSize: Theme.typography.sizes.sm,
    color: Theme.colors.textSecondary,
    textAlign: "center",
    marginTop: Theme.spacing.md,
  },
  profileCard: {
    backgroundColor: Theme.colors.cardBackground,
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    padding: Theme.spacing.md,
    gap: Theme.spacing.sm,
    shadowColor: Theme.colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  cardTop: {
    flexDirection: "row",
    gap: Theme.spacing.md,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: Theme.borderRadius.md,
    borderWidth: 1,
    borderColor: Theme.colors.border,
  },
  infoCol: {
    flex: 1,
    justifyContent: "space-between",
  },
  profName: {
    fontSize: Theme.typography.sizes.md,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  profSpecialty: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.primary,
    fontWeight: "bold",
    marginTop: 2,
  },
  profLocation: {
    fontSize: 10,
    color: Theme.colors.textMuted,
    marginTop: 2,
  },
  profBio: {
    fontSize: 11,
    color: Theme.colors.textSecondary,
    fontStyle: "italic",
    lineHeight: 16,
    marginVertical: 4,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderColor: Theme.colors.borderLight,
    paddingTop: Theme.spacing.sm,
    marginTop: Theme.spacing.xs,
  },
  bookingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Theme.colors.primaryLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Theme.borderRadius.sm,
  },
  bookingBadgeText: {
    fontSize: 8,
    fontWeight: "bold",
    color: Theme.colors.primaryDark,
  },
  bookBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Theme.colors.primary,
    paddingVertical: 6,
    paddingHorizontal: Theme.spacing.md,
    borderRadius: Theme.borderRadius.md,
    gap: 2,
  },
  bookBtnText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#ffffff",
  },
});
export default ClientDirectoryScreen;
