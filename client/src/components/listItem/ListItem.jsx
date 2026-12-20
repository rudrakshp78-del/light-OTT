import "./listItem.scss";
import { InfoOutlined, PlayArrowRounded } from "@material-ui/icons";
import { useContext, useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { AuthContext } from "../../authContext/AuthContext";
import { isYouTubeUrl } from "../../utils/video";

export default function ListItem({ item, onSelectMovie }) {
  const [movie, setMovie] = useState(null);
  const [imgFailed, setImgFailed] = useState(false);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    if (!item || !user?.accessToken) return;
    let cancelled = false;

    const getMovie = async () => {
      try {
        const res = await axios.get("/movies/find/" + item, {
          headers: {
            token: "Bearer " + user.accessToken,
          },
        });
        if (!cancelled) {
          setMovie(res.data || null);
          setImgFailed(false);
        }
      } catch (err) {
        console.log(err);
      }
    };
    getMovie();

    return () => {
      cancelled = true;
    };
  }, [item, user]);

  const rememberMovie = () => {
    if (!movie) return;
    try {
      sessionStorage.setItem("lastMovie", JSON.stringify(movie));
    } catch {
      // Ignore storage quota errors
    }
  };

  if (!movie) {
    return <div className="listItem skeleton" aria-hidden="true" />;
  }

  const imageSrc = movie.imgSm || movie.img || "";

  return (
    <article className="listItem">
      {imageSrc && !imgFailed ? (
        <img
          src={imageSrc}
          alt={movie.title || ""}
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <div className="imgFallback">
          <span>{movie.title || "Light"}</span>
        </div>
      )}

      {movie.trailer && !isYouTubeUrl(movie.trailer) && (
        <video
          className="trailer"
          src={movie.trailer}
          muted
          loop
          playsInline
          onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
          onMouseLeave={(e) => {
            e.currentTarget.pause();
            e.currentTarget.currentTime = 0;
          }}
        />
      )}

      <div className="overlay">
        <div className="topActions">
          <Link
            to={{ pathname: "/watch", movie }}
            className="iconAction play"
            aria-label={`Play ${movie.title || "title"}`}
            onClick={rememberMovie}
          >
            <PlayArrowRounded className="actionIcon" />
          </Link>
          <button
            type="button"
            className="iconAction"
            aria-label={`More info about ${movie.title || "title"}`}
            onClick={() => onSelectMovie && onSelectMovie(movie)}
          >
            <InfoOutlined className="actionIcon small" />
          </button>
        </div>

        <div className="metaBlock">
          <h3 className="cardTitle">{movie.title}</h3>
          <div className="metaLine">
            {movie.year && <span>{movie.year}</span>}
            {movie.limit && <span className="ageBadge">+{movie.limit}</span>}
            {movie.genre && <span className="genreText">{movie.genre}</span>}
            {movie.languages?.length > 1 && (
              <span className="ageBadge">{movie.languages.length} Lang</span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
