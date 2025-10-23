import AsyncStorage from "@react-native-async-storage/async-storage";
import { Link } from "expo-router";
import { jwtDecode } from "jwt-decode";
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";


export default function HomeScreen() {
    const [username, setUsername] = useState("");

    useEffect(() => {
    const fetchUser = async () => {
      const token = await AsyncStorage.getItem("token");
      if (token) {
        const decoded = jwtDecode<{ username: string }>(token);
        setUsername(decoded.username);
      }
    };
    fetchUser();
  }, []);

  return (
    <View style={styles.container}>
        <Text>Welcome, {username ? username : "Guest"} to Neat!</Text>
        <Link href="/profile">View Profile</Link>
      
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});