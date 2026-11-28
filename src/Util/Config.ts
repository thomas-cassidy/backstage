const apiUrl = process.env.EXPO_PUBLIC_API_URL;

if (!apiUrl) {
  throw new Error("API_URI is not set. Copy .env.example to .env.local.");
}

export const API_URI = apiUrl;
