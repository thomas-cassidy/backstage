import axios from "axios";
import * as secureStore from "expo-secure-store";
import { API_URI } from "./Config";

export const refreshAccessToken = async (): Promise<string> => {
  const REFRESH_TOKEN = await secureStore.getItemAsync("REFRESH_TOKEN");
  if (!REFRESH_TOKEN) throw new Error("No refresh token");

  let { data } = await axios.post(
    `${API_URI}/refresh`,
    {},
    { headers: { "x-refresh-token": REFRESH_TOKEN } },
  );

  await secureStore.setItemAsync("REFRESH_TOKEN", data.REFRESH_TOKEN);

  return data.ACCESS_TOKEN;
};
