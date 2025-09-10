import React, { useEffect, useState } from "react";
import { Link } from "expo-router";
import { Text, View, StyleSheet, Button } from "react-native";
import axios from "axios";

export default function Index() {
  const [message, setMessage] = useState("");

  const getMessage = async () => {
    try {
      const response = await fetch("http://192.168.254.11:3000/hello");
      const data = await response.json();
      setMessage(data.message);
    } catch (error) {
      console.error(error);
      setMessage("Error connecting to backend");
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