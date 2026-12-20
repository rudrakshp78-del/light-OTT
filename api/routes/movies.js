const router = require("express").Router();
const verify = require("../verifyToken");
const verifyAdmin = require("../verifyAdmin");
const Movie = require("../models/Movie");

function normalizeLanguages(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => ({
      name: typeof item?.name === "string" ? item.name.trim() : "",
      code: typeof item?.code === "string" ? item.code.trim().toLowerCase() : "",
      video: typeof item?.video === "string" ? item.video.trim() : "",
    }))
    .filter((item) => item.name.length > 0);
}

// CREATE (single admin only)
router.post("/", verifyAdmin, async (req, res) => {
  const { title } = req.body;
  if (!title || !title.trim()) {
    return res.status(400).json("Movie title is required.");
  }

  const newMovie = new Movie({
    title: title.trim(),
    desc: req.body.desc || "",
    img: req.body.img || "",
    imgTitle: req.body.imgTitle || "",
    imgSm: req.body.imgSm || "",
    trailer: req.body.trailer || "",
    video: req.body.video || "",
    year: req.body.year || "",
    limit:
      req.body.limit !== "" && req.body.limit != null
        ? Number(req.body.limit)
        : undefined,
    genre: req.body.genre ? req.body.genre.trim().toLowerCase() : "",
    isSeries: Boolean(req.body.isSeries),
    languages: normalizeLanguages(req.body.languages),
  });

  try {
    const savedMovie = await newMovie.save();
    return res.status(201).json(savedMovie);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json("A title with that name already exists.");
    }
    return res.status(500).json(err);
  }
});

// UPDATE (single admin only)
router.put("/:id", verifyAdmin, async (req, res) => {
  const updates = { ...req.body };
  if (updates.title !== undefined) updates.title = updates.title.trim();
  if (updates.genre !== undefined) updates.genre = updates.genre.trim().toLowerCase();
  if (updates.limit === "") {
    delete updates.limit;
  } else if (updates.limit != null) {
    updates.limit = Number(updates.limit);
  }
  if (updates.isSeries !== undefined) {
    updates.isSeries = Boolean(updates.isSeries);
  }
  if (updates.languages !== undefined) {
    updates.languages = normalizeLanguages(updates.languages);
  }

  try {
    const updatedMovie = await Movie.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { returnDocument: "after" }
    );
    if (!updatedMovie) {
      return res.status(404).json("Movie not found.");
    }
    return res.status(200).json(updatedMovie);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json("A title with that name already exists.");
    }
    return res.status(500).json(err);
  }
});

// DELETE (single admin only)
router.delete("/:id", verifyAdmin, async (req, res) => {
  try {
    const deleted = await Movie.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json("Movie not found.");
    }
    return res.status(200).json("The movie has been deleted.");
  } catch (err) {
    return res.status(500).json(err);
  }
});

// SEARCH (authenticated users — matches title, genre, or available language)
router.get("/search", verify, async (req, res) => {
  const q = req.query.q?.trim();
  if (!q) {
    return res.status(200).json([]);
  }
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(escaped, "i");
  try {
    const movies = await Movie.find({
      $or: [
        { title: pattern },
        { genre: pattern },
        { "languages.name": pattern },
      ],
    }).limit(20);
    return res.status(200).json(movies);
  } catch (err) {
    return res.status(500).json(err);
  }
});

// GET ONE (authenticated users)
router.get("/find/:id", verify, async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).json("Movie not found.");
    }
    return res.status(200).json(movie);
  } catch (err) {
    return res.status(500).json(err);
  }
});

// GET RANDOM (authenticated users)
router.get("/random", verify, async (req, res) => {
  const type = req.query.type?.toLowerCase();
  let movie;
  try {
    if (type === "series") {
      movie = await Movie.aggregate([
        { $match: { isSeries: true } },
        { $sample: { size: 1 } },
      ]);
    } else if (type === "movie" || type === "movies") {
      movie = await Movie.aggregate([
        { $match: { isSeries: false } },
        { $sample: { size: 1 } },
      ]);
    } else {
      movie = await Movie.aggregate([{ $sample: { size: 1 } }]);
    }

    if (!movie || movie.length === 0) {
      movie = await Movie.aggregate([{ $sample: { size: 1 } }]);
    }
    return res.status(200).json(movie);
  } catch (err) {
    return res.status(500).json(err);
  }
});

// GET ALL (single admin only)
router.get("/", verifyAdmin, async (req, res) => {
  try {
    const movies = await Movie.find().sort({ createdAt: -1 });
    return res.status(200).json(movies);
  } catch (err) {
    return res.status(500).json(err);
  }
});

module.exports = router;
