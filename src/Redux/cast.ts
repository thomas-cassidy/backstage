import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { AxiosResponse } from "axios";
import { Alert } from "react-native";
import { CastMember } from "../Types/AppTypes";
import { AXIOS_API } from "../Util/NotAxios";
import { initialCastState } from "../Util/InitialState";
import { RootState } from "./store";
import { ImagePickerAsset } from "expo-image-picker";

interface ExpectedServerSuccess {
  status: "ok";
  cast: CastMember[];
}
interface ExpectedServerFailure {
  status: "error";
  error: string;
}

const buildCastForm = (action: string, castMember: CastMember, image?: ImagePickerAsset) => {
  const form = new FormData();
  form.append("action", action);
  form.append("data", JSON.stringify(castMember));
  if (image) {
    form.append("image", {
      uri: image.uri,
      name: image.fileName ?? "photo.jpg",
      type: image.mimeType ?? "image/jpeg",
    } as unknown as Blob);
  }
  return form;
};

export const ADD_CASTMEMBER_ASYNC = createAsyncThunk<
  CastMember[],
  { castMember: CastMember; image?: ImagePickerAsset },
  { state: RootState }
>("cast/ADD_CASTMEMBER_ASYNC", async ({ castMember, image }, { getState }) => {
  try {
    const formData = buildCastForm("ADD", castMember, image);
    const response = await AXIOS_API.post<ExpectedServerSuccess | ExpectedServerFailure>(
      `/shows/${getState().show._id}/cast`,
      formData,
    );
    if (response.data.status === "error") {
      console.log("cast add", response.data.error);
      throw new Error(response.data.error);
    }
    return response.data.cast;
  } catch (e) {
    console.log("error occurred when adding cast member");
    throw e;
  }
});

export const UPDATE_CASTMEMBER_ASYNC = createAsyncThunk<
  CastMember[],
  { castMember: CastMember; image?: ImagePickerAsset },
  { state: RootState }
>("cast/UPDATE_CASTMEMBER_ASYNC", async ({ castMember, image }, { getState, dispatch }) => {
  try {
    const formData = buildCastForm("UPDATE", castMember, image);

    const response: AxiosResponse<any, ExpectedServerSuccess | ExpectedServerFailure> =
      await AXIOS_API.post(`/shows/${getState().show._id}/cast`, formData);

    console.log("cast update axios response", response.status, response.data);
    if (response.data.status === "error") {
      console.log("cast update", response.data.error);
      throw new Error();
    } else {
      return response.data.cast;
    }
  } catch {
    console.log("error occurred in cast update");
    throw new Error("error occurred in cast update");
  }
});
export const DELETE_CASTMEMBER_ASYNC = createAsyncThunk<
  CastMember[],
  { castMember: CastMember },
  { state: RootState }
>("cast/DELETE_CASTMEMBER_ASYNC", async ({ castMember }, { getState }) => {
  try {
    const formData = buildCastForm("DELETE", castMember);

    const response: AxiosResponse<ExpectedServerSuccess | ExpectedServerFailure> =
      await AXIOS_API.post(`/shows/${getState().show._id}/cast`, formData);

    if (response.data.status === "error") {
      console.log("cast delete", response.data.error);
      throw new Error(response.data.error);
    } else {
      return response.data.cast;
    }
  } catch {
    console.log("error occurred in cast delete");
    throw new Error("error occurred in cast delete");
  }
});

export const castSlice = createSlice({
  name: "cast",
  initialState: initialCastState,
  reducers: {
    SET_CAST: ({ cast }, { payload }: PayloadAction<CastMember[]>) => {
      let allGroups: string[] = [];
      payload.map((c, i) => {
        if (c.category) {
          if (allGroups.indexOf(c.category) === -1) {
            allGroups.push(c.category);
          }
        }
      });

      return {
        cast: payload,
        groups: allGroups,
      };
    },
    ADD_GROUP: ({ groups }, { payload }: PayloadAction<string>) => {
      groups.unshift(payload);
    },
    DELETE_GROUP: ({ cast, groups }, { payload }: PayloadAction<string>) => {
      return { cast, groups: groups.filter((g) => g !== payload) };
    },
    UPDATE_GROUP: ({ groups }, { payload }: PayloadAction<{ index: number; text: string }>) => {
      groups[payload.index] = payload.text;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(UPDATE_CASTMEMBER_ASYNC.fulfilled, (_, { payload }) => {
      if (!payload) return;
      return { cast: payload, groups: [] };
    });
    builder.addCase(UPDATE_CASTMEMBER_ASYNC.rejected, () => {
      Alert.alert("Network Error", "CastMember was not updated.");
    });
    builder.addCase(ADD_CASTMEMBER_ASYNC.fulfilled, ({ cast }, { payload }) => {
      if (!payload) return;
      return { cast: payload, groups: [] };
    });
    builder.addCase(DELETE_CASTMEMBER_ASYNC.fulfilled, ({ cast }, { payload }) => {
      if (!payload) return;
      return { cast: payload, groups: [] };
    });
  },
});

export const { SET_CAST, ADD_GROUP, DELETE_GROUP, UPDATE_GROUP } = castSlice.actions;

export default castSlice.reducer;
