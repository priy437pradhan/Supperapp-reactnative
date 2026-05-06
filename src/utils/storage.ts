import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  TOKEN: '@stringer:token',
  TOKEN_EXPIRATION: '@stringer:tokenExpiration',
} as const;

const TOKEN_LIFETIME_MS = 8 * 60 * 60 * 1000;

export const storage = {
  async setToken(token: string): Promise<void> {
    const expiresAt = (Date.now() + TOKEN_LIFETIME_MS).toString();
    await AsyncStorage.setItem(KEYS.TOKEN, token);
    await AsyncStorage.setItem(KEYS.TOKEN_EXPIRATION, expiresAt);
  },

  async getToken(): Promise<string | null> {
    const token = await AsyncStorage.getItem(KEYS.TOKEN);
    const exp = await AsyncStorage.getItem(KEYS.TOKEN_EXPIRATION);

    if (!token || !exp) return null;

    if (Date.now() >= parseInt(exp, 10)) {
      await storage.clearAll();
      return null;
    }
    return token;
  },

  async clearAll(): Promise<void> {
    await AsyncStorage.removeItem(KEYS.TOKEN);
    await AsyncStorage.removeItem(KEYS.TOKEN_EXPIRATION);
  },
};