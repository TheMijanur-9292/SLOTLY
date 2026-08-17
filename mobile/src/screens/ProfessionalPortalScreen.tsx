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
  Alert,
} from "react-native";
import { Theme } from "../theme/Theme";
import { useMockData, ProfessionalProfile } from "../context/MockDataContext";
import { Feather } from "@expo/vector-icons";

interface ProfessionalPortalScreenProps {
  onBackToLanding: () => void;
  onLoginSuccess: () => void;
}

export const ProfessionalPortalScreen: React.FC<ProfessionalPortalScreenProps> = ({
  onBackToLanding,
  onLoginSuccess,
}) => {
  const { profiles, setActiveProfileId, registerProfessional } = useMockData();
  const [activeSegment, setActiveSegment] = useState<"login" | "signup">("login");

  // Signup Form State
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [profession, setProfession] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [photoUrl, setPhotoUrl] = useState("https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=150&h=150&fit=crop");
  const [upiId, setUpiId] = useState("");

  const handleSelectProfile = (id: string) => {
    setActiveProfileId(id);
    onLoginSuccess();
  };

  const handleRegister = async () => {
    if (!name.trim() || !username.trim() || !phone.trim() || !profession.trim() || !upiId.trim()) {
      Alert.alert("Required Fields", "Please fill in Name, Username, Phone, Specialty, and UPI ID.");
      return;
    }

    const cleanedUsername = username.toLowerCase().replace(/[^a-z0-9]/g, "");

    const newProfile = {
      phone,
      name,
      username: cleanedUsername,
      profession,
      bio: bio || `Hi, I am ${name}, a local ${profession} ready to consult you.`,
      photo_url: photoUrl,
      location: location || "India",
      instagram_url: "",
      whatsapp_number: phone,
      razorpay_account_id: upiId,
    };

    // Pre-populate with 2 default services for quick sandbox testing
    const defaultServices = [
      {
        name: "Standard Consultation",
        description: `Introductory consultation and case review with ${name}.`,
        duration_minutes: 30,
        price: 500,
        advance_percent: 50, // 50% advance = ₹250
        buffer_minutes: 10,
        is_active: true,
      },
      {
        name: "Quick Query Session",
        description: "15 minutes follow-up or simple doubt clearing chat.",
        duration_minutes: 15,
        price: 250,
        advance_percent: 0, // No advance
        buffer_minutes: 5,
        is_active: true,
      }
    ];

    try {
      const registeredId = await registerProfessional(newProfile, defaultServices);
      Alert.alert("Welcome!", "Your professional profile has been created with standard services.", [
        {
          text: "Open Dashboard",
          onPress: () => {
            onLoginSuccess();
          },
        },
      ]);
    } catch (e) {
      Alert.alert("Error", "Username or profile already exists.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={onBackToLanding}>
          <Feather name="arrow-left" size={20} color={Theme.colors.textPrimary} />
          <Text style={styles.backBtnText}>Home</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Provider Portal</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* Segment Selector */}
      <View style={styles.segmentWrapper}>
        <View style={styles.segmentBar}>
          <TouchableOpacity
            style={[styles.segmentBtn, activeSegment === "login" && styles.segmentBtnActive]}
            onPress={() => setActiveSegment("login")}
          >
            <Text style={[styles.segmentText, activeSegment === "login" && styles.segmentTextActive]}>
              Select Profile ({profiles.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.segmentBtn, activeSegment === "signup" && styles.segmentBtnActive]}
            onPress={() => setActiveSegment("signup")}
          >
            <Text style={[styles.segmentText, activeSegment === "signup" && styles.segmentTextActive]}>
              Create Profile
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* LOGIN SEGMENT */}
        {activeSegment === "login" && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionTitle}>Sign in as sandbox provider</Text>
            <Text style={styles.sectionSubtitle}>
              Choose one of the seeded Indian professionals to test their dashboard and bookings.
            </Text>

            <View style={styles.profilesList}>
              {profiles.map((prof) => (
                <TouchableOpacity
                  key={prof.id}
                  style={styles.profileItem}
                  onPress={() => handleSelectProfile(prof.id)}
                >
                  <Image source={{ uri: prof.photo_url }} style={styles.avatar} />
                  <View style={styles.profileText}>
                    <Text style={styles.profName}>{prof.name}</Text>
                    <Text style={styles.profTitle}>{prof.profession}</Text>
                    <Text style={styles.profMeta}>📍 {prof.location} • plan: {prof.plan}</Text>
                  </View>
                  <Feather name="log-in" size={16} color={Theme.colors.primary} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* SIGNUP SEGMENT */}
        {activeSegment === "signup" && (
          <View style={[styles.tabContent, { gap: Theme.spacing.md }]}>
            <Text style={styles.sectionTitle}>Register new provider profile</Text>
            <Text style={styles.sectionSubtitle}>
              Sign up as a new professional to appear in the client search directory instantly.
            </Text>

            <View style={styles.formCard}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Full Name*</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. Dr. Amit Gupta"
                  value={name}
                  onChangeText={setName}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Username / Handle* (letters & numbers only)</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. amitgupta"
                  autoCapitalize="none"
                  value={username}
                  onChangeText={setUsername}
                />
              </View>

              <View style={styles.formRow}>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.inputLabel}>Mobile / WhatsApp*</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="+919876543211"
                    keyboardType="phone-pad"
                    value={phone}
                    onChangeText={setPhone}
                  />
                </View>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.inputLabel}>Profession / Specialty*</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="e.g. Legal Advisor"
                    value={profession}
                    onChangeText={setProfession}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Clinic Address / City Location</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. Sector 5, Salt Lake, Kolkata"
                  value={location}
                  onChangeText={setLocation}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>UPI VPA ID (For receiving payments)*</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. amitgupta@okaxis"
                  autoCapitalize="none"
                  value={upiId}
                  onChangeText={setUpiId}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Professional Bio</Text>
                <TextInput
                  style={[styles.textInput, { height: 80, textAlignVertical: "top" }]}
                  placeholder="Tell clients about your expertise, background, etc..."
                  value={bio}
                  onChangeText={setBio}
                  multiline
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Profile Photo URL</Text>
                <TextInput
                  style={styles.textInput}
                  value={photoUrl}
                  onChangeText={setPhotoUrl}
                  placeholder="Photo URL link"
                />
              </View>
            </View>

            <TouchableOpacity style={styles.submitBtn} onPress={handleRegister}>
              <Text style={styles.submitBtnText}>Create Profile & Open Dashboard</Text>
            </TouchableOpacity>
          </View>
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
  segmentWrapper: {
    backgroundColor: Theme.colors.cardBackground,
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: Theme.spacing.sm,
    borderBottomWidth: 1,
    borderColor: Theme.colors.border,
  },
  segmentBar: {
    flexDirection: "row",
    backgroundColor: Theme.colors.background,
    borderRadius: Theme.borderRadius.md,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    padding: 3,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: Theme.spacing.sm,
    alignItems: "center",
    borderRadius: Theme.borderRadius.md,
  },
  segmentBtnActive: {
    backgroundColor: Theme.colors.cardBackground,
    shadowColor: Theme.colors.textPrimary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  segmentText: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.textSecondary,
    fontWeight: "600",
  },
  segmentTextActive: {
    color: Theme.colors.primary,
    fontWeight: "bold",
  },
  scrollContent: {
    padding: Theme.spacing.lg,
    paddingBottom: Theme.spacing.xxl,
  },
  tabContent: {
    gap: Theme.spacing.sm,
  },
  sectionTitle: {
    fontSize: Theme.typography.sizes.md,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  sectionSubtitle: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.textSecondary,
    lineHeight: 16,
    marginBottom: Theme.spacing.sm,
  },
  profilesList: {
    gap: Theme.spacing.sm,
  },
  profileItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Theme.colors.cardBackground,
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    padding: Theme.spacing.md,
    gap: Theme.spacing.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: Theme.borderRadius.round,
  },
  profileText: {
    flex: 1,
  },
  profName: {
    fontSize: Theme.typography.sizes.md,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  profTitle: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.textSecondary,
  },
  profMeta: {
    fontSize: 9,
    color: Theme.colors.textMuted,
    marginTop: 2,
  },
  formCard: {
    backgroundColor: Theme.colors.cardBackground,
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    padding: Theme.spacing.md,
    gap: Theme.spacing.md,
  },
  inputGroup: {
    gap: 4,
  },
  inputLabel: {
    fontSize: Theme.typography.sizes.xs,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  textInput: {
    borderWidth: 1,
    borderColor: Theme.colors.border,
    borderRadius: Theme.borderRadius.md,
    paddingHorizontal: Theme.spacing.sm,
    height: 45,
    backgroundColor: Theme.colors.background,
    fontSize: Theme.typography.sizes.md,
    color: Theme.colors.textPrimary,
  },
  formRow: {
    flexDirection: "row",
    gap: Theme.spacing.md,
  },
  submitBtn: {
    backgroundColor: Theme.colors.primary,
    paddingVertical: Theme.spacing.md,
    borderRadius: Theme.borderRadius.md,
    alignItems: "center",
    marginTop: Theme.spacing.sm,
  },
  submitBtnText: {
    color: "#ffffff",
    fontWeight: "bold",
    fontSize: Theme.typography.sizes.md,
  },
});
export default ProfessionalPortalScreen;
