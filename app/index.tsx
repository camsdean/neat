import React, { useEffect, useState } from "react";
import { Link } from "expo-router";
import { Text, View, StyleSheet, Button } from "react-native";
import { getBaseUrl } from "../api/api.js";
import axios from "axios";

export default function Index() {
  const [message, setMessage] = useState("");
  const [BASE_URL, setBaseUrl] = useState("");

  useEffect(() => {
    (async () => {
      const url = await getBaseUrl();
      setBaseUrl(url);
    })();
  }, []);

  const getMessage = async () => {
    if (!BASE_URL) return;
    try {
      const response = await fetch(`${BASE_URL}/hello`);
      const data = await response.json();
      setMessage(BASE_URL + data.message);
    } catch (error) {
      console.error("Fetch error: ", error);
      console.log(BASE_URL);
      setMessage(BASE_URL +"Error connecting to backend");
    }
  };

  return (
    <View
      style={styles.container}
    >
      <Text>Home</Text>
      <Link href="/details">View Details</Link>
      <Text>{message}</Text>
      <Button title="Get Message" onPress={getMessage} />
    </View>
  );
}

const styles= StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  }
})