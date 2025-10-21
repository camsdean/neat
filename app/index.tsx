import { Link } from "expo-router";
import React, { useEffect, useState } from "react";
import { Button, StyleSheet, Text, TextInput, View } from "react-native";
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

  // const getMessage = async () => {
  //   if (!BASE_URL) return;
  //   try {
  //     const response = await fetch(`${BASE_URL}/hello`);
  //     const data = await response.json();
  //     setMessage(BASE_URL + data.message);
  //   } catch (error) {
  //     console.error("Fetch error: ", error);
  //     console.log(BASE_URL);
  //     setMessage(BASE_URL +"Error connecting to backend");
  //   }
  // };


  return (
    <View
      style={styles.container}
    >
      <Text>Login</Text>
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
      <Button title="Login" />
      <Link href="/signup">Register</Link>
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