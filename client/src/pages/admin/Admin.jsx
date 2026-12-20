import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  AddRounded,
  ArrowBackRounded,
  CloseRounded,
  DeleteOutlineRounded,
  EditOutlined,
  ExitToAppRounded,
  LockOutlined,
  MovieOutlined,
  PeopleOutlineRounded,
  SearchRounded,
  ViewListOutlined,
} from "@material-ui/icons";
import { AuthContext } from "../../authContext/AuthContext";
import { logout } from "../../authContext/AuthActions";
import lightLogo from "../../assets/light-logo.svg";
import "./admin.scss";

const GENRES = [
  "adventure",
  "comedy",
  "crime",
  "fantasy",
  "historical",
  "horror",
  "romance",
  "sci-fi",
  "thriller",
  "western",
  "animation",
  "drama",
  "documentary",
  "action",
];

const LANGUAGE_PRESETS = [
  { name: "English", code: "en" },
  { name: "Hindi", code: "hi" },
  { name: "Tamil", code: "ta" },
  { name: "Telugu", code: "te" },
  { name: "Malayalam", code: "ml" },
  { name: "Spanish", code: "es" },
  { name: "Japanese", code: "ja" },
];

const EMPTY_MOVIE = {
  title: "",
  desc: "",
  img: "",
  imgTitle: "",
  imgSm: "",
  trailer: "",
  video: "",
  year: "",
  limit: "",
  genre: "",
  isSeries: false,
  languages: [],
};

const EMPTY_LIST = {
  title: "",
  type: "movies",
  genre: "",
};

