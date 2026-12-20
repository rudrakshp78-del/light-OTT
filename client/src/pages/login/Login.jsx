import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { VisibilityOffOutlined, VisibilityOutlined } from "@material-ui/icons";
import { login } from "../../authContext/apiCalls";
import { AuthContext } from "../../authContext/AuthContext";
import lightLogo from "../../assets/light-logo.svg";
import "./login.scss";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { isFetching, error, dispatch } = useContext(AuthContext);

  const handleLogin = (e) => {
    e.preventDefault();
    login({ email: email.trim(), password }, dispatch);
  };

  return (
    <div className="login">
      <header className="top">
        <div className="wrapper">
          <Link to="/register" className="link">
            <img className="logo" src={lightLogo} alt="Light" />
          </Link>
          <Link to="/register" className="link">
            <button type="button" className="joinButton">
              Join Light
            </button>
          </Link>
        </div>
      </header>

      <main className="container">
        <form className="card" onSubmit={handleLogin}>
          <div>
            <h1>Welcome back</h1>
            <p className="cardSubtitle">Sign in to continue watching on Light.</p>
          </div>

          <div className="field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="login-password">Password</label>
            <div className="passwordField">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="toggleVisibility"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <VisibilityOffOutlined className="eyeIcon" />
                ) : (
                  <VisibilityOutlined className="eyeIcon" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="error" role="alert">
              Invalid email or password. Please try again.
            </div>
          )}

          <button className="loginButton" type="submit" disabled={isFetching}>
            {isFetching ? "Signing in..." : "Sign In"}
          </button>

          <p className="signupText">
            New to Light?{" "}
            <Link to="/register" className="link">
              <b>Create an account</b>
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}
