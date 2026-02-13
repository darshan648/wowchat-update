// src/pages/setting/settingSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import { teamApi } from '../components/teams/slice/teamApi';
import { userApi } from '../components/users/slice/userApi';

import type { ITeamItem, IUserItem } from '../setting.types';

interface SettingState {
  teamList: { list: ITeamItem[]; total: number } | null;
  userList: { list: IUserItem[]; total: number } | null;
  userProfileDtl: any | null;
}

const initialState: SettingState = {
  teamList: null,
  userList: null,
  userProfileDtl: null,
};

const settingSlice = createSlice({
  name: 'setting',
  initialState,
  reducers: {
    setTeamList: (state, action: PayloadAction<{ list: ITeamItem[]; total: number }>) => {
      state.teamList = action.payload;
    },

    resetSettingState: () => initialState, // ✅ reset everything
  },
  extraReducers: (builder) => {
    builder
      .addMatcher(
        teamApi.endpoints.filterTeam.matchFulfilled,
        (state, action: PayloadAction<{ list: ITeamItem[]; total: number }>) => {
          state.teamList = action.payload;
        }
      )
      .addMatcher(
        userApi.endpoints.getUserList.matchFulfilled,
        (state, action: PayloadAction<{ list: IUserItem[]; total: number }>) => {
          state.userList = action.payload;
        }
      )
      .addMatcher(userApi.endpoints.getUserDtl.matchFulfilled, (state, action) => {
        state.userProfileDtl = action.payload;
      });
  },
});

export const { setTeamList, resetSettingState } = settingSlice.actions;
export default settingSlice.reducer;
