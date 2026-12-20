import {
  ArrowDropDownRounded,
  CloseRounded,
  DashboardRounded,
  ExitToAppRounded,
  SearchRounded,
} from "@material-ui/icons";
import axios from "axios";
import { useContext, useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { AuthContext } from "../../authContext/AuthContext";
import { logout } from "../../authContext/AuthActions";
import lightLogo from "../../assets/light-logo.svg";
import "./navbar.scss";

const DEFAULT_AVATAR =
  "https://images.pexels.com/photos/6899260/pexels-photo-6899260.jpeg?auto=compress&cs=tinysrgb&dpr=2&w=500";

const Navbar = ({ onSelectMovie }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const { user, dispatch } = useContext(AuthContext);
  const searchInputRef = useRef(null);
  const searchBoxRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.pageYOffset > 16);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setQuery("");
        setResults([]);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed || !user?.accessToken) {
      setResults([]);
      setSearching(false);
      return;
    }

    let cancelled = false;
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const res = await axios.get(
          `/movies/search?q=${encodeURIComponent(trimmed)}`,
          { headers: { token: "Bearer " + user.accessToken } }
        );
        if (!cancelled) {
          setResults(Array.isArray(res.data) ? res.data : []);
        }
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, user]);

  const handlePickResult = (movie) => {
    setSearchOpen(false);
    setQuery("");
    setResults([]);
    if (onSelectMovie) onSelectMovie(movie);
  };

  return (
    <header className={isScrolled ? "navbar scrolled" : "navbar"}>
      <div className="container">
        <div className="left">
          <Link to="/" className="logoLink">
            <img src={lightLogo} alt="Light" />
          </Link>
          <nav className="navLinks" aria-label="Primary navigation">
            <NavLink exact to="/" className="navItem" activeClassName="active">
              Home
            </NavLink>
            <NavLink to="/series" className="navItem" activeClassName="active">
              Series
            </NavLink>
            <NavLink to="/movies" className="navItem" activeClassName="active">
              Movies
            </NavLink>
            {user?.isAdmin && (
              <NavLink
                to="/admin"
                className="navItem adminLink"
                activeClassName="active"
              >
                Admin
              </NavLink>
            )}
          </nav>
        </div>

        <div className="right">
          <div
            ref={searchBoxRef}
            className={searchOpen ? "searchBox open" : "searchBox"}
          >
            <button
              type="button"
              className="iconBtn"
              aria-label="Search titles"
              onClick={() => setSearchOpen((prev) => !prev)}
            >
              <SearchRounded />
            </button>
            {searchOpen && (
              <>
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Titles or genres..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {query && (
                  <button
                    type="button"
                    className="clearBtn"
                    aria-label="Clear search"
                    onClick={() => {
                      setQuery("");
                      setResults([]);
                    }}
                  >
                    <CloseRounded className="smallIcon" />
                  </button>
                )}
              </>
            )}

            {searchOpen && query.trim() && (
              <div className="searchDropdown">
                {searching ? (
                  <div className="searchEmpty">Searching...</div>
                ) : results.length === 0 ? (
                  <div className="searchEmpty">No matching titles found.</div>
                ) : (
                  results.map((movie) => (
                    <button
                      type="button"
                      key={movie._id}
                      className="searchResult"
                      onClick={() => handlePickResult(movie)}
                    >
                      <img
                        src={movie.imgSm || movie.img || ""}
                        alt={movie.title || ""}
                      />
                      <div className="resultMeta">
                        <span className="resultTitle">{movie.title}</span>
                        <span className="resultSub">
                          {[movie.year, movie.genre]
                            .filter(Boolean)
                            .join(" • ")}
                        </span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="profile">
            <img
              src={user?.profilePic || DEFAULT_AVATAR}
              alt={user?.username || "Profile"}
            />
            <ArrowDropDownRounded className="chevron" />
            <div className="optionsWrap">
              <div className="options">
                <div className="userMeta">
                  <span className="userName">{user?.username || "Member"}</span>
                  {user?.email && <span className="userEmail">{user.email}</span>}
                </div>
                <div className="divider" />
                {user?.isAdmin && (
                  <Link to="/admin" className="menuItem">
                    <DashboardRounded className="menuIcon" />
                    <span>Admin Dashboard</span>
                  </Link>
                )}
                <button
                  type="button"
                  className="menuItem logout"
                  onClick={() => dispatch(logout())}
                >
                  <ExitToAppRounded className="menuIcon" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
