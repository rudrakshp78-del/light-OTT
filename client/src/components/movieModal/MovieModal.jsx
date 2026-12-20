import { useEffect } from "react";
import {
  CloseRounded,
  LanguageRounded,
  PlayArrowRounded,
} from "@material-ui/icons";
import { Link } from "react-router-dom";
import "./movieModal.scss";

export default function MovieModal({ movie, onClose }) {
  useEffect(() => {
    if (!movie) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [movie, onClose]);

  if (!movie) return null;

  const languages = Array.isArray(movie.languages) ? movie.languages : [];

  const rememberMovie = (langName) => {
    try {
      sessionStorage.setItem("lastMovie", JSON.stringify(movie));
      if (langName) {
        sessionStorage.setItem("lastLanguage", langName);
      } else {
        sessionStorage.removeItem("lastLanguage");
      }
    } catch {
      // Ignore storage quota errors
    }
  };

  return (
    <div
      className="movieModalBackdrop"
      role="dialog"
      aria-modal="true"
      aria-label={movie.title || "Title details"}
      onClick={onClose}
    >
      <div className="movieModal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="closeBtn"
          onClick={onClose}
          aria-label="Close details"
        >
          <CloseRounded />
        </button>

        <div className="banner">
          {movie.img ? (
            <img src={movie.img} alt={movie.title || ""} />
          ) : (
            <div className="bannerFallback" />
          )}
          <div className="bannerScrim" />
          <div className="bannerContent">
            {movie.imgTitle ? (
              <img
                className="titleImg"
                src={movie.imgTitle}
                alt={movie.title || ""}
              />
            ) : (
              <h2>{movie.title}</h2>
            )}
            <div className="actions">
              <Link
                to={{
                  pathname: "/watch",
                  movie,
                  initialLanguage: languages[0]?.name || "",
                }}
                className="link"
                onClick={() => {
                  rememberMovie(languages[0]?.name || "");
                  onClose();
                }}
              >
                <button type="button" className="playBtn">
                  <PlayArrowRounded />
                  <span>Play Now</span>
                </button>
              </Link>
            </div>
          </div>
        </div>

        <div className="details">
          <div className="meta">
            <span className="badge type">
              {movie.isSeries ? "Series" : "Movie"}
            </span>
            {movie.year && <span className="metaText">{movie.year}</span>}
            {movie.limit && <span className="badge">+{movie.limit}</span>}
            {movie.duration && (
              <span className="metaText">{movie.duration}</span>
            )}
            {movie.genre && <span className="badge genre">{movie.genre}</span>}
            <span className="badge hd">HD</span>
          </div>

          {movie.title && movie.imgTitle && (
            <h3 className="modalHeading">{movie.title}</h3>
          )}
          <p className="description">
            {movie.desc || "No description available for this title."}
          </p>

          {languages.length > 0 && (
            <div className="languagesSection">
              <div className="langTitle">
                <LanguageRounded className="langIcon" />
                <span>Available Languages — Click to play</span>
              </div>
              <div className="langChips">
                {languages.map((lang) => (
                  <Link
                    key={lang.name}
                    to={{
                      pathname: "/watch",
                      movie,
                      initialLanguage: lang.name,
                    }}
                    className="langChip"
                    onClick={() => {
                      rememberMovie(lang.name);
                      onClose();
                    }}
                  >
                    <PlayArrowRounded className="chipPlay" />
                    <span>{lang.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
