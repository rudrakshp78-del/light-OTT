import { ArrowBackRounded, LanguageRounded } from "@material-ui/icons";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { getYouTubeEmbedUrl } from "../../utils/video";
import "./watch.scss";

export default function Watch() {
  const location = useLocation();
  const videoRef = useRef(null);
  const pendingSeekRef = useRef(null);

  const movie = useMemo(() => {
    if (location.movie) return location.movie;
    try {
      const saved = sessionStorage.getItem("lastMovie");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  }, [location.movie]);

  const languages = useMemo(
    () => (Array.isArray(movie?.languages) ? movie.languages : []),
    [movie]
  );

  const [selectedLang, setSelectedLang] = useState(() => {
    if (location.initialLanguage) return location.initialLanguage;
    try {
      const saved = sessionStorage.getItem("lastLanguage");
      if (saved) return saved;
    } catch {
      // ignore
    }
    return languages[0]?.name || "";
  });

  useEffect(() => {
    if (
      languages.length > 0 &&
      !languages.some((l) => l.name === selectedLang)
    ) {
      setSelectedLang(languages[0].name);
    }
  }, [languages, selectedLang]);

  const activeTrack = languages.find((l) => l.name === selectedLang);
  const activeVideoSrc = activeTrack?.video || movie?.video || "";
  const youtubeEmbedUrl = getYouTubeEmbedUrl(activeVideoSrc);

  const handleLanguageChange = (langName) => {
    if (langName === selectedLang) return;
    const vid = videoRef.current;
    if (vid && !youtubeEmbedUrl) {
      pendingSeekRef.current = {
        time: vid.currentTime || 0,
        wasPaused: vid.paused,
      };
    }
    setSelectedLang(langName);
    try {
      sessionStorage.setItem("lastLanguage", langName);
    } catch {
      // ignore
    }
  };

  const handleLoadedMetadata = () => {
    const pending = pendingSeekRef.current;
    const vid = videoRef.current;
    if (pending && vid) {
      vid.currentTime = pending.time;
      if (!pending.wasPaused) {
        vid.play().catch(() => {});
      }
      pendingSeekRef.current = null;
    }
  };

  return (
    <div className={youtubeEmbedUrl ? "watch youtubeMode" : "watch"}>
      <div className="topBar">
        <Link to="/" className="backLink">
          <ArrowBackRounded />
          <span>Back to Home</span>
        </Link>

        <div className="topRight">
          {languages.length > 0 && (
            <div className="langSwitcher">
              <LanguageRounded className="langIcon" />
              <select
                value={selectedLang}
                onChange={(e) => handleLanguageChange(e.target.value)}
                aria-label="Select audio language"
              >
                {languages.map((lang) => (
                  <option key={lang.name} value={lang.name}>
                    {lang.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {movie?.title && (
            <div className="nowPlaying">
              <span className="label">
                {youtubeEmbedUrl ? "Official Trailer" : "Now Playing"}
                {selectedLang ? ` • ${selectedLang}` : ""}
              </span>
              <h1>{movie.title}</h1>
            </div>
          )}
        </div>
      </div>

      {youtubeEmbedUrl ? (
        <div className="iframeWrap">
          <iframe
            key={youtubeEmbedUrl}
            src={youtubeEmbedUrl}
            title={movie?.title || "Trailer player"}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      ) : activeVideoSrc ? (
        <video
          ref={videoRef}
          className="video"
          autoPlay
          controls
          playsInline
          src={activeVideoSrc}
          onLoadedMetadata={handleLoadedMetadata}
        />
      ) : (
        <div className="emptyPlayer">
          <h2>No video selected</h2>
          <p>
            Return to the catalog and pick a movie or series to start watching.
          </p>
          <Link to="/" className="returnBtn">
            Browse Titles
          </Link>
        </div>
      )}
    </div>
  );
}
