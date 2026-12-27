import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface PageContextState {
  site_id: string | null;
  location_id: string | null;
  page_id: number | null;
}

const initialState: PageContextState = {
  site_id: null,
  location_id: null,
  page_id: null,
};

const pageContextSlice = createSlice({
  name: "pageContext",
  initialState,
  reducers: {
    setPageContext: (state, action: PayloadAction<PageContextState>) => {
      state.site_id = action.payload.site_id;
      state.location_id = action.payload.location_id;
      state.page_id = action.payload.page_id;
    },
    clearPageContext: (state) => {
      state.site_id = null;
      state.location_id = null;
      state.page_id = null;
    },
  },
});

export const { setPageContext, clearPageContext } = pageContextSlice.actions;
export default pageContextSlice.reducer;
