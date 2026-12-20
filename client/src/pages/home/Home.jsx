import Navbar from "../../components/navbar/Navbar";
import Featured from "../../components/featured/Featured";
import List from "../../components/list/List";
import MovieModal from "../../components/movieModal/MovieModal";
import Footer from "../../components/footer/Footer";
import "./home.scss";
import { useContext, useEffect, useState } from "react";
import axios from "axios";
import { AuthContext } from "../../authContext/AuthContext";

const Home = ({ type }) => {
  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [genre, setGenre] = useState(null);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    setGenre(null);
  }, [type]);

  useEffect(() => {
    if (!user?.accessToken) return;
    let cancelled = false;
    setLoading(true);

    const getRandomLists = async () => {
      try {
        const params = new URLSearchParams();
        if (type) params.append("type", type);
        if (genre) params.append("genre", genre);
        const query = params.toString();

        const res = await axios.get(`/lists${query ? `?${query}` : ""}`, {
          headers: {
            token: "Bearer " + user.accessToken,
          },
        });
        if (!cancelled) {
          setLists(Array.isArray(res.data) ? res.data : []);
        }
      } catch (err) {
        console.log(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    getRandomLists();

    return () => {
      cancelled = true;
    };
  }, [type, genre, user]);

  return (
    <div className="home">
      <Navbar onSelectMovie={setSelectedMovie} />
      <Featured
        type={type}
        genre={genre}
        setGenre={setGenre}
        onSelectMovie={setSelectedMovie}
      />

      <main className="rowsSection">
        {loading ? (
          <div className="skeletonRows" aria-hidden="true">
            {[0, 1].map((row) => (
              <div key={row} className="skeletonRow">
                <div className="skRowTitle" />
                <div className="skRowCards">
                  {[0, 1, 2, 3, 4].map((card) => (
                    <div key={card} className="skCard" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : lists.length === 0 ? (
          <div className="emptyState">
            <h3>No titles match this filter</h3>
            <p>
              Try switching to another genre or clear the active filter to view
              all collections.
            </p>
            {genre && (
              <button
                type="button"
                className="clearFilterBtn"
                onClick={() => setGenre(null)}
              >
                Show All Genres
              </button>
            )}
          </div>
        ) : (
          lists.map((list, i) => (
            <List
              key={list._id || i}
              list={list}
              onSelectMovie={setSelectedMovie}
            />
          ))
        )}
      </main>

      <Footer />

      <MovieModal
        movie={selectedMovie}
        onClose={() => setSelectedMovie(null)}
      />
    </div>
  );
};

export default Home;