export default function Admin() {
  const { user, dispatch } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("movies");
  const [movies, setMovies] = useState([]);
  const [lists, setLists] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Movies UI state
  const [movieSearch, setMovieSearch] = useState("");
  const [movieTypeFilter, setMovieTypeFilter] = useState("all");
  const [movieModalOpen, setMovieModalOpen] = useState(false);
  const [editingMovieId, setEditingMovieId] = useState(null);
  const [movieForm, setMovieForm] = useState(EMPTY_MOVIE);
  const [attachListId, setAttachListId] = useState("");
  const [savingMovie, setSavingMovie] = useState(false);
  const [confirmDeleteMovieId, setConfirmDeleteMovieId] = useState(null);

  // Lists UI state
  const [listForm, setListForm] = useState(EMPTY_LIST);
  const [editingListId, setEditingListId] = useState(null);
  const [showListForm, setShowListForm] = useState(false);
  const [savingList, setSavingList] = useState(false);
  const [confirmDeleteListId, setConfirmDeleteListId] = useState(null);
  const [pickMovieByList, setPickMovieByList] = useState({});

  // Users UI state
  const [confirmDeleteUserId, setConfirmDeleteUserId] = useState(null);

  const authHeaders = useMemo(
    () => ({ headers: { token: "Bearer " + (user?.accessToken || "") } }),
    [user?.accessToken]
  );

  const showToast = useCallback((type, text) => {
    setToast({ type, text });
    window.clearTimeout(window.__lightAdminToastTimer);
    window.__lightAdminToastTimer = window.setTimeout(() => {
      setToast(null);
    }, 3500);
  }, []);

  const fetchAll = useCallback(async () => {
    if (!user?.accessToken) return;
    setLoading(true);
    try {
      const [mRes, lRes, uRes] = await Promise.all([
        axios.get("/movies", authHeaders),
        axios.get("/lists/all", authHeaders),
        axios.get("/users", authHeaders),
      ]);
      setMovies(Array.isArray(mRes.data) ? mRes.data : []);
      setLists(Array.isArray(lRes.data) ? lRes.data : []);
      setUsers(Array.isArray(uRes.data) ? uRes.data : []);
    } catch (err) {
      const msg =
        typeof err.response?.data === "string"
          ? err.response.data
          : "Failed to load admin data. Confirm the API server is running.";
      showToast("error", msg);
    } finally {
      setLoading(false);
    }
  }, [authHeaders, showToast, user?.accessToken]);

  useEffect(() => {
    fetchAll();
    return () => window.clearTimeout(window.__lightAdminToastTimer);
  }, [fetchAll]);

  const movieMap = useMemo(() => {
    const map = {};
    movies.forEach((m) => {
      map[m._id] = m;
    });
    return map;
  }, [movies]);

  const filteredMovies = useMemo(() => {
    const q = movieSearch.trim().toLowerCase();
    return movies.filter((m) => {
      if (movieTypeFilter === "movie" && m.isSeries) return false;
      if (movieTypeFilter === "series" && !m.isSeries) return false;
      if (!q) return true;
      return (
        (m.title || "").toLowerCase().includes(q) ||
        (m.genre || "").toLowerCase().includes(q) ||
        String(m.year || "").includes(q)
      );
    });
  }, [movies, movieSearch, movieTypeFilter]);

  const openCreateMovie = () => {
    setEditingMovieId(null);
    setMovieForm(EMPTY_MOVIE);
    setAttachListId("");
    setMovieModalOpen(true);
  };

  const openEditMovie = (movie) => {
    setEditingMovieId(movie._id);
    setMovieForm({
      title: movie.title || "",
      desc: movie.desc || "",
      img: movie.img || "",
      imgTitle: movie.imgTitle || "",
      imgSm: movie.imgSm || "",
      trailer: movie.trailer || "",
      video: movie.video || "",
      year: movie.year || "",
      limit: movie.limit ?? "",
      genre: movie.genre || "",
      isSeries: Boolean(movie.isSeries),
      languages: Array.isArray(movie.languages)
        ? movie.languages.map((l) => ({
            name: l.name || "",
            code: l.code || "",
            video: l.video || "",
          }))
        : [],
    });
    setAttachListId("");
    setMovieModalOpen(true);
  };

  const addLanguagePreset = (preset) => {
    setMovieForm((prev) => {
      if (
        prev.languages.some(
          (l) => l.name.toLowerCase() === preset.name.toLowerCase()
        )
      ) {
        return prev;
      }
      return {
        ...prev,
        languages: [
          ...prev.languages,
          { name: preset.name, code: preset.code, video: "" },
        ],
      };
    });
  };

  const addCustomLanguage = () => {
    setMovieForm((prev) => ({
      ...prev,
      languages: [...prev.languages, { name: "", code: "", video: "" }],
    }));
  };

  const updateLanguageField = (idx, field, value) => {
    setMovieForm((prev) => ({
      ...prev,
      languages: prev.languages.map((l, i) =>
        i === idx ? { ...l, [field]: value } : l
      ),
    }));
  };

  const removeLanguage = (idx) => {
    setMovieForm((prev) => ({
      ...prev,
      languages: prev.languages.filter((_, i) => i !== idx),
    }));
  };

  const handleSaveMovie = async (e) => {
    e.preventDefault();
    if (!movieForm.title.trim()) {
      showToast("error", "Title is required.");
      return;
    }
    setSavingMovie(true);
    try {
      let saved;
      if (editingMovieId) {
        const res = await axios.put(
          `/movies/${editingMovieId}`,
          movieForm,
          authHeaders
        );
        saved = res.data;
        setMovies((prev) =>
          prev.map((m) => (m._id === editingMovieId ? saved : m))
        );
        showToast("success", `Updated "${saved.title}".`);
      } else {
        const res = await axios.post("/movies", movieForm, authHeaders);
        saved = res.data;
        setMovies((prev) => [saved, ...prev]);

        if (attachListId) {
          const target = lists.find((l) => l._id === attachListId);
          if (target) {
            const existing = target.Content || target.content || [];
            const nextContent = Array.from(new Set([...existing, saved._id]));
            const lRes = await axios.put(
              `/lists/${target._id}`,
              { Content: nextContent },
              authHeaders
            );
            setLists((prev) =>
              prev.map((l) => (l._id === target._id ? lRes.data : l))
            );
          }
        }
        showToast(
          "success",
          attachListId
            ? `Added "${saved.title}" and attached it to the row.`
            : `Added "${saved.title}".`
        );
      }
      setMovieModalOpen(false);
    } catch (err) {
      const msg =
        typeof err.response?.data === "string"
          ? err.response.data
          : "Could not save title.";
      showToast("error", msg);
    } finally {
      setSavingMovie(false);
    }
  };

  const handleDeleteMovie = async (id) => {
    try {
      await axios.delete(`/movies/${id}`, authHeaders);
      setMovies((prev) => prev.filter((m) => m._id !== id));
      setConfirmDeleteMovieId(null);
      showToast("success", "Title deleted.");
    } catch (err) {
      const msg =
        typeof err.response?.data === "string"
          ? err.response.data
          : "Could not delete title.";
      showToast("error", msg);
    }
  };

  const openCreateList = () => {
    setEditingListId(null);
    setListForm(EMPTY_LIST);
    setShowListForm(true);
  };

  const openEditList = (list) => {
    setEditingListId(list._id);
    setListForm({
      title: list.title || "",
      type: list.type || "movies",
      genre: list.genre || "",
    });
    setShowListForm(true);
  };

  const handleSaveList = async (e) => {
    e.preventDefault();
    if (!listForm.title.trim()) {
      showToast("error", "List title is required.");
      return;
    }
    setSavingList(true);
    try {
      if (editingListId) {
        const res = await axios.put(
          `/lists/${editingListId}`,
          listForm,
          authHeaders
        );
        setLists((prev) =>
          prev.map((l) => (l._id === editingListId ? res.data : l))
        );
        showToast("success", `Updated list "${res.data.title}".`);
      } else {
        const res = await axios.post("/lists", listForm, authHeaders);
        setLists((prev) => [res.data, ...prev]);
        showToast("success", `Created list "${res.data.title}".`);
      }
      setShowListForm(false);
      setEditingListId(null);
      setListForm(EMPTY_LIST);
    } catch (err) {
      const msg =
        typeof err.response?.data === "string"
          ? err.response.data
          : "Could not save list.";
      showToast("error", msg);
    } finally {
      setSavingList(false);
    }
  };

  const handleDeleteList = async (id) => {
    try {
      await axios.delete(`/lists/${id}`, authHeaders);
      setLists((prev) => prev.filter((l) => l._id !== id));
      setConfirmDeleteListId(null);
      showToast("success", "List deleted.");
    } catch (err) {
      const msg =
        typeof err.response?.data === "string"
          ? err.response.data
          : "Could not delete list.";
      showToast("error", msg);
    }
  };

  const handleAddMovieToList = async (list) => {
    const movieId = pickMovieByList[list._id];
    if (!movieId) return;
    const current = list.Content || list.content || [];
    if (current.includes(movieId)) {
      showToast("error", "That title is already in this list.");
      return;
    }
    try {
      const res = await axios.put(
        `/lists/${list._id}`,
        { Content: [...current, movieId] },
        authHeaders
      );
      setLists((prev) => prev.map((l) => (l._id === list._id ? res.data : l)));
      setPickMovieByList((prev) => ({ ...prev, [list._id]: "" }));
      showToast("success", "Added title to row.");
    } catch (err) {
      showToast("error", "Could not update list.");
    }
  };

  const handleRemoveMovieFromList = async (list, movieId) => {
    const current = list.Content || list.content || [];
    const next = current.filter((id) => id !== movieId);
    try {
      const res = await axios.put(
        `/lists/${list._id}`,
        { Content: next },
        authHeaders
      );
      setLists((prev) => prev.map((l) => (l._id === list._id ? res.data : l)));
      showToast("success", "Removed title from row.");
    } catch {
      showToast("error", "Could not remove title.");
    }
  };

  const handleDeleteUser = async (id) => {
    try {
      await axios.delete(`/users/${id}`, authHeaders);
      setUsers((prev) => prev.filter((u) => u._id !== id));
      setConfirmDeleteUserId(null);
      showToast("success", "Member deleted.");
    } catch (err) {
      const msg =
        typeof err.response?.data === "string"
          ? err.response.data
          : "Could not delete member.";
      showToast("error", msg);
    }
  };

  const seriesCount = movies.filter((m) => m.isSeries).length;
  const moviesCount = movies.length - seriesCount;

  return (
    <div className="adminPage">
      <header className="adminHeader">
        <div className="headerLeft">
          <Link to="/" className="brandLink">
            <img src={lightLogo} alt="Light" />
          </Link>
          <span className="adminBadge">
            <LockOutlined className="lockIcon" />
            Admin Studio
          </span>
        </div>
        <div className="headerRight">
          <Link to="/" className="ghostBtn">
            <ArrowBackRounded className="btnIcon" />
            <span>Back to App</span>
          </Link>
          <button
            type="button"
            className="ghostBtn"
            onClick={() => dispatch(logout())}
          >
            <ExitToAppRounded className="btnIcon" />
            <span>Sign out</span>
          </button>
        </div>
      </header>

      {toast && (
        <div className={`toast ${toast.type}`} role="status">
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss message"
          >
            <CloseRounded className="closeIcon" />
          </button>
        </div>
      )}

      <main className="adminContent">
        <section className="statsGrid">
          <div className="statCard">
            <div className="statIcon amber">
              <MovieOutlined />
            </div>
            <div>
              <span className="statLabel">Catalog Titles</span>
              <strong className="statValue">{movies.length}</strong>
              <span className="statSub">
                {moviesCount} movies • {seriesCount} series
              </span>
            </div>
          </div>

          <div className="statCard">
            <div className="statIcon cyan">
              <ViewListOutlined />
            </div>
            <div>
              <span className="statLabel">Home Rows</span>
              <strong className="statValue">{lists.length}</strong>
              <span className="statSub">Curated collections</span>
            </div>
          </div>

          <div className="statCard">
            <div className="statIcon neutral">
              <PeopleOutlineRounded />
            </div>
            <div>
              <span className="statLabel">Members</span>
              <strong className="statValue">{users.length}</strong>
              <span className="statSub">Registered accounts</span>
            </div>
          </div>

          <div className="statCard owner">
            <div className="statIcon amber">
              <LockOutlined />
            </div>
            <div>
              <span className="statLabel">Single Admin Lock</span>
              <strong className="ownerEmail">{user?.email}</strong>
              <span className="statSub">Only 1 admin allowed</span>
            </div>
          </div>
        </section>

        <nav className="tabsBar" aria-label="Admin sections">
          <button
            type="button"
            className={activeTab === "movies" ? "tab active" : "tab"}
            onClick={() => setActiveTab("movies")}
          >
            <MovieOutlined className="tabIcon" />
            <span>Movies &amp; Series</span>
          </button>
          <button
            type="button"
            className={activeTab === "lists" ? "tab active" : "tab"}
            onClick={() => setActiveTab("lists")}
          >
            <ViewListOutlined className="tabIcon" />
            <span>Rows &amp; Lists</span>
          </button>
          <button
            type="button"
            className={activeTab === "users" ? "tab active" : "tab"}
            onClick={() => setActiveTab("users")}
          >
            <PeopleOutlineRounded className="tabIcon" />
            <span>Users</span>
          </button>
        </nav>

        {loading ? (
          <div className="panel loadingBox">Loading admin catalog...</div>
        ) : (
          <>
            {activeTab === "movies" && (
              <section className="panel">
                <div className="panelToolbar">
                  <div className="searchField">
                    <SearchRounded className="searchIcon" />
                    <input
                      type="text"
                      placeholder="Filter by title, genre, or year..."
                      value={movieSearch}
                      onChange={(e) => setMovieSearch(e.target.value)}
                    />
                  </div>
                  <div className="toolbarRight">
                    <div className="filterChips">
                      {["all", "movie", "series"].map((ft) => (
                        <button
                          key={ft}
                          type="button"
                          className={
                            movieTypeFilter === ft ? "chip active" : "chip"
                          }
                          onClick={() => setMovieTypeFilter(ft)}
                        >
                          {ft === "all"
                            ? "All"
                            : ft === "movie"
                            ? "Movies"
                            : "Series"}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="primaryBtn"
                      onClick={openCreateMovie}
                    >
                      <AddRounded className="btnIcon" />
                      <span>Add Title</span>
                    </button>
                  </div>
                </div>

                {filteredMovies.length === 0 ? (
                  <div className="emptyBox">
                    No matching titles yet. Click <b>Add Title</b> to create one.
                  </div>
                ) : (
                  <div className="tableWrap">
                    <table className="adminTable">
                      <thead>
                        <tr>
                          <th>Title</th>
                          <th>Type</th>
                          <th>Genre</th>
                          <th>Year</th>
                          <th>Rating</th>
                          <th className="rightCol">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredMovies.map((m) => (
                          <tr key={m._id}>
                            <td>
                              <div className="titleCell">
                                {m.imgSm || m.img ? (
                                  <img
                                    src={m.imgSm || m.img}
                                    alt={m.title || ""}
                                  />
                                ) : (
                                  <div className="thumbFallback" />
                                )}
                                <div className="titleMeta">
                                  <strong>{m.title}</strong>
                                  <span>
                                    {m.video ? "Video ready" : "No video URL"}
                                    {m.languages?.length > 0
                                      ? ` • ${m.languages.length} ${
                                          m.languages.length === 1
                                            ? "lang"
                                            : "langs"
                                        }`
                                      : ""}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td>
                              <span
                                className={
                                  m.isSeries ? "badge cyan" : "badge amber"
                                }
                              >
                                {m.isSeries ? "Series" : "Movie"}
                              </span>
                            </td>
                            <td className="cap">{m.genre || "—"}</td>
                            <td>{m.year || "—"}</td>
                            <td>{m.limit ? `+${m.limit}` : "—"}</td>
                            <td className="rightCol">
                              <div className="rowActions">
                                <button
                                  type="button"
                                  className="iconBtn"
                                  aria-label={`Edit ${m.title}`}
                                  onClick={() => openEditMovie(m)}
                                >
                                  <EditOutlined className="actIcon" />
                                </button>
                                {confirmDeleteMovieId === m._id ? (
                                  <button
                                    type="button"
                                    className="confirmDeleteBtn"
                                    onClick={() => handleDeleteMovie(m._id)}
                                  >
                                    Confirm
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    className="iconBtn danger"
                                    aria-label={`Delete ${m.title}`}
                                    onClick={() =>
                                      setConfirmDeleteMovieId(m._id)
                                    }
                                  >
                                    <DeleteOutlineRounded className="actIcon" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

            {activeTab === "lists" && (
              <section className="panel">
                <div className="panelToolbar">
                  <div className="sectionInfo">
                    <h2>Homepage &amp; Category Rows</h2>
                    <p>Create rows and assign movies or series to them.</p>
                  </div>
                  <button
                    type="button"
                    className="primaryBtn"
                    onClick={openCreateList}
                  >
                    <AddRounded className="btnIcon" />
                    <span>Create List</span>
                  </button>
                </div>

                {showListForm && (
                  <form className="inlineForm" onSubmit={handleSaveList}>
                    <input
                      type="text"
                      placeholder="Row title (e.g. Trending Sci-Fi)"
                      value={listForm.title}
                      onChange={(e) =>
                        setListForm((p) => ({ ...p, title: e.target.value }))
                      }
                      required
                    />
                    <select
                      value={listForm.type}
                      onChange={(e) =>
                        setListForm((p) => ({ ...p, type: e.target.value }))
                      }
                    >
                      <option value="movies">movies</option>
                      <option value="Series">Series</option>
                    </select>
                    <select
                      value={listForm.genre}
                      onChange={(e) =>
                        setListForm((p) => ({ ...p, genre: e.target.value }))
                      }
                    >
                      <option value="">Any genre</option>
                      {GENRES.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                    <div className="formBtns">
                      <button
                        type="submit"
                        className="primaryBtn"
                        disabled={savingList}
                      >
                        {savingList
                          ? "Saving..."
                          : editingListId
                          ? "Save"
                          : "Create"}
                      </button>
                      <button
                        type="button"
                        className="ghostBtn"
                        onClick={() => {
                          setShowListForm(false);
                          setEditingListId(null);
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                <div className="listsGrid">
                  {lists.map((list) => {
                    const items = list.Content || list.content || [];
                    return (
                      <div key={list._id} className="listCard">
                        <div className="listCardHead">
                          <div>
                            <h3>{list.title}</h3>
                            <div className="listBadges">
                              <span className="badge amber">
                                {list.type || "all"}
                              </span>
                              {list.genre && (
                                <span className="badge cyan">{list.genre}</span>
                              )}
                              <span className="metaSmall">
                                {items.length} titles
                              </span>
                            </div>
                          </div>
                          <div className="rowActions">
                            <button
                              type="button"
                              className="iconBtn"
                              aria-label={`Edit ${list.title}`}
                              onClick={() => openEditList(list)}
                            >
                              <EditOutlined className="actIcon" />
                            </button>
                            {confirmDeleteListId === list._id ? (
                              <button
                                type="button"
                                className="confirmDeleteBtn"
                                onClick={() => handleDeleteList(list._id)}
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="iconBtn danger"
                                aria-label={`Delete ${list.title}`}
                                onClick={() =>
                                  setConfirmDeleteListId(list._id)
                                }
                              >
                                <DeleteOutlineRounded className="actIcon" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="chipsList">
                          {items.length === 0 ? (
                            <span className="metaSmall">
                              No titles assigned yet.
                            </span>
                          ) : (
                            items.map((id) => (
                              <span key={id} className="titleChip">
                                <span>
                                  {movieMap[id]?.title || id.slice(-6)}
                                </span>
                                <button
                                  type="button"
                                  aria-label="Remove title from list"
                                  onClick={() =>
                                    handleRemoveMovieFromList(list, id)
                                  }
                                >
                                  <CloseRounded className="tinyIcon" />
                                </button>
                              </span>
                            ))
                          )}
                        </div>

                        <div className="attachRow">
                          <select
                            value={pickMovieByList[list._id] || ""}
                            onChange={(e) =>
                              setPickMovieByList((prev) => ({
                                ...prev,
                                [list._id]: e.target.value,
                              }))
                            }
                          >
                            <option value="">Select title to add...</option>
                            {movies
                              .filter((m) => !items.includes(m._id))
                              .map((m) => (
                                <option key={m._id} value={m._id}>
                                  {m.title} ({m.isSeries ? "Series" : "Movie"})
                                </option>
                              ))}
                          </select>
                          <button
                            type="button"
                            className="ghostBtn small"
                            onClick={() => handleAddMovieToList(list)}
                            disabled={!pickMovieByList[list._id]}
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {activeTab === "users" && (
              <section className="panel">
                <div className="securityNotice">
                  <LockOutlined className="noticeIcon" />
                  <div>
                    <strong>Single-Admin Protection Active</strong>
                    <p>
                      Only one admin account is permitted on Light. This is
                      enforced by server middleware, <code>ADMIN_EMAIL</code> in{" "}
                      <code>api/.env</code>, and a partial unique index in
                      MongoDB.
                    </p>
                  </div>
                </div>

                <div className="tableWrap">
                  <table className="adminTable">
                    <thead>
                      <tr>
                        <th>Username</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Joined</th>
                        <th className="rightCol">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u._id}>
                          <td>
                            <strong>{u.username}</strong>
                          </td>
                          <td>{u.email}</td>
                          <td>
                            {u.isAdmin ? (
                              <span className="badge amber">Single Admin</span>
                            ) : (
                              <span className="badge">Member</span>
                            )}
                          </td>
                          <td>
                            {u.createdAt
                              ? new Date(u.createdAt).toLocaleDateString()
                              : "—"}
                          </td>
                          <td className="rightCol">
                            {u.isAdmin ? (
                              <span className="metaSmall">Protected</span>
                            ) : confirmDeleteUserId === u._id ? (
                              <button
                                type="button"
                                className="confirmDeleteBtn"
                                onClick={() => handleDeleteUser(u._id)}
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="iconBtn danger"
                                aria-label={`Delete ${u.username}`}
                                onClick={() => setConfirmDeleteUserId(u._id)}
                              >
                                <DeleteOutlineRounded className="actIcon" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {movieModalOpen && (
        <div
          className="adminModalBackdrop"
          onClick={() => setMovieModalOpen(false)}
        >
          <div className="adminModal" onClick={(e) => e.stopPropagation()}>
            <div className="modalHead">
              <h2>{editingMovieId ? "Edit Title" : "Add New Title"}</h2>
              <button
                type="button"
                className="iconBtn"
                aria-label="Close modal"
                onClick={() => setMovieModalOpen(false)}
              >
                <CloseRounded />
              </button>
            </div>

            <form className="movieForm" onSubmit={handleSaveMovie}>
              <div className="formGrid">
                <label className="span2">
                  <span>Title *</span>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Interstellar"
                    value={movieForm.title}
                    onChange={(e) =>
                      setMovieForm((p) => ({ ...p, title: e.target.value }))
                    }
                  />
                </label>

                <label className="span2">
                  <span>Description</span>
                  <textarea
                    rows={3}
                    placeholder="Short synopsis shown on the hero banner and info modal..."
                    value={movieForm.desc}
                    onChange={(e) =>
                      setMovieForm((p) => ({ ...p, desc: e.target.value }))
                    }
                  />
                </label>

                <label>
                  <span>Type</span>
                  <select
                    value={movieForm.isSeries ? "series" : "movie"}
                    onChange={(e) =>
                      setMovieForm((p) => ({
                        ...p,
                        isSeries: e.target.value === "series",
                      }))
                    }
                  >
                    <option value="movie">Movie</option>
                    <option value="series">Series</option>
                  </select>
                </label>

                <label>
                  <span>Genre</span>
                  <select
                    value={movieForm.genre}
                    onChange={(e) =>
                      setMovieForm((p) => ({ ...p, genre: e.target.value }))
                    }
                  >
                    <option value="">Select genre</option>
                    {GENRES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <span>Year</span>
                  <input
                    type="text"
                    placeholder="2026"
                    value={movieForm.year}
                    onChange={(e) =>
                      setMovieForm((p) => ({ ...p, year: e.target.value }))
                    }
                  />
                </label>

                <label>
                  <span>Age Limit</span>
                  <input
                    type="number"
                    min="0"
                    max="21"
                    placeholder="13"
                    value={movieForm.limit}
                    onChange={(e) =>
                      setMovieForm((p) => ({ ...p, limit: e.target.value }))
                    }
                  />
                </label>

                <label className="span2">
                  <span>Banner Image URL (img)</span>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={movieForm.img}
                    onChange={(e) =>
                      setMovieForm((p) => ({ ...p, img: e.target.value }))
                    }
                  />
                </label>

                {movieForm.img && (
                  <div className="previewBox span2">
                    <img src={movieForm.img} alt="Banner preview" />
                  </div>
                )}

                <label>
                  <span>Card Thumbnail URL (imgSm, optional)</span>
                  <input
                    type="url"
                    placeholder="Defaults to Banner Image"
                    value={movieForm.imgSm}
                    onChange={(e) =>
                      setMovieForm((p) => ({ ...p, imgSm: e.target.value }))
                    }
                  />
                </label>

                <label>
                  <span>Title Logo URL (imgTitle, optional)</span>
                  <input
                    type="url"
                    placeholder="Defaults to text title"
                    value={movieForm.imgTitle}
                    onChange={(e) =>
                      setMovieForm((p) => ({ ...p, imgTitle: e.target.value }))
                    }
                  />
                </label>

                <label>
                  <span>Video URL (MP4 or YouTube link)</span>
                  <input
                    type="url"
                    placeholder="https://.../movie.mp4 or YouTube URL"
                    value={movieForm.video}
                    onChange={(e) =>
                      setMovieForm((p) => ({ ...p, video: e.target.value }))
                    }
                  />
                </label>

                <label>
                  <span>Trailer URL (optional hover clip)</span>
                  <input
                    type="url"
                    placeholder="https://.../trailer.mp4"
                    value={movieForm.trailer}
                    onChange={(e) =>
                      setMovieForm((p) => ({ ...p, trailer: e.target.value }))
                    }
                  />
                </label>

                <div className="languagesEditor span2">
                  <div className="langHead">
                    <span>Audio / Stream Languages (optional)</span>
                    <button
                      type="button"
                      className="ghostBtn small"
                      onClick={addCustomLanguage}
                    >
                      <AddRounded className="btnIcon" />
                      <span>Custom</span>
                    </button>
                  </div>
                  <div className="presetRow">
                    {LANGUAGE_PRESETS.map((preset) => {
                      const added = movieForm.languages.some(
                        (l) =>
                          l.name.toLowerCase() === preset.name.toLowerCase()
                      );
                      return (
                        <button
                          key={preset.code}
                          type="button"
                          className={
                            added ? "presetChip added" : "presetChip"
                          }
                          onClick={() => addLanguagePreset(preset)}
                        >
                          {added ? `✓ ${preset.name}` : `+ ${preset.name}`}
                        </button>
                      );
                    })}
                  </div>
                  {movieForm.languages.length > 0 && (
                    <div className="langRows">
                      {movieForm.languages.map((lang, idx) => (
                        <div key={idx} className="langRow">
                          <input
                            type="text"
                            placeholder="Language (e.g. Hindi)"
                            value={lang.name}
                            onChange={(e) =>
                              updateLanguageField(idx, "name", e.target.value)
                            }
                          />
                          <input
                            type="text"
                            className="codeInput"
                            placeholder="hi"
                            value={lang.code}
                            onChange={(e) =>
                              updateLanguageField(idx, "code", e.target.value)
                            }
                          />
                          <input
                            type="url"
                            className="urlInput"
                            placeholder="Stream URL (defaults to Video URL)"
                            value={lang.video}
                            onChange={(e) =>
                              updateLanguageField(idx, "video", e.target.value)
                            }
                          />
                          <button
                            type="button"
                            className="iconBtn danger"
                            aria-label="Remove language"
                            onClick={() => removeLanguage(idx)}
                          >
                            <CloseRounded className="actIcon" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {!editingMovieId && lists.length > 0 && (
                  <label className="span2">
                    <span>Also add to Home / Category row (optional)</span>
                    <select
                      value={attachListId}
                      onChange={(e) => setAttachListId(e.target.value)}
                    >
                      <option value="">Don't attach yet</option>
                      {lists.map((l) => (
                        <option key={l._id} value={l._id}>
                          {l.title} ({l.type || "all"})
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>

              <div className="modalFooter">
                <button
                  type="button"
                  className="ghostBtn"
                  onClick={() => setMovieModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="primaryBtn"
                  disabled={savingMovie}
                >
                  {savingMovie
                    ? "Saving..."
                    : editingMovieId
                    ? "Save Changes"
                    : "Publish Title"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
