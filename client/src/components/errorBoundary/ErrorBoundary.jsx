import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: "100vh",
            backgroundColor: "#06070a",
            color: "#f8fafc",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "14px",
            padding: "24px",
            textAlign: "center",
          }}
        >
          <h1 style={{ fontSize: "24px", fontWeight: 700 }}>
            Something went wrong
          </h1>
          <p style={{ color: "#94a3b8", maxWidth: "420px", fontSize: "14px" }}>
            An unexpected error occurred while rendering Light. Reload the page
            to try again.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              marginTop: "6px",
              padding: "10px 22px",
              borderRadius: "6px",
              border: "none",
              background: "linear-gradient(135deg, #ffbe55 0%, #f57c00 100%)",
              color: "#090b10",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Reload Light
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
