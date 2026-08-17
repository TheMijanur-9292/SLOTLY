import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Switch,
  Modal,
  TextInput,
  SafeAreaView,
  Alert,
} from "react-native";
import { Theme } from "../theme/Theme";
import { useMockData, Service } from "../context/MockDataContext";
import { Feather } from "@expo/vector-icons";

export const ServicesScreen: React.FC = () => {
  const { services, addService, updateService, toggleServiceActive } = useMockData();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);

  // Form State
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("");
  const [price, setPrice] = useState("");
  const [advancePercent, setAdvancePercent] = useState<number>(0);
  const [bufferMinutes, setBufferMinutes] = useState("");

  const openAddModal = () => {
    setEditingService(null);
    setName("");
    setDescription("");
    setDuration("30");
    setPrice("");
    setAdvancePercent(0);
    setBufferMinutes("10");
    setModalVisible(true);
  };

  const openEditModal = (service: Service) => {
    setEditingService(service);
    setName(service.name);
    setDescription(service.description);
    setDuration(service.duration_minutes.toString());
    setPrice(service.price.toString());
    setAdvancePercent(service.advance_percent);
    setBufferMinutes(service.buffer_minutes.toString());
    setModalVisible(true);
  };

  const handleSaveService = async () => {
    if (!name.trim() || !price.trim() || !duration.trim()) {
      Alert.alert("Required", "Please fill in the service name, price, and duration.");
      return;
    }

    const priceNum = parseFloat(price);
    const durationNum = parseInt(duration);
    const bufferNum = parseInt(bufferMinutes) || 0;

    if (isNaN(priceNum) || priceNum < 0) {
      Alert.alert("Invalid Input", "Please enter a valid price.");
      return;
    }

    if (isNaN(durationNum) || durationNum <= 0) {
      Alert.alert("Invalid Input", "Please enter a valid duration in minutes.");
      return;
    }

    const serviceData = {
      name,
      description,
      duration_minutes: durationNum,
      price: priceNum,
      advance_percent: advancePercent,
      buffer_minutes: bufferNum,
      is_active: editingService ? editingService.is_active : true,
    };

    try {
      if (editingService) {
        await updateService(editingService.id, serviceData);
        Alert.alert("Success", "Service updated successfully.");
      } else {
        await addService(serviceData);
        Alert.alert("Success", "New service added.");
      }
      setModalVisible(false);
    } catch (error) {
      Alert.alert("Error", "Failed to save service.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Your Services</Text>
          <TouchableOpacity style={styles.addBtn} onPress={openAddModal}>
            <Feather name="plus" size={16} color="#ffffff" />
            <Text style={styles.addBtnText}>Add Service</Text>
          </TouchableOpacity>
        </View>

        {services.length === 0 ? (
          <View style={styles.emptyCard}>
            <Feather name="briefcase" size={48} color={Theme.colors.textMuted} />
            <Text style={styles.emptyText}>No services created yet. Create a service to allow clients to book you.</Text>
          </View>
        ) : (
          services.map((service) => (
            <View key={service.id} style={[styles.serviceCard, !service.is_active && styles.inactiveCard]}>
              <View style={styles.cardHeader}>
                <View style={{ flex: 1, paddingRight: Theme.spacing.md }}>
                  <Text style={[styles.serviceName, !service.is_active && styles.inactiveText]}>
                    {service.name}
                  </Text>
                  <Text style={styles.serviceDesc} numberOfLines={2}>
                    {service.description || "No description provided."}
                  </Text>
                </View>
                <Switch
                  value={service.is_active}
                  onValueChange={() => toggleServiceActive(service.id)}
                  trackColor={{ false: Theme.colors.border, true: Theme.colors.primaryLight }}
                  thumbColor={service.is_active ? Theme.colors.primary : "#f4f3f4"}
                />
              </View>

              <View style={styles.detailsRow}>
                <View style={styles.detailItem}>
                  <Feather name="clock" size={12} color={Theme.colors.textSecondary} />
                  <Text style={styles.detailText}>{service.duration_minutes} mins</Text>
                </View>
                <View style={styles.detailItem}>
                  <Feather name="dollar-sign" size={12} color={Theme.colors.textSecondary} />
                  <Text style={styles.detailText}>₹{service.price}</Text>
                </View>
                {service.buffer_minutes > 0 && (
                  <View style={styles.detailItem}>
                    <Feather name="shield" size={12} color={Theme.colors.textSecondary} />
                    <Text style={styles.detailText}>{service.buffer_minutes}m buffer</Text>
                  </View>
                )}
              </View>

              <View style={styles.cardFooter}>
                <Text style={styles.advanceText}>
                  {service.advance_percent === 0
                    ? "Pay at venue (No advance)"
                    : `${service.advance_percent}% Advance required (₹${
                        (service.price * service.advance_percent) / 100
                      })`}
                </Text>
                <TouchableOpacity style={styles.editBtn} onPress={() => openEditModal(service)}>
                  <Feather name="edit-2" size={12} color={Theme.colors.primary} />
                  <Text style={styles.editBtnText}>Edit</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal animationType="slide" transparent={true} visible={modalVisible}>
        <View style={styles.modalOverlay}>
          <ScrollView style={styles.modalScroll} contentContainerStyle={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingService ? "Edit Service" : "Create New Service"}
            </Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Service Name*</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g. Initial Diet Consultation"
                value={name}
                onChangeText={setName}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Description</Text>
              <TextInput
                style={[styles.textInput, { height: 60, textAlignVertical: "top" }]}
                placeholder="Briefly describe what this session entails..."
                value={description}
                onChangeText={setDescription}
                multiline
              />
            </View>

            <View style={styles.formRow}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.inputLabel}>Duration (mins)*</Text>
                <TextInput
                  style={styles.textInput}
                  keyboardType="numeric"
                  placeholder="45"
                  value={duration}
                  onChangeText={setDuration}
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.inputLabel}>Price (₹)*</Text>
                <TextInput
                  style={styles.textInput}
                  keyboardType="numeric"
                  placeholder="800"
                  value={price}
                  onChangeText={setPrice}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Buffer Time (mins)</Text>
              <TextInput
                style={styles.textInput}
                keyboardType="numeric"
                placeholder="10"
                value={bufferMinutes}
                onChangeText={setBufferMinutes}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Advance Booking Payment</Text>
              <Text style={styles.helperText}>Select the percentage clients pay to reserve a slot.</Text>
              <View style={styles.percentOptions}>
                {[0, 25, 50, 100].map((pct) => (
                  <TouchableOpacity
                    key={pct}
                    style={[
                      styles.percentBtn,
                      advancePercent === pct && styles.percentBtnActive,
                    ]}
                    onPress={() => setAdvancePercent(pct)}
                  >
                    <Text
                      style={[
                        styles.percentBtnText,
                        advancePercent === pct && styles.percentBtnTextActive,
                      ]}
                    >
                      {pct}%
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalCancelBtn]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalCancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalSaveBtn]}
                onPress={handleSaveService}
              >
                <Text style={styles.modalSaveBtnText}>Save Service</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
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
    gap: Theme.spacing.md,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Theme.spacing.sm,
  },
  title: {
    fontSize: Theme.typography.sizes.lg,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Theme.colors.primary,
    paddingVertical: Theme.spacing.sm,
    paddingHorizontal: Theme.spacing.md,
    borderRadius: Theme.borderRadius.md,
    gap: 4,
  },
  addBtnText: {
    color: "#ffffff",
    fontSize: Theme.typography.sizes.sm,
    fontWeight: "bold",
  },
  emptyCard: {
    backgroundColor: Theme.colors.cardBackground,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.xl,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Theme.colors.border,
  },
  emptyText: {
    fontSize: Theme.typography.sizes.sm,
    color: Theme.colors.textSecondary,
    textAlign: "center",
    marginTop: Theme.spacing.sm,
  },
  serviceCard: {
    backgroundColor: Theme.colors.cardBackground,
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    padding: Theme.spacing.md,
    gap: Theme.spacing.sm,
    shadowColor: Theme.colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 1,
  },
  inactiveCard: {
    opacity: 0.6,
    backgroundColor: Theme.colors.borderLight,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  serviceName: {
    fontSize: Theme.typography.sizes.md,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  inactiveText: {
    color: Theme.colors.textSecondary,
  },
  serviceDesc: {
    fontSize: Theme.typography.sizes.sm,
    color: Theme.colors.textSecondary,
    marginTop: 4,
  },
  detailsRow: {
    flexDirection: "row",
    gap: Theme.spacing.md,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  detailText: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.textSecondary,
    fontWeight: "600",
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
  advanceText: {
    fontSize: 10,
    fontWeight: "bold",
    color: Theme.colors.primary,
  },
  editBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: Theme.spacing.xs,
    paddingHorizontal: Theme.spacing.sm,
    borderRadius: Theme.borderRadius.sm,
    borderWidth: 1,
    borderColor: Theme.colors.primaryLight,
  },
  editBtnText: {
    color: Theme.colors.primary,
    fontSize: Theme.typography.sizes.xs,
    fontWeight: "bold",
  },

  // Modal styling
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.4)",
    justifyContent: "flex-end",
  },
  modalScroll: {
    backgroundColor: Theme.colors.cardBackground,
    borderTopLeftRadius: Theme.borderRadius.xl,
    borderTopRightRadius: Theme.borderRadius.xl,
    maxHeight: "90%",
  },
  modalContent: {
    padding: Theme.spacing.lg,
    gap: Theme.spacing.md,
    paddingBottom: Theme.spacing.xxl,
  },
  modalTitle: {
    fontSize: Theme.typography.sizes.xl,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
    marginBottom: Theme.spacing.xs,
  },
  inputGroup: {
    gap: Theme.spacing.xs,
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
    padding: Theme.spacing.sm,
    backgroundColor: Theme.colors.background,
    fontSize: Theme.typography.sizes.md,
    color: Theme.colors.textPrimary,
  },
  formRow: {
    flexDirection: "row",
    gap: Theme.spacing.md,
  },
  helperText: {
    fontSize: 10,
    color: Theme.colors.textMuted,
  },
  percentOptions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: Theme.spacing.xs,
  },
  percentBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    paddingVertical: Theme.spacing.sm,
    alignItems: "center",
    borderRadius: Theme.borderRadius.md,
    marginHorizontal: 2,
    backgroundColor: Theme.colors.cardBackground,
  },
  percentBtnActive: {
    backgroundColor: Theme.colors.primary,
    borderColor: Theme.colors.primary,
  },
  percentBtnText: {
    fontSize: Theme.typography.sizes.sm,
    fontWeight: "bold",
    color: Theme.colors.textSecondary,
  },
  percentBtnTextActive: {
    color: "#ffffff",
  },
  modalActions: {
    flexDirection: "row",
    gap: Theme.spacing.md,
    marginTop: Theme.spacing.md,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: Theme.spacing.md,
    borderRadius: Theme.borderRadius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  modalCancelBtn: {
    backgroundColor: Theme.colors.background,
    borderWidth: 1,
    borderColor: Theme.colors.border,
  },
  modalCancelBtnText: {
    color: Theme.colors.textSecondary,
    fontWeight: "bold",
  },
  modalSaveBtn: {
    backgroundColor: Theme.colors.primary,
  },
  modalSaveBtnText: {
    color: "#ffffff",
    fontWeight: "bold",
  },
});
