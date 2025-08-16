import { createSlice, PayloadAction } from '@reduxjs/toolkit';

const initialState: {
  modalIsOpen: boolean;
  children: keyof TModalChildrenList;
} = {
  modalIsOpen: false,
  children: 'default',
};

export const modalSlice = createSlice({
  name: 'modal',
  initialState,
  reducers: {
    modalVisionChange: (
      state,
      action: PayloadAction<{ modalIsOpen: boolean; children: keyof TModalChildrenList }>
    ) => {
      state.modalIsOpen = action.payload.modalIsOpen;
      state.children = action.payload.children;
    },
  },
});
export const { modalVisionChange } = modalSlice.actions;
export default modalSlice.reducer;
