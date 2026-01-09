import AsyncStorage from "@react-native-async-storage/async-storage";
import { Link, Stack } from "expo-router";
import React, { useEffect, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";

export default function RootLayout() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const checkToken = async () => {
      const token = await AsyncStorage.getItem("token");
      setIsLoggedIn(!!token); // true if token exists
    };

    checkToken();

    // Listen for changes when user logs in/out
    const interval = setInterval(checkToken, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
    {/* Main App Screens */}
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#681bab',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        headerShown: false,
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="profile" />
      <Stack.Screen name="signup" />
      <Stack.Screen name="home" />
    </Stack>

     {/* Show bottom nav ONLY if logged in */}
      {isLoggedIn && (
        <View
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: 60,
            backgroundColor: "#681bab",
            borderTopWidth: 1,
            borderColor: "#ddd",
            flexDirection: "row",
            justifyContent: "space-around",
            alignItems: "center",
            paddingBottom: 5
          }}
        >
          <Link href="/home" asChild>
            <TouchableOpacity>
              <Text style={{ color: "white", fontSize: 16, fontWeight:"900" }}>Home</Text>
            </TouchableOpacity>
          </Link>

          <Link href="/profile" asChild>
            <TouchableOpacity>
              <Text style={{ color: "white", fontSize: 16, fontWeight:"900" }}>Profile</Text>
            </TouchableOpacity>
          </Link>

          {/* <Link href="/settings" asChild>
            <TouchableOpacity>
              <Text style={{ fontSize: 16 }}>Settings</Text>
            </TouchableOpacity>
          </Link> */}
        </View>
      )}
    </>
  );
}
