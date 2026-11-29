import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import API from "../../api/api";

// ── Async thunks ──────────────────────────────────────────────────────────

export const fetchAllAppointments = createAsyncThunk(
  "appointments/fetchAll",
  async (_, thunkAPI) => {
    try {
      const res = await API.get("/appointments");
      return res.data;
    } catch (e) {
      return thunkAPI.rejectWithValue(e.response?.data || "Failed to fetch");
    }
  }
);

export const fetchMyAppointments = createAsyncThunk(
  "appointments/fetchMine",
  async (patientId, thunkAPI) => {
    try {
      const res = await API.get(`/appointments/patient/${patientId}`);
      return res.data;
    } catch (e) {
      return thunkAPI.rejectWithValue(e.response?.data || "Failed to fetch");
    }
  }
);

export const bookAppointment = createAsyncThunk(
  "appointments/book",
  async (appointmentData, thunkAPI) => {
    try {
      const res = await API.post("/appointments/book", appointmentData);
      return res.data;
    } catch (e) {
      return thunkAPI.rejectWithValue(e.response?.data || "Booking failed");
    }
  }
);

export const cancelAppointment = createAsyncThunk(
  "appointments/cancel",
  async (id, thunkAPI) => {
    try {
      await API.delete(`/appointments/${id}`);
      return id;
    } catch (e) {
      return thunkAPI.rejectWithValue(e.response?.data || "Cancel failed");
    }
  }
);

export const updateAppointmentStatusAsync = createAsyncThunk(
  "appointments/updateStatus",
  async ({ id, status }, thunkAPI) => {
    try {
      const res = await API.put(`/appointments/${id}/status`, { status });
      return res.data;
    } catch (e) {
      return thunkAPI.rejectWithValue(e.response?.data || "Update failed");
    }
  }
);

// ── Slice ─────────────────────────────────────────────────────────────────

const appointmentSlice = createSlice({
  name: "appointments",
  initialState: {
    list: [],
    loading: false,
    error: null,
    bookingSuccess: false,
  },
  reducers: {
    clearBookingSuccess: (state) => { state.bookingSuccess = false; },
    // Legacy local action kept for compatibility
    addAppointment: (state, action) => {
      state.list.push({ id: Date.now(), status: "BOOKED", ...action.payload });
    },
    updateAppointmentStatus: (state, action) => {
      const { id, status } = action.payload;
      const appt = state.list.find((a) => a.id === id);
      if (appt) appt.status = status;
    },
  },
  extraReducers: (builder) => {
    // fetchAll
    builder
      .addCase(fetchAllAppointments.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchAllAppointments.fulfilled, (state, action) => { state.loading = false; state.list = action.payload; })
      .addCase(fetchAllAppointments.rejected, (state, action) => { state.loading = false; state.error = action.payload; });

    // fetchMine
    builder
      .addCase(fetchMyAppointments.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchMyAppointments.fulfilled, (state, action) => { state.loading = false; state.list = action.payload; })
      .addCase(fetchMyAppointments.rejected, (state, action) => { state.loading = false; state.error = action.payload; });

    // book
    builder
      .addCase(bookAppointment.pending, (state) => { state.loading = true; state.error = null; state.bookingSuccess = false; })
      .addCase(bookAppointment.fulfilled, (state, action) => {
        state.loading = false;
        state.bookingSuccess = true;
        state.list.push(action.payload);
      })
      .addCase(bookAppointment.rejected, (state, action) => { state.loading = false; state.error = action.payload; });

    // cancel
    builder
      .addCase(cancelAppointment.fulfilled, (state, action) => {
        state.list = state.list.filter((a) => a.id !== action.payload);
      });

    // updateStatus
    builder
      .addCase(updateAppointmentStatusAsync.fulfilled, (state, action) => {
        const idx = state.list.findIndex((a) => a.id === action.payload.id);
        if (idx !== -1) state.list[idx] = action.payload;
      });
  },
});

export const { addAppointment, updateAppointmentStatus, clearBookingSuccess } = appointmentSlice.actions;
export default appointmentSlice.reducer;

