"use client";

import CssBaseline from "@mui/material/CssBaseline";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import type { ReactNode } from "react";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#6c5ce7", dark: "#5647cc", contrastText: "#fff" },
    background: { default: "#f6f7fc", paper: "#fff" },
    text: { primary: "#28273b", secondary: "#727187" },
    success: { main: "#38966f" },
    warning: { main: "#c98635" },
    error: { main: "#d95561" },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: 'Inter, "Segoe UI", Arial, sans-serif',
    fontSize: 15,
    button: { fontWeight: 650, textTransform: "none" },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          minHeight: 44,
          borderRadius: 10,
          padding: "9px 16px",
          fontSize: "0.9375rem",
          boxShadow: "none",
        },
        contained: {
          boxShadow: "0 5px 14px rgba(108, 92, 231, 0.2)",
          "&:hover": { boxShadow: "0 7px 18px rgba(108, 92, 231, 0.27)" },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { borderRadius: 10, backgroundColor: "#fff" },
        input: { fontSize: "0.9375rem" },
      },
    },
    MuiInputLabel: {
      styleOverrides: { root: { fontSize: "0.9375rem" } },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 999, fontWeight: 650 },
      },
    },
  },
});

export default function MuiProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
