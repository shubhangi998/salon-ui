import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App";
import "./index.css";

import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";

const theme = createTheme({
  palette: {
    primary: {
      main: "#D4A5A5" // dusty rose
    },
    secondary: {
      main: "#B76E79" // rose gold
    },
    background: {
      default: "#FFF8F8",
      paper: "#FFFFFF"
    }
  }
});

ReactDOM.createRoot(
    document.getElementById("root")
).render(
    <ThemeProvider theme={theme}>
        <CssBaseline />
        <App />
    </ThemeProvider>
)
