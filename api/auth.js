import AsyncStorage from "@react-native-async-storage/async-storage";
import jwtDecode from "jwt-decode";

export const getCurrentUser = async () => {
  const token = await AsyncStorage.getItem("token");
  if (!token) return null;

  try {
    const decoded = jwtDecode(token);
    const now = Date.now() / 1000;

    // check if token expired
    if (decoded.exp && decoded.exp < now) {
      await AsyncStorage.removeItem("token");
      return null;
    }

    return decoded; // { id, username, ... }
  } catch (err) {
    await AsyncStorage.removeItem("token");
    return null;
  }
};
