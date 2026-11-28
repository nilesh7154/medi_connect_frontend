// src/features/auth/authSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Async thunks for login & register
// export const loginUser = createAsyncThunk(
//   "auth/loginUser",
//   async (credentials, thunkAPI) => {
//     try {
//       // Fake API call (replace with real API)
//       const response = await new Promise((resolve) =>
//         setTimeout(() => {
//           if (
//             credentials.email === "test@example.com" &&
//             credentials.password === "password123"
//           ) {
//             resolve({
//               id: 1,
//               email: credentials.email,
//               name: "Test User",
//             });
//           } else {
//             throw new Error("Invalid email or password");
//           }
//         }, 1000)
//       );
//       return response;
//     } catch (error) {
//       return thunkAPI.rejectWithValue(error.message);
//     }
//   }
// );
import API from "../../api/api.js";

export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (credentials, thunkAPI) => {
    try {
      const response = await API.post("/users/login", credentials);
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data || "Login failed"
      );
    }
  }
);

export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async (userData, thunkAPI) => {
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'}/users/register`,
        {
          name: userData.firstName + " " + userData.lastName,
          email: userData.email,
          password: userData.password,
          role: userData.userType.toUpperCase()
        }
      );

      return response.data;

    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data || "Registration failed"
      );
    }
  }
);

// export const registerUser = createAsyncThunk(
//   "auth/registerUser",
//   async (userData, thunkAPI) => {
//     try {
//       // Fake API call (replace with backend call)
//       const response = await new Promise((resolve) =>
//         setTimeout(() => {
//           resolve({
//             id: Date.now(),
//             ...userData,
//           });
//         }, 1000)
//       );
//       return response;
//     } catch (error) {
// return thunkAPI.rejectWithValue(error.message);
//     }
//   }
// );

const authSlice = createSlice({
  name: "auth",
initialState: {
  user: JSON.parse(localStorage.getItem("user")) || null,
  isAuthenticated: !!localStorage.getItem("user"),
  loading: false,
  error: null,
},
  reducers: {
logout: (state) => {
  state.user = null;
  state.isAuthenticated = false;

  localStorage.removeItem("user");
},
  },
  extraReducers: (builder) => {
    // Login
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
  state.loading = false;
  state.user = action.payload;
  state.isAuthenticated = true;

  localStorage.setItem("user", JSON.stringify(action.payload));
})
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Register
    builder
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
  state.loading = false;
  state.user = action.payload;
  state.isAuthenticated = true;

  localStorage.setItem("user", JSON.stringify(action.payload));
})
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
