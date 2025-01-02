import { createSlice } from '@reduxjs/toolkit';
import { revokeToken } from '../utils/auth';

const initialState = {
  accessToken: localStorage.getItem('accessToken') || null,
  refreshToken: localStorage.getItem('refreshToken') || null,
  expiresIn: null,
  isAuthenticated: !!localStorage.getItem('accessToken'),
  userLoginId: localStorage.getItem('userLoginId') || null,
  userName: localStorage.getItem('userName') || null,
  userAvataUrl: localStorage.getItem('userAvataUrl') || null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    login: (state, action) => {
      // debugger;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.userLoginId = action.payload.userLoginId;
      state.expiresIn = action.payload.expiresIn;
      state.isAuthenticated = true;
      state.userName = action.payload.userName;
      state.userAvataUrl = action.payload.userAvataUrl;
      
    },
    logout: (state) => {
        //debugger;
        if (state.userLoginId && state.refreshToken) {
            revokeToken(state.userLoginId, state.refreshToken);
        }

      state.accessToken = null;
      state.refreshToken = null;
      state.userLoginId = null;
      state.userName = null;
      state.userAvataUrl = null;
      state.isAuthenticated = false;
      localStorage.clear();
    },
    restoreSession: (state) => {
      // debugger;
      const token = localStorage.getItem('accessToken');
      const refresh = localStorage.getItem('refreshToken');
      const  userLoginId=localStorage.getItem('userLoginId');
      const  userName=localStorage.getItem('userName');
      const  userAvataUrl=localStorage.getItem('userAvataUrl');
      if (token && refresh) {
        state.accessToken = token;
        state.refreshToken = refresh;
        state.userLoginId = userLoginId;
        state.userName = userName;
        state.userAvataUrl = userAvataUrl;
        state.isAuthenticated = true;
      }
    },
  },
});

export const { login, logout, restoreSession } = authSlice.actions;
export default authSlice.reducer;