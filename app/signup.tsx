import React, { useEffect, useState } from "react";
import { Alert, Button, StyleSheet, Text, TextInput, View } from "react-native";
import { getBaseUrl } from "../api/api.js";

export default function Index() {
  const [message, setMessage] = useState("");
  const [BASE_URL, setBaseUrl] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    (async () => {
      const url = await getBaseUrl();
      setBaseUrl(url);
    })();
  }, []);

  const handleRegister = async () => {
    if (!BASE_URL) {
    console.log("No Base URL", BASE_URL)
    Alert.alert("No Base URL")
    
    };
    try {
      const response = await fetch(`${BASE_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      // Debug
    console.log("Response status:", response.status);

    const data = await response.json().catch(() => {
      throw new Error("Invalid JSON from server");
    });

    console.log("Response data:", data);

    Alert.alert("Server says:", data.message);
    window.alert(data.message);
    } catch (error) {
      console.error("Fetch error:", error);
      Alert.alert("Error", BASE_URL);
      }
    };

  return (
    <View
      style={styles.container}
    >
      <Text>Signup</Text>
      {/* <Link href="/details">View Details</Link>
      <Button title="Backend Test" onPress={getMessage} /> */}
      {/* <Text>{message}</Text> */}
      {/* <Button title="Get Message" onPress={getMessage} /> */}
      <TextInput
        style={styles.input}
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <Button title="Register" onPress={handleRegister} />
    </View>
  );
}

const styles= StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginBottom: 10,
    borderRadius: 5,
  },
})