import { InfoOutlined, PlayArrowRounded } from "@material-ui/icons";
import axios from "axios";
import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../../authContext/AuthContext";
import "./featured.scss";

export default function Featured({ type, genre, setGenre, onSelectMovie }) {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    if (!user?.accessToken) return;
    let cancelled = false;
    setLoading(true);

    const getRandomContent = async () => {
      try {
        const url = type
          ? `/movies/random?type=${encodeURIComponent(type)}`
          : "/movies/random";
        const res = await axios.get(url, {
          headers: {
            token: "Bearer " + user.accessToken,
          },
        });
        if (!cancelled) {
          setContent(res.data?.[0] || null);
        }
      } catch (err) {
        console.log(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    getRandomContent();

    return () => {
      cancelled = true;
    };
  }, [type, user]);

  const rememberMovie = () => {
    if (!content) return;
    try {
      sessionStorage.setItem("lastMovie", JSON.stringify(content));
    } catch {
      // Ignore storage quota errors
    }
  };

  return (
    <section className={loading ? "featured loading" : "featured"}>
      {type && (
        <div className="category">
          <span>{type.toLowerCase().startsWith("movie") ? "Movies" : "Series"}</span>
          <select
            name="genre"
            id="genre"
            value={genre || ""}
            onChange={(e) => setGenre(e.target.value || null)}
            aria-label="Filter by genre"
          >
            <option value="">All Genres</option>
            <option value="action">Action</option>
            <option value="adventure">Adventure</option>
            <option value="comedy">Comedy</option>
            <option value="crime">Crime</option>
            <option value="fantasy">Fantasy</option>
            <option value="historical">Historical</option>
            <option value="horror">Horror</option>
            <option value="romance">Romance</option>
            <option value="sci-fi">Sci-fi</option>
            <option value="thriller">Thriller</option>
            <option value="western">Western</option>
            <option value="animation">Animation</option>
            <option value="drama">Drama</option>
            <option value="documentary">Documentary</option>
          </select>
        </div>
      )}

      {!loading && content?.img && (
        <img
          className="backdrop"
          src={content.img}
          alt={content.title || "Featured title"}
        />
      )}
      <div className="heroGradient" />

      <div className="info">
        {loading ? (
          <div className="skeletonInfo">
            <div className="sk skTitle" />
            <div className="sk skMeta" />
            <div className="sk skLine" />
            <div className="sk skLine short" />
            <div className="skButtons">
              <div className="sk skBtn" />
              <div className="sk skBtn" />
            </div>
          </div>
        ) : (
          content && (
            <>
              {content.imgTitle ? (
                <img
                  className="titleLogo"
                  src={content.imgTitle}
                  alt={content.title || ""}
                />
              ) : (
                <h1 className="titleText">{content.title}</h1>
              )}

              <div className="meta">
                <span className="pill accent">
                  {content.isSeries ? "Series" : "Movie"}
                </span>
                {content.year && <span>{content.year}</span>}
                {content.limit && <span className="pill">+{content.limit}</span>}
                {content.genre && (
                  <span className="pill genre">{content.genre}</span>
                )}
                {content.languages?.length > 0 && (
                  <span className="pill">
                    {content.languages.length === 1
                      ? content.languages[0].name
                      : `${content.languages.length} Languages`}
                  </span>
                )}
              </div>

              {content.desc && <p className="desc">{content.desc}</p>}

              <div className="buttons">
                {content.video ? (
                  <Link
                    to={{ pathname: "/watch", movie: content }}
                    className="link"
                    onClick={rememberMovie}
                  >
                    <button type="button" className="play">
                      <PlayArrowRounded />
                      <span>Play</span>
                    </button>
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="play"
                    onClick={() => onSelectMovie && onSelectMovie(content)}
                  >
                    <PlayArrowRounded />
                    <span>Play</span>
                  </button>
                )}
                <button
                  type="button"
                  className="more"
                  onClick={() => onSelectMovie && onSelectMovie(content)}
                >
                  <InfoOutlined className="moreIcon" />
                  <span>More Info</span>
                </button>
              </div>
            </>
          )
        )}
      </div>
    </section>
  );
}
