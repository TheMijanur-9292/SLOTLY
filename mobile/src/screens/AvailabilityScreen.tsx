import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Switch,
  TextInput,
  SafeAreaView,
  Alert,
} from "react-native";
import { Theme } from "../theme/Theme";
import { useMockData } from "../context/MockDataContext";
import { Feather } from "@expo/vector-icons";

const DAYS_OF_WEEK = [
  { label: "S", value: 0 },
  { label: "M", value: 1 },
  { label: "T", value: 2 },
  { label: "W", value: 3 },
  { label: "T", value: 4 },
  { label: "F", value: 5 },
  { label: "S", value: 6 },
];

export const AvailabilityScreen: React.FC = () => {
  const { availability, updateAvailability, blockedDates, addBlockedDate, removeBlockedDate } = useMockData();

  // Availability form state
  const [startTime, setStartTime] = useState(availability.start_time);
  const [endTime, setEndTime] = useState(availability.end_time);
  const [breakStart, setBreakStart] = useState(availability.break_start || "13:00");
  const [breakEnd, setBreakEnd] = useState(availability.break_end || "14:00");
  const [hasBreak, setHasBreak] = useState(!!availability.break_start);
  const [maxBookings, setMaxBookings] = useState(availability.max_bookings_per_day.toString());
  const [advanceDays, setAdvanceDays] = useState(availability.advance_booking_days.toString());
  const [noticeHours, setNoticeHours] = useState(availability.min_notice_hours.toString());

  // Blocked date form state
  const [blockDate, setBlockDate] = useState("");
  const [blockReason, setBlockReason] = useState("");

  const toggleDay = (dayValue: number) => {
    let newDays = [...availability.working_days];
    if (newDays.includes(dayValue)) {
      newDays = newDays.filter((d) => d !== dayValue);
    } else {
      newDays.push(dayValue);
    }
    updateAvailability({ working_days: newDays.sort() });
  };

  const handleSaveAvailability = async () => {
    // Validate formats
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(startTime) || !timeRegex.test(endTime)) {
      Alert.alert("Invalid Input", "Please enter start and end time in HH:MM (24h) format.");
      return;
    }

    if (hasBreak && (!timeRegex.test(breakStart) || !timeRegex.test(breakEnd))) {
      Alert.alert("Invalid Input", "Please enter break times in HH:MM (24h) format.");
      return;
    }

    const updates = {
      start_time: startTime,
      end_time: endTime,
      break_start: hasBreak ? breakStart : null,
      break_end: hasBreak ? breakEnd : null,
      max_bookings_per_day: parseInt(maxBookings) || 10,
      advance_booking_days: parseInt(advanceDays) || 30,
      min_notice_hours: parseInt(noticeHours) || 2,
    };

    try {
      await updateAvailability(updates);
      Alert.alert("Success", "Availability settings saved.");
    } catch (e) {
      Alert.alert("Error", "Failed to update availability.");
    }
  };

  const handleAddBlockedDate = async () => {
    if (!blockDate.trim()) {
      Alert.alert("Required", "Please enter a date.");
      return;
    }
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(blockDate)) {
      Alert.alert("Invalid Format", "Please use YYYY-MM-DD format (e.g. 2026-07-06).");
      return;
    }

    try {
      await addBlockedDate(blockDate, blockReason || "Out of office");
      setBlockDate("");
      setBlockReason("");
      Alert.alert("Success", "Blocked date added.");
    } catch (e) {
      Alert.alert("Error", "Failed to add blocked date.");
    }
  };

  const handleRemoveBlockedDate = (id: string) => {
    Alert.alert("Remove Blocked Date", "Are you sure you want to unblock this date?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Yes, Unblock",
        style: "destructive",
        onPress: () => {
          removeBlockedDate(id);
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Working Days */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Working Days</Text>
          <Text style={styles.cardSubtitle}>Select which days of the week you accept bookings.</Text>
          
          <View style={styles.daysContainer}>
            {DAYS_OF_WEEK.map((day) => {
              const isActive = availability.working_days.includes(day.value);
              return (
                <TouchableOpacity
                  key={day.value}
                  style={[styles.dayCircle, isActive && styles.dayCircleActive]}
                  onPress={() => toggleDay(day.value)}
                >
                  <Text style={[styles.dayLabel, isActive && styles.dayLabelActive]}>
                    {day.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Business Hours */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Business Hours</Text>
          <Text style={styles.cardSubtitle}>Specify hours in 24h format (HH:MM).</Text>

          <View style={styles.row}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Start Time</Text>
              <TextInput
                style={styles.textInput}
                value={startTime}
                onChangeText={setStartTime}
                placeholder="09:00"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>End Time</Text>
              <TextInput
                style={styles.textInput}
                value={endTime}
                onChangeText={setEndTime}
                placeholder="18:00"
              />
            </View>
          </View>

          {/* Break switch */}
          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.switchLabel}>Daily Rest Break</Text>
              <Text style={styles.switchSubtitle}>Block calendar slots during lunch/break time.</Text>
            </View>
            <Switch
              value={hasBreak}
              onValueChange={setHasBreak}
              trackColor={{ false: Theme.colors.border, true: Theme.colors.primaryLight }}
              thumbColor={hasBreak ? Theme.colors.primary : "#f4f3f4"}
            />
          </View>

          {hasBreak && (
            <View style={[styles.row, { marginTop: Theme.spacing.sm }]}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Break Start</Text>
                <TextInput
                  style={styles.textInput}
                  value={breakStart}
                  onChangeText={setBreakStart}
                  placeholder="13:00"
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Break End</Text>
                <TextInput
                  style={styles.textInput}
                  value={breakEnd}
                  onChangeText={setBreakEnd}
                  placeholder="14:00"
                />
              </View>
            </View>
          )}

          <TouchableOpacity style={styles.saveBtn} onPress={handleSaveAvailability}>
            <Text style={styles.saveBtnText}>Save Schedule</Text>
          </TouchableOpacity>
        </View>

        {/* Operational Constraints */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Operational Limits</Text>
          
          <View style={styles.limitRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.limitLabel}>Max Daily Appointments</Text>
              <Text style={styles.limitSubtitle}>Cap maximum bookings accepted in a day.</Text>
            </View>
            <TextInput
              style={styles.limitInput}
              keyboardType="numeric"
              value={maxBookings}
              onChangeText={setMaxBookings}
            />
          </View>

          <View style={styles.limitRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.limitLabel}>Advance Booking Window (Days)</Text>
              <Text style={styles.limitSubtitle}>How far in advance clients can book you.</Text>
            </View>
            <TextInput
              style={styles.limitInput}
              keyboardType="numeric"
              value={advanceDays}
              onChangeText={setAdvanceDays}
            />
          </View>

          <View style={styles.limitRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.limitLabel}>Min Booking Notice (Hours)</Text>
              <Text style={styles.limitSubtitle}>Prevent last-minute bookings.</Text>
            </View>
            <TextInput
              style={styles.limitInput}
              keyboardType="numeric"
              value={noticeHours}
              onChangeText={setNoticeHours}
            />
          </View>

          <TouchableOpacity style={styles.saveBtn} onPress={handleSaveAvailability}>
            <Text style={styles.saveBtnText}>Save Operational Limits</Text>
          </TouchableOpacity>
        </View>

        {/* Blocked Dates Section */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Block Dates (Out of Office)</Text>
          <Text style={styles.cardSubtitle}>Block entire dates when you are unavailable.</Text>

          {/* Add block dates form */}
          <View style={styles.addBlockContainer}>
            <View style={[styles.row, { gap: Theme.spacing.xs }]}>
              <View style={{ flex: 1 }}>
                <TextInput
                  style={[styles.textInput, { height: 42 }]}
                  placeholder="Date (YYYY-MM-DD)"
                  value={blockDate}
                  onChangeText={setBlockDate}
                />
              </View>
              <View style={{ flex: 2 }}>
                <TextInput
                  style={[styles.textInput, { height: 42 }]}
                  placeholder="Reason (e.g. Leave, Conference)"
                  value={blockReason}
                  onChangeText={setBlockReason}
                />
              </View>
              <TouchableOpacity style={styles.blockAddBtn} onPress={handleAddBlockedDate}>
                <Feather name="plus" size={16} color="#ffffff" />
              </TouchableOpacity>
            </View>
          </View>

          {/* List blocked dates */}
          <Text style={[styles.inputLabel, { marginTop: Theme.spacing.md }]}>Blocked Dates List</Text>
          {blockedDates.length === 0 ? (
            <Text style={styles.emptyBlocksText}>No dates blocked currently.</Text>
          ) : (
            <View style={styles.blocksList}>
              {blockedDates.map((block) => (
                <View key={block.id} style={styles.blockItem}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.blockDateText}>{block.blocked_date}</Text>
                    <Text style={styles.blockReasonText}>{block.reason}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.blockRemoveBtn}
                    onPress={() => handleRemoveBlockedDate(block.id)}
                  >
                    <Feather name="trash-2" size={14} color={Theme.colors.danger} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  scrollContent: {
    padding: Theme.spacing.lg,
    gap: Theme.spacing.lg,
  },
  card: {
    backgroundColor: Theme.colors.cardBackground,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    shadowColor: Theme.colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 1,
  },
  cardTitle: {
    fontSize: Theme.typography.sizes.md,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  cardSubtitle: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.textSecondary,
    marginTop: 2,
    marginBottom: Theme.spacing.md,
  },
  daysContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: Theme.spacing.xs,
  },
  dayCircle: {
    width: 38,
    height: 38,
    borderRadius: Theme.borderRadius.round,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Theme.colors.cardBackground,
  },
  dayCircleActive: {
    backgroundColor: Theme.colors.primary,
    borderColor: Theme.colors.primary,
  },
  dayLabel: {
    fontSize: Theme.typography.sizes.sm,
    fontWeight: "600",
    color: Theme.colors.textSecondary,
  },
  dayLabelActive: {
    color: "#ffffff",
    fontWeight: "bold",
  },
  row: {
    flexDirection: "row",
    gap: Theme.spacing.md,
  },
  inputGroup: {
    flex: 1,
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
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Theme.spacing.md,
    borderTopWidth: 1,
    borderColor: Theme.colors.borderLight,
    paddingTop: Theme.spacing.md,
  },
  switchLabel: {
    fontSize: Theme.typography.sizes.sm,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  switchSubtitle: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.textSecondary,
    marginTop: 2,
  },
  saveBtn: {
    backgroundColor: Theme.colors.primary,
    paddingVertical: Theme.spacing.sm,
    borderRadius: Theme.borderRadius.md,
    alignItems: "center",
    marginTop: Theme.spacing.md,
  },
  saveBtnText: {
    color: "#ffffff",
    fontWeight: "bold",
    fontSize: Theme.typography.sizes.sm,
  },
  limitRow: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderColor: Theme.colors.borderLight,
    paddingVertical: Theme.spacing.sm,
  },
  limitLabel: {
    fontSize: Theme.typography.sizes.sm,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  limitSubtitle: {
    fontSize: 10,
    color: Theme.colors.textSecondary,
    marginTop: 2,
  },
  limitInput: {
    borderWidth: 1,
    borderColor: Theme.colors.border,
    borderRadius: Theme.borderRadius.md,
    width: 60,
    height: 40,
    textAlign: "center",
    backgroundColor: Theme.colors.background,
    fontSize: Theme.typography.sizes.md,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  addBlockContainer: {
    marginTop: Theme.spacing.xs,
  },
  blockAddBtn: {
    backgroundColor: Theme.colors.primary,
    width: 42,
    height: 42,
    borderRadius: Theme.borderRadius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyBlocksText: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.textMuted,
    fontStyle: "italic",
    marginTop: Theme.spacing.sm,
  },
  blocksList: {
    marginTop: Theme.spacing.sm,
    gap: Theme.spacing.xs,
  },
  blockItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Theme.colors.borderLight,
    padding: Theme.spacing.sm,
    borderRadius: Theme.borderRadius.md,
    borderWidth: 1,
    borderColor: Theme.colors.border,
  },
  blockDateText: {
    fontSize: Theme.typography.sizes.sm,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  blockReasonText: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.textSecondary,
  },
  blockRemoveBtn: {
    padding: Theme.spacing.sm,
  },
});
