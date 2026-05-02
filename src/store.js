import { configureStore, createSlice } from '@reduxjs/toolkit';

const threatSlice = createSlice({
  name: 'threats',
  initialState: {
    data: [],
    loading: false,
    theme: 'dark', 
  },
  reducers: {
    setThreats: (state, action) => { state.data = action.payload; },
    setLoading: (state, action) => { state.loading = action.payload; },
    toggleTheme: (state) => { state.theme = state.theme === 'light' ? 'dark' : 'light'; }
  }
});

export const { setThreats, setLoading, toggleTheme } = threatSlice.actions;

export const store = configureStore({
  reducer: {
    threats: threatSlice.reducer,
  }
});