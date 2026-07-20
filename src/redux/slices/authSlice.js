import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: {
    id: 'u1',
    name: 'Alex Morgan',
    email: 'alex@atlas.money',
  
    role: 'user',
    joined: new Date().toISOString(),
  },
  isAuthenticated: false,
  loading:false,
  error:null,
};

const authSlice = createSlice({
    name :'auth',
    initialState,
    reducers: {
        loginSuccess: (state, action) => {
            state.user = action.payload.user;
            state.isAuthenticated = true;
            state.loading=false;
            state.error=null;
        },
        loginFailure: (state, action) => {
            state.user = null;
            state.isAuthenticated = false;
            state.loading=false;
            state.error=action.payload;
        },
        logout: (state) => {
            state.user = null;
            state.isAuthenticated = false;
            state.loading=false;
            state.error=null;
        },
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
        updateProfile: (state, action) => {
            state.user = { ...state.user, ...action.payload };
        }  

    }

})

export const { loginSuccess, loginFailure, logout, setLoading, updateProfile } = authSlice.actions;
export default authSlice.reducer;