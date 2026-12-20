import { Link } from "react-router-dom";
import lightLogo from "../../assets/light-logo.svg";
import "./footer.scss";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footerInner">
        <div className="brand">
          <img src={lightLogo} alt="Light" />
          <p>Cinema, series, and stories in a new light.</p>
        </div>

        <nav className="footerLinks" aria-label="Footer navigation">
          <Link to="/" className="link">
            Home
          </Link>
          <Link to="/movies" className="link">
            Movies
          </Link>
          <Link to="/series" className="link">
            Series
          </Link>
        </nav>

        <span className="copy">© {new Date().getFullYear()} Light Streaming. All rights reserved.</span>
      </div>
    </footer>
  );
}
