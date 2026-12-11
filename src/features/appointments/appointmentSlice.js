import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import API from "../../api/api";

const extractError = (e, fallback) => {
  const data = e?.response?.data;
  if (typeof data === "string" && data.trim()) return data;
  if (data?.error) return data.error;
  if (data?.message) return data.message;
  return fallback;
};

export const fetchAllAppointments = createAsyncThunk(
  "appointments/fetchAll",
  async (status, thunkAPI) => {
    try {
      const url = status && status !== "all" ? `/appointments?status=${encodeURIComponent(status)}` : "/appointments";
      const res = await API.get(url);
      return res.data;
    } catch (e) {
      return thunkAPI.rejectWithValue(extractError(e, "Failed to fetch appointments"));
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
      return thunkAPI.rejectWithValue(extractError(e, "Failed to fetch appointments"));
    }
  }
);

export const fetchDoctorAppointments = createAsyncThunk(
  "appointments/fetchDoctor",
  async (doctorId, thunkAPI) => {
    try {
      const res = await API.get(`/appointments/doctor/${doctorId}`);
      return res.data;
    } catch (e) {
      return thunkAPI.rejectWithValue(extractError(e, "Failed to fetch doctor appointments"));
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
      return thunkAPI.rejectWithValue(extractError(e, "Booking failed"));
    }
  }
);

export const confirmAppointment = createAsyncThunk(
  "appointments/confirm",
  async (id, thunkAPI) => {
    try {
      const res = await API.put(`/appointments/${id}/confirm`);
      return res.data;
    } catch (e) {
      return thunkAPI.rejectWithValue(extractError(e, "Confirm failed"));
    }
  }
);

export const rejectAppointment = createAsyncThunk(
  "appointments/reject",
  async ({ id, reason }, thunkAPI) => {
    try {
      const res = await API.put(`/appointments/${id}/reject`, { reason });
      return res.data;
    } catch (e) {
      return thunkAPI.rejectWithValue(extractError(e, "Reject failed"));
    }
  }
);

export const cancelAppointment = createAsyncThunk(
  "appointments/cancel",
  async (arg, thunkAPI) => {
    const id = typeof arg === "object" ? arg.id : arg;
    const reason = typeof arg === "object" ? arg.reason : "Cancelled by user";
    try {
      const res = await API.put(`/appointments/${id}/cancel`, { reason });
      return res.data;
    } catch (e) {
      return thunkAPI.rejectWithValue(extractError(e, "Cancel failed"));
    }
  }
);

export const assignDoctorToAppointment = createAsyncThunk(
  "appointments/assignDoctor",
  async ({ id, doctorId }, thunkAPI) => {
    try {
      const res = await API.put(`/appointments/${id}/assign-doctor`, { doctorId });
      return res.data;
    } catch (e) {
      return thunkAPI.rejectWithValue(extractError(e, "Doctor assignment failed"));
    }
  }
);

export const requestReschedule = createAsyncThunk(
  "appointments/requestReschedule",
  async ({ id, date, time, reason }, thunkAPI) => {
    try {
      const res = await API.put(`/appointments/${id}/reschedule/request`, { date, time, reason });
      return res.data;
    } catch (e) {
      return thunkAPI.rejectWithValue(extractError(e, "Reschedule request failed"));
    }
  }
);

export const approveReschedule = createAsyncThunk(
  "appointments/approveReschedule",
  async (id, thunkAPI) => {
    try {
      const res = await API.put(`/appointments/${id}/reschedule/approve`);
      return res.data;
    } catch (e) {
      return thunkAPI.rejectWithValue(extractError(e, "Reschedule approval failed"));
    }
  }
);

export const updateAppointmentStatusAsync = createAsyncThunk(
  "appointments/updateStatus",
  async ({ id, status, reason }, thunkAPI) => {
    try {
      const res = await API.put(`/appointments/${id}/status`, { status, reason });
      return res.data;
    } catch (e) {
      return thunkAPI.rejectWithValue(extractError(e, "Update failed"));
    }
  }
);

const replaceInList = (state, updated) => {
  if (!updated || !updated.id) return;
  const idx = state.list.findIndex((a) => a.id === updated.id);
  if (idx !== -1) state.list[idx] = updated;
};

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
    clearAppointmentError: (state) => { state.error = null; },
    addAppointment: (state, action) => {
      state.list.push({ id: Date.now(), status: "PENDING_CONFIRMATION", ...action.payload });
    },
    updateAppointmentStatus: (state, action) => {
      const { id, status } = action.payload;
      const appt = state.list.find((a) => a.id === id);
      if (appt) appt.status = status;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllAppointments.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchAllAppointments.fulfilled, (state, action) => { state.loading = false; state.list = action.payload; })
      .addCase(fetchAllAppointments.rejected, (state, action) => { state.loading = false; state.error = action.payload; });

    builder
      .addCase(fetchMyAppointments.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchMyAppointments.fulfilled, (state, action) => { state.loading = false; state.list = action.payload; })
      .addCase(fetchMyAppointments.rejected, (state, action) => { state.loading = false; state.error = action.payload; });

    builder
      .addCase(fetchDoctorAppointments.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchDoctorAppointments.fulfilled, (state, action) => { state.loading = false; state.list = action.payload; })
      .addCase(fetchDoctorAppointments.rejected, (state, action) => { state.loading = false; state.error = action.payload; });

    builder
      .addCase(bookAppointment.pending, (state) => { state.loading = true; state.error = null; state.bookingSuccess = false; })
      .addCase(bookAppointment.fulfilled, (state, action) => {
        state.loading = false;
        state.bookingSuccess = true;
        state.list.push(action.payload);
      })
      .addCase(bookAppointment.rejected, (state, action) => { state.loading = false; state.error = action.payload; });

    for (const thunk of [
      confirmAppointment,
      rejectAppointment,
      cancelAppointment,
      assignDoctorToAppointment,
      requestReschedule,
      approveReschedule,
      updateAppointmentStatusAsync,
    ]) {
      builder
        .addCase(thunk.fulfilled, (state, action) => { replaceInList(state, action.payload); state.error = null; })
        .addCase(thunk.rejected, (state, action) => { state.error = action.payload; });
    }
  },
});

export const {
  addAppointment,
  updateAppointmentStatus,
  clearBookingSuccess,
  clearAppointmentError,
} = appointmentSlice.actions;
export default appointmentSlice.reducer;
