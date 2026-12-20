import axios from "axios";
import { useState } from "react";
import { Link, useHistory } from "react-router-dom";
import {
  ArrowBackRounded,
  ArrowForwardRounded,
  VisibilityOutlined,
  VisibilityOffOutlined,
} from "@material-ui/icons";
import lightLogo from "../../assets/light-logo.svg";
import "./register.scss";

export default function Register() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const history = useHistory();

  const handleStart = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setEmail(trimmed);
    setStep(2);
  };

  const handleFinish = async (e) => {
    e.preventDefault();
    const trimmedUser = username.trim();
    if (!trimmedUser || !password) {
      setError("Please enter both a username and password.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setError("");
    setIsSubmitting(true);
    try {
      await axios.post("/auth/register", {
        email,
        username: trimmedUser,
        password,
      });
      history.push("/login");
    } catch (err) {
      const msg =
        err.response?.data && typeof err.response.data === "string"
          ? err.response.data
          : "Unable to create account. Make sure the API server is running.";
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="register">
      <header className="top">
        <div className="wrapper">
          <img className="logo" src={lightLogo} alt="Light" />
          <Link to="/login" className="link">
            <button type="button" className="loginButton">
              Sign In
            </button>
          </Link>
        </div>
      </header>

      <main className="container">
        <div className="hero">
          <span className="eyebrow">Stream without limits</span>
          <h1>Movies, series, and stories in a new light.</h1>
          <p className="subtitle">
            Watch anywhere on any screen. Ready to start? Enter your email to
            create your Light account.
          </p>

          {step === 1 ? (
            <form className="emailForm" onSubmit={handleStart}>
              <input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                aria-label="Email address"
              />
              <button type="submit" className="primaryButton">
                <span>Get Started</span>
                <ArrowForwardRounded className="btnIcon" />
              </button>
            </form>
          ) : (
            <form className="accountCard" onSubmit={handleFinish}>
              <div className="accountHeader">
                <button
                  type="button"
                  className="backStep"
                  onClick={() => {
                    setError("");
                    setStep(1);
                  }}
                >
                  <ArrowBackRounded className="backIcon" />
                  <span>{email}</span>
                </button>
              </div>
              <input
                type="text"
                placeholder="Choose a username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                aria-label="Username"
              />
              <div className="passwordField">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password (min. 6 characters)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  aria-label="Password"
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
              <button
                type="submit"
                className="primaryButton full"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Creating account..." : "Create Account"}
              </button>
            </form>
          )}

          {error && (
            <div className="error" role="alert">
              {error}
            </div>
          )}

          <p className="signinHint">
            Already have an account?{" "}
            <Link to="/login" className="link">
              <b>Sign in</b>
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
