// import { Platform } from "react-native";
// import * as Network from "expo-network";

// export const PORT = 3000;

// export const getBaseUrl = async () => {
//   let ip;

//   if (Platform.OS === "ios") {
//     ip = "localhost"; // iOS simulator
//   } else if (Platform.OS === "android") {
//     ip = "10.0.2.2"; // Android emulator
//   } else {
//     // For real devices (iOS/Android) and fallback
//     ip = await Network.getIpAddressAsync(); 
//   }

//   return `http://${ip}:${PORT}`;
// };

// /**
//  * Generic POST helper
//  */
// export const postData = async (endpoint, payload) => {
//   try {
//     const baseUrl = await getBaseUrl();
//     const response = await fetch(`${baseUrl}${endpoint}`, {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify(payload),
//     });

//     if (!response.ok) {
//       const text = await response.text();
//       throw new Error(text || "Server error");
//     }

//     const data = await response.json().catch(() => {
//       throw new Error("Invalid JSON from server");
//     });

//     return data;
//   } catch (error) {
//     console.error("API Error:", error);
//     throw error;
//   }
// };





// config.js THIS WORKSSSS
import { Platform, Alert } from "react-native";
import * as Network from "@react-native-community/netinfo"

// Change this to your computer's local IPv4
const LOCAL_IP = "192.168.1.45"; 
const BLD_IP = "192.168.254.11";
const PORT = 3000;
const ipAddress = process.env.EXPO_PUBLIC_IP_ADDRESS;


export const getBaseUrl = async () => {
  let ip;

  if (Platform.OS === "ios") {
    // iOS simulator uses localhost
    Alert.alert("iOS Device Detected")
    ip = Platform.isPad || Platform.isTVOS ? "localhost" : ipAddress;
  } else if (Platform.OS === "android") {
    // Android emulator uses 10.0.2.2
    ip = "10.0.2.2";
  } else if (Platform.OS === "web") {
    window.alert("Web Detected")
    ip = window.location.hostname === "localhost"
      ? "localhost"
      : await Network.getIpAddressAsync();
  } else {
    // Real device: use LAN IP automatically
    ip = await Network.getIpAddressAsync();
  }

  return `http://${ip}:${PORT}`;
};