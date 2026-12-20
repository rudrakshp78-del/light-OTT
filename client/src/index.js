import React from "react";
import ReactDOM from "react-dom";
import axios from "axios";
import App from "./App";
import { AuthContextProvider } from "./authContext/AuthContext";
import ErrorBoundary from "./components/errorBoundary/ErrorBoundary";

axios.defaults.baseURL = "/api";

ReactDOM.render(
  <React.StrictMode>
    <ErrorBoundary>
      <AuthContextProvider>
        <App />
      </AuthContextProvider>
    </ErrorBoundary>
  </React.StrictMode>,
  document.getElementById("root")
);
