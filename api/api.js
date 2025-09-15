// config.js
import { Platform } from "react-native";
import * as Network from "@react-native-community/netinfo"

// Change this to your computer's local IPv4
const LOCAL_IP = "192.168.1.45"; 
const PORT = 3000;

export const getBaseUrl = async () => {
  if (Platform.OS === "ios") {
    return `http://${ip}:${PORT}`;
  } else if (Platform.OS === "android") {
    return `http://10.0.2.2:${PORT}`;
  } else if (Platform.OS === "web") {
    if (window.location.hostname === "localhost") {
      return `http://localhost:${PORT}`;
    } else {
      // Use local IP automatically
      const ip = await Network.getIpAddressAsync();
      return `http://${ip}:${PORT}`;
    }
  } else {
    // fallback for other platforms
    const ip = await Network.getIpAddressAsync();
    return `http://${ip}:${PORT}`;
  }
};