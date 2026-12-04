import { configureStore, combineReducers, Middleware, isAction } from "@reduxjs/toolkit";
import {
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from "redux-persist";
import castSliceReducer from "./cast";
import plotsSliceReducer from "./plots";
import todosSliceReducer from "./todos";
import authSliceReducer from "./auth";
import userSliceReducer from "./user";
import statusSliceReducer from "./status";
import showSliceReducer from "./show";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { setupInterceptors } from "../Util/Axios";

const rootReducer = combineReducers({
  status: statusSliceReducer,
  auth: authSliceReducer,
  user: userSliceReducer,
  show: showSliceReducer,
  cast: castSliceReducer,
  plots: plotsSliceReducer,
  todos: todosSliceReducer,
});

export type RootStateType = ReturnType<typeof rootReducer>;

const persistRootReducer = persistReducer(
  {
    key: "rootReducer",
    storage: AsyncStorage,
  },
  rootReducer,
);

const ACTION_LOGGER: Middleware = ({ getState }) => {
  return (next) => (action) => {
    if (__DEV__ && isAction(action)) console.log(action.type);
    return next(action);
  };
};

const store = configureStore({
  reducer: persistRootReducer,
  middleware: (getDefault) =>
    getDefault({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat([ACTION_LOGGER]),
});

setupInterceptors(store);
export type AppStore = typeof store;

export const storePersistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
