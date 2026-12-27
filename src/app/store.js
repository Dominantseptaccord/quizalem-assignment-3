import { configureStore, createAsyncThunk, createSlice } from '@reduxjs/toolkit';

export const loadAssessment = createAsyncThunk(
  'assessment/load',
  async (path, { signal, rejectWithValue }) => {
    const response = await fetch(path, { signal });
    const data = await response.json();
    if (!response.ok) return rejectWithValue({ status: response.status, message: data.message });
    return data;
  },
);

const initialState = { status: 'idle', path: '', requestId: null, data: null, error: null };
const assessment = createSlice({
  name: 'assessment',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(loadAssessment.pending, (_, { meta }) => ({
      ...initialState, status: 'loading', path: meta.arg, requestId: meta.requestId,
    }));
    builder.addCase(loadAssessment.fulfilled, (state, action) => {
      if (state.requestId !== action.meta.requestId) return;
      state.status = 'success';
      state.data = action.payload;
      state.requestId = null;
    });
    builder.addCase(loadAssessment.rejected, (state, action) => {
      if (state.requestId !== action.meta.requestId) return;
      if (action.meta.aborted) return initialState;
      state.status = 'error';
      state.error = action.payload ?? { message: 'Connection lost. Check the server and retry.' };
      state.requestId = null;
    });
  },
});

// Only one assessment route is mounted. Each new login owns a fresh store.
export const createStore = () => configureStore({ reducer: { assessment: assessment.reducer } });
