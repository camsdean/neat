import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { getBaseUrl } from "../api/api.js";

export default function ProfileScreen() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editingPay, setEditingPay] = useState(false);
  const [baseUrl, setBaseUrl] = useState("");
  const router = useRouter();

  const [pay, setPay] = useState("");
  const [profileImage, setProfileImage] = useState(null);

  // Equipment state
  const [equipment, setEquipment] = useState([]);
  const [showEquipmentModal, setShowEquipmentModal] = useState(false);
  const [newEquipment, setNewEquipment] = useState({ name: "", description: "", photo: null, link: "" });

  // Links state
  const [links, setLinks] = useState([]);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [newLink, setNewLink] = useState({ title: "", url: "" });

  useEffect(() => {
    const init = async () => {
      const url = await getBaseUrl();
      setBaseUrl(url);
      fetchProfile(url);
    };
    init();
  }, []);

  const fetchProfile = async (url) => {
    try {
      const BASE_URL = url || baseUrl;
      const token = await AsyncStorage.getItem("token");
      const response = await fetch(`${BASE_URL}/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      console.log("Profile response status:", response.status);
      console.log("Profile data:", data);
      console.log("Token:", token)
      if (response.ok) {
        setUser(data);
        setPay(data.pay || "");
        setProfileImage(data.profile_image || null);
        setEquipment(data.equipment || []);
        setLinks(data.links || []);
      } else {
        console.log("Profile fetch failed:", data.message);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  // Upload profile image
  const uploadProfileImage = async (uri) => {
    try {
      const token = await AsyncStorage.getItem("token");
      const formData = new FormData();
      formData.append("image", {
        uri,
        type: "image/jpeg",
        name: "profile.jpg",
      });

      const response = await fetch(`${baseUrl}/profile/image`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
        body: formData,
      });

      const data = await response.json();
      if (response.ok) {
        setProfileImage(data.profileImage);
      } else {
        alert("Failed to upload image: " + data.message);
      }
    } catch (error) {
      console.error("Error uploading image:", error);
    }
  };

  const pickImage = async (forEquipment = false) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      alert("Permission to access photos is required!");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: forEquipment ? [4, 3] : [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      if (forEquipment) {
        setNewEquipment({ ...newEquipment, photo: uri });
      } else {
        setProfileImage(uri);
        await uploadProfileImage(uri);
      }
    }
  };

  const handleUpdatePay = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      const response = await fetch(`${baseUrl}/updatePay`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ pay }),
      });
      const data = await response.json();
      if (response.ok) {
        setUser((prev) => ({ ...prev, pay }));
        setEditingPay(false);
      } else {
        alert("Failed to update pay: " + data.message);
      }
    } catch (error) {
      console.error("Error updating pay:", error);
    }
  };

  const handleAddEquipment = async () => {
    if (!newEquipment.name.trim()) {
      alert("Equipment name is required");
      return;
    }

    try {
      const token = await AsyncStorage.getItem("token");
      const formData = new FormData();
      formData.append("name", newEquipment.name);
      formData.append("description", newEquipment.description);
      formData.append("link", newEquipment.link);

      if (newEquipment.photo) {
        formData.append("photo", {
          uri: newEquipment.photo,
          type: "image/jpeg",
          name: "equipment.jpg",
        });
      }

      const response = await fetch(`${baseUrl}/equipment`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setEquipment([data, ...equipment]);
        setNewEquipment({ name: "", description: "", photo: null, link: "" });
        setShowEquipmentModal(false);
      } else {
        alert("Failed to add equipment: " + data.message);
      }
    } catch (error) {
      console.error("Error adding equipment:", error);
      alert("Error adding equipment");
    }
  };

  const handleDeleteEquipment = async (id) => {
    try {
      const token = await AsyncStorage.getItem("token");
      const response = await fetch(`${baseUrl}/equipment/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        setEquipment(equipment.filter((e) => e.id !== id));
      } else {
        const data = await response.json();
        alert("Failed to delete: " + data.message);
      }
    } catch (error) {
      console.error("Error deleting equipment:", error);
    }
  };

  const handleAddLink = async () => {
    if (!newLink.title.trim() || !newLink.url.trim()) {
      alert("Title and URL are required");
      return;
    }

    try {
      const token = await AsyncStorage.getItem("token");
      const response = await fetch(`${baseUrl}/links`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newLink),
      });

      const data = await response.json();

      if (response.ok) {
        setLinks([data, ...links]);
        setNewLink({ title: "", url: "" });
        setShowLinkModal(false);
      } else {
        alert("Failed to add link: " + data.message);
      }
    } catch (error) {
      console.error("Error adding link:", error);
      alert("Error adding link");
    }
  };

  const handleDeleteLink = async (id) => {
    try {
      const token = await AsyncStorage.getItem("token");
      const response = await fetch(`${baseUrl}/links/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        setLinks(links.filter((l) => l.id !== id));
      } else {
        const data = await response.json();
        alert("Failed to delete: " + data.message);
      }
    } catch (error) {
      console.error("Error deleting link:", error);
    }
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem("token");
    router.push("/");
  };

  // Helper to get full image URL
  const getImageUri = (path) => {
    if (!path) return null;
    if (path.startsWith("http") || path.startsWith("file")) return path;
    return `${baseUrl}${path}`;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#681bab" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Could not load user data.</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            {/* Profile Image */}
            <TouchableOpacity onPress={() => pickImage(false)} style={styles.avatarContainer}>
              {profileImage ? (
                <Image source={{ uri: getImageUri(profileImage) }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Ionicons name="person" size={40} color="#999" />
                </View>
              )}
              <View style={styles.cameraButton}>
                <Ionicons name="camera" size={14} color="#fff" />
              </View>
            </TouchableOpacity>

            {/* Name */}
            <Text style={styles.userName}>{user.username}</Text>

            {/* Pay Rate */}
            <TouchableOpacity onPress={() => setEditingPay(true)} style={styles.payContainer}>
              <Ionicons name="cash-outline" size={18} color="#16a34a" />
              <Text style={styles.payText}>${pay || "0"}/hr</Text>
              <Ionicons name="pencil" size={14} color="#999" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Pay Edit Section */}
        {editingPay && (
          <View style={styles.section}>
            <View style={styles.editPayCard}>
              <Text style={styles.sectionTitle}>Update Pay Rate</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter hourly rate"
                keyboardType="numeric"
                value={pay}
                onChangeText={setPay}
              />
              <View style={styles.editPayButtons}>
                <TouchableOpacity style={styles.cancelButton} onPress={() => setEditingPay(false)}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveButton} onPress={handleUpdatePay}>
                  <Text style={styles.saveButtonText}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {/* Equipment Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Equipment</Text>
            <TouchableOpacity onPress={() => setShowEquipmentModal(true)} style={styles.addButton}>
              <Ionicons name="add" size={20} color="#681bab" />
              <Text style={styles.addButtonText}>Add</Text>
            </TouchableOpacity>
          </View>
          {equipment.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="briefcase-outline" size={32} color="#ccc" />
              <Text style={styles.emptyText}>No equipment added yet</Text>
            </View>
          ) : (
            equipment.map((item) => (
              <View key={item.id} style={styles.equipmentCard}>
                {item.photo ? (
                  <Image source={{ uri: getImageUri(item.photo) }} style={styles.equipmentImage} />
                ) : (
                  <View style={styles.equipmentImagePlaceholder}>
                    <Ionicons name="cube-outline" size={24} color="#999" />
                  </View>
                )}
                <View style={styles.equipmentInfo}>
                  <Text style={styles.equipmentName}>{item.name}</Text>
                  {item.description ? (
                    <Text style={styles.equipmentDesc} numberOfLines={2}>{item.description}</Text>
                  ) : null}
                  {item.link ? (
                    <TouchableOpacity style={styles.equipmentLink}>
                      <Ionicons name="link" size={12} color="#681bab" />
                      <Text style={styles.equipmentLinkText} numberOfLines={1}>{item.link}</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
                <TouchableOpacity onPress={() => handleDeleteEquipment(item.id)} style={styles.deleteButton}>
                  <Ionicons name="trash-outline" size={18} color="#ef4444" />
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        {/* Links Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Links</Text>
            <TouchableOpacity onPress={() => setShowLinkModal(true)} style={styles.addButton}>
              <Ionicons name="add" size={20} color="#681bab" />
              <Text style={styles.addButtonText}>Add</Text>
            </TouchableOpacity>
          </View>
          {links.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="link-outline" size={32} color="#ccc" />
              <Text style={styles.emptyText}>No links added yet</Text>
            </View>
          ) : (
            links.map((item) => (
              <View key={item.id} style={styles.linkCard}>
                <View style={styles.linkIcon}>
                  <Ionicons name="globe-outline" size={20} color="#681bab" />
                </View>
                <View style={styles.linkInfo}>
                  <Text style={styles.linkTitle}>{item.title}</Text>
                  <Text style={styles.linkUrl} numberOfLines={1}>{item.url}</Text>
                </View>
                <TouchableOpacity onPress={() => handleDeleteLink(item.id)} style={styles.deleteButton}>
                  <Ionicons name="trash-outline" size={18} color="#ef4444" />
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#fff" />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Add Equipment Modal */}
      <Modal visible={showEquipmentModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Equipment</Text>
              <TouchableOpacity onPress={() => setShowEquipmentModal(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <TouchableOpacity onPress={() => pickImage(true)} style={styles.photoUpload}>
              {newEquipment.photo ? (
                <Image source={{ uri: newEquipment.photo }} style={styles.photoPreview} />
              ) : (
                <>
                  <Ionicons name="camera-outline" size={32} color="#999" />
                  <Text style={styles.photoUploadText}>Add Photo</Text>
                </>
              )}
            </TouchableOpacity>
            <TextInput
              style={styles.modalInput}
              placeholder="Equipment name *"
              value={newEquipment.name}
              onChangeText={(t) => setNewEquipment({ ...newEquipment, name: t })}
            />
            <TextInput
              style={[styles.modalInput, styles.textArea]}
              placeholder="Description"
              multiline
              numberOfLines={3}
              value={newEquipment.description}
              onChangeText={(t) => setNewEquipment({ ...newEquipment, description: t })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Link (optional)"
              value={newEquipment.link}
              onChangeText={(t) => setNewEquipment({ ...newEquipment, link: t })}
              autoCapitalize="none"
            />
            <TouchableOpacity style={styles.modalSubmitButton} onPress={handleAddEquipment}>
              <Text style={styles.modalSubmitText}>Add Equipment</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Add Link Modal */}
      <Modal visible={showLinkModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Link</Text>
              <TouchableOpacity onPress={() => setShowLinkModal(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.modalInput}
              placeholder="Title *"
              value={newLink.title}
              onChangeText={(t) => setNewLink({ ...newLink, title: t })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="URL *"
              value={newLink.url}
              onChangeText={(t) => setNewLink({ ...newLink, url: t })}
              autoCapitalize="none"
              keyboardType="url"
            />
            <TouchableOpacity style={styles.modalSubmitButton} onPress={handleAddLink}>
              <Text style={styles.modalSubmitText}>Add Link</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f2f4f7" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#f2f4f7" },
  loadingText: { marginTop: 10, color: "#555" },
  errorContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#f2f4f7" },
  errorText: { color: "#ef4444", fontSize: 16 },

  // Header
  header: { backgroundColor: "#681bab", paddingTop: 60, paddingBottom: 30, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  headerContent: { alignItems: "center" },
  avatarContainer: { position: "relative", marginBottom: 12 },
  avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: "#fff" },
  avatarPlaceholder: { width: 100, height: 100, borderRadius: 50, backgroundColor: "#e5e7eb", justifyContent: "center", alignItems: "center", borderWidth: 3, borderColor: "#fff" },
  cameraButton: { position: "absolute", bottom: 0, right: 0, backgroundColor: "#681bab", width: 28, height: 28, borderRadius: 14, justifyContent: "center", alignItems: "center", borderWidth: 2, borderColor: "#fff" },
  userName: { fontSize: 22, fontWeight: "700", color: "#fff", marginBottom: 8 },
  payContainer: { flexDirection: "row", alignItems: "center", backgroundColor: "rgba(255,255,255,0.2)", paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, gap: 6 },
  payText: { color: "#fff", fontSize: 16, fontWeight: "600" },

  // Sections
  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: "700", color: "#222" },
  addButton: { flexDirection: "row", alignItems: "center", gap: 4 },
  addButtonText: { color: "#681bab", fontWeight: "600" },

  // Empty state
  emptyState: { backgroundColor: "#fff", borderRadius: 12, padding: 30, alignItems: "center", borderWidth: 1, borderColor: "#e5e7eb", borderStyle: "dashed" },
  emptyText: { color: "#999", marginTop: 8 },

  // Equipment Card
  equipmentCard: { flexDirection: "row", backgroundColor: "#fff", borderRadius: 12, padding: 12, marginBottom: 10, shadowColor: "#000", shadowOpacity: 0.05, shadowOffset: { width: 0, height: 2 }, shadowRadius: 4, elevation: 2 },
  equipmentImage: { width: 70, height: 70, borderRadius: 8 },
  equipmentImagePlaceholder: { width: 70, height: 70, borderRadius: 8, backgroundColor: "#f3f4f6", justifyContent: "center", alignItems: "center" },
  equipmentInfo: { flex: 1, marginLeft: 12, justifyContent: "center" },
  equipmentName: { fontSize: 16, fontWeight: "600", color: "#222" },
  equipmentDesc: { fontSize: 13, color: "#666", marginTop: 2 },
  equipmentLink: { flexDirection: "row", alignItems: "center", marginTop: 4, gap: 4 },
  equipmentLinkText: { fontSize: 12, color: "#681bab" },

  // Link Card
  linkCard: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 12, padding: 14, marginBottom: 10, shadowColor: "#000", shadowOpacity: 0.05, shadowOffset: { width: 0, height: 2 }, shadowRadius: 4, elevation: 2 },
  linkIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#f3e8ff", justifyContent: "center", alignItems: "center" },
  linkInfo: { flex: 1, marginLeft: 12 },
  linkTitle: { fontSize: 15, fontWeight: "600", color: "#222" },
  linkUrl: { fontSize: 12, color: "#681bab", marginTop: 2 },

  deleteButton: { padding: 8 },

  // Edit Pay
  editPayCard: { backgroundColor: "#fff", borderRadius: 12, padding: 16, shadowColor: "#000", shadowOpacity: 0.05, shadowOffset: { width: 0, height: 2 }, shadowRadius: 4, elevation: 2 },
  input: { borderWidth: 1, borderColor: "#e5e7eb", backgroundColor: "#fafafa", paddingVertical: 12, paddingHorizontal: 15, borderRadius: 10, fontSize: 16, color: "#333", marginTop: 12 },
  editPayButtons: { flexDirection: "row", gap: 10, marginTop: 16 },
  cancelButton: { flex: 1, paddingVertical: 12, borderRadius: 10, borderWidth: 1, borderColor: "#e5e7eb", alignItems: "center" },
  cancelButtonText: { color: "#666", fontWeight: "600" },
  saveButton: { flex: 1, paddingVertical: 12, borderRadius: 10, backgroundColor: "#681bab", alignItems: "center" },
  saveButtonText: { color: "#fff", fontWeight: "600" },

  // Logout
  logoutButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: "#ef4444", marginHorizontal: 16, marginTop: 30, paddingVertical: 14, borderRadius: 12, gap: 8 },
  logoutText: { color: "#fff", fontSize: 16, fontWeight: "600" },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalContent: { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: "85%" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: "700", color: "#222" },
  modalInput: { borderWidth: 1, borderColor: "#e5e7eb", backgroundColor: "#fafafa", paddingVertical: 14, paddingHorizontal: 16, borderRadius: 12, fontSize: 16, color: "#333", marginBottom: 12 },
  textArea: { height: 80, textAlignVertical: "top" },
  photoUpload: { height: 120, borderWidth: 1, borderColor: "#e5e7eb", borderStyle: "dashed", borderRadius: 12, justifyContent: "center", alignItems: "center", marginBottom: 16, backgroundColor: "#fafafa", overflow: "hidden" },
  photoUploadText: { color: "#999", marginTop: 8 },
  photoPreview: { width: "100%", height: "100%", borderRadius: 12 },
  modalSubmitButton: { backgroundColor: "#681bab", paddingVertical: 16, borderRadius: 12, alignItems: "center", marginTop: 8 },
  modalSubmitText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});