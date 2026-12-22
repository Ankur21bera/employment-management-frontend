
import { createSlice } from "@reduxjs/toolkit";

const savedEmployee = sessionStorage.getItem("employeeData");

const initialState = {
  employee: savedEmployee ? JSON.parse(savedEmployee) : null,
  token: sessionStorage.getItem("employeeToken") || null,
  isAuthenticated: !!sessionStorage.getItem("employeeToken"),
};

const employeeSlice = createSlice({
  name: "employee",
  initialState,

  reducers: {
    employeeLogin: (state, action) => {
      const { token, employee } = action.payload;

      state.token = token;
      state.employee = employee;
      state.isAuthenticated = true;

      sessionStorage.setItem("employeeToken", token);
      sessionStorage.setItem(
        "employeeData",
        JSON.stringify(employee)
      );
    },

    employeeLogout: (state) => {
      state.employee = null;
      state.token = null;
      state.isAuthenticated = false;

      sessionStorage.removeItem("employeeToken");
      sessionStorage.removeItem("employeeData");
    },

    updateEmployee: (state, action) => {
      state.employee = action.payload;

      sessionStorage.setItem(
        "employeeData",
        JSON.stringify(action.payload)
      );
    },
  },
});

export const {
  employeeLogin,
  employeeLogout,
  updateEmployee,
} = employeeSlice.actions;

export default employeeSlice.reducer;
