import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { getBaseUrl } from "../api/api.js";

export default function ProfileScreen() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const [pay, setPay] = useState(user?.pay || "");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const BASE_URL = await getBaseUrl();
        const token = await AsyncStorage.getItem("token");

        const response = await fetch(`${BASE_URL}/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await response.json();

        if (response.ok) {
          setUser(data);
        } else {
          console.log("Profile fetch failed:", data.message);
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleUpdatePay = async () => {
    try {
      const BASE_URL = await getBaseUrl();
      const token = await AsyncStorage.getItem("token");

      const response = await fetch(`${BASE_URL}/updatePay`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ pay }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Pay updated successfully!");
        setUser((prev) => ({ ...prev, pay }));
      } else {
        alert("Failed to update pay: " + data.message);
      }
    } catch (error) {
      console.error("Error updating pay:", error);
    }
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem("token");
    router.push("/");
  };

  if (loading)
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );

  if (!user)
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Could not load user data.</Text>
      </View>
    );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }}
    behavior={Platform.OS === "ios" ? "padding" : "height"}
  >
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Your Profile</Text>
        <View style={styles.infoContainer}>
          <Text style={styles.label}>Username:</Text>
          <Text style={styles.value}>{user.username}</Text>
        </View>
        <View style={styles.infoContainer}>
          <Text style={styles.label}>User ID:</Text>
          <Text style={styles.value}>{user.id}</Text>
        </View>
        <View style={styles.infoContainer}>
          <Text style={styles.label}>Pay Rate:</Text>
          <Text style={styles.value}>{user.pay}</Text>
        </View>
        <View>
          <TextInput
            style={styles.input}
            placeholder="Enter pay rate"
            keyboardType="numeric"
            value={pay}
            onChangeText={setPay}
          />
          <TouchableOpacity style={styles.button} onPress={handleUpdatePay}>
            <Text style={styles.buttonText}>Update Pay</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.logOut} onPress={handleLogout}>
          <Text style={styles.buttonText}>Log Out</Text>
        </TouchableOpacity>
      </View>
          </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f2f4f7",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  card: {
    backgroundColor: "#fff",
    width: "100%",
    maxWidth: 350,
    borderRadius: 20,
    padding: 30,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 5,
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#222",
    marginBottom: 25,
  },
  infoContainer: {
    width: "100%",
    marginBottom: 15,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  label: {
    fontSize: 16,
    color: "#666",
  },
  value: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  button: {
    marginTop: 30,
    backgroundColor: "#681bab",
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
  },
  logOut: {
    marginTop: 30,
    backgroundColor: "#ef4444",
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f2f4f7",
  },
  loadingText: {
    marginTop: 10,
    color: "#555",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f2f4f7",
  },
  errorText: {
    color: "#ef4444",
    fontSize: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#fafafa",
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 10,
    fontSize: 16,
    color: "#333",
    marginBottom: 15,
  },
});
