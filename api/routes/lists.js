const router = require("express").Router();
const verify = require("../verifyToken");
const verifyAdmin = require("../verifyAdmin");
const List = require("../models/List");

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// CREATE (single admin only)
router.post("/", verifyAdmin, async (req, res) => {
  const title = req.body.title?.trim();
  if (!title) {
    return res.status(400).json("List title is required.");
  }

  const content = Array.isArray(req.body.Content)
    ? req.body.Content
    : Array.isArray(req.body.content)
    ? req.body.content
    : [];

  const newList = new List({
    title,
    type: req.body.type || "movies",
    genre: req.body.genre ? req.body.genre.trim().toLowerCase() : "",
    Content: content,
  });

  try {
    const savedList = await newList.save();
    return res.status(201).json(savedList);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json("A list with that title already exists.");
    }
    return res.status(500).json(err);
  }
});

// GET ALL LISTS (single admin only — no sample cap)
router.get("/all", verifyAdmin, async (req, res) => {
  try {
    const lists = await List.find().sort({ createdAt: -1 });
    return res.status(200).json(lists);
  } catch (err) {
    return res.status(500).json(err);
  }
});

// UPDATE LIST (single admin only)
router.put("/:id", verifyAdmin, async (req, res) => {
  const updates = {};
  if (req.body.title !== undefined) updates.title = req.body.title.trim();
  if (req.body.type !== undefined) updates.type = req.body.type;
  if (req.body.genre !== undefined) updates.genre = req.body.genre.trim().toLowerCase();
  if (Array.isArray(req.body.Content)) {
    updates.Content = Array.from(new Set(req.body.Content));
  } else if (Array.isArray(req.body.content)) {
    updates.Content = Array.from(new Set(req.body.content));
  }

  try {
    const updatedList = await List.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true }
    );
    if (!updatedList) {
      return res.status(404).json("List not found.");
    }
    return res.status(200).json(updatedList);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json("A list with that title already exists.");
    }
    return res.status(500).json(err);
  }
});

// DELETE (single admin only)
router.delete("/:id", verifyAdmin, async (req, res) => {
  try {
    const deleted = await List.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json("List not found.");
    }
    return res.status(200).json("The list has been deleted.");
  } catch (err) {
    return res.status(500).json(err);
  }
});

// GET SAMPLED LISTS (authenticated users)
router.get("/", verify, async (req, res) => {
  const typeQuery = req.query.type?.trim().toLowerCase();
  const genreQuery = req.query.genre?.trim();
  const match = {};

  if (typeQuery === "movie" || typeQuery === "movies") {
    match.type = /^movies?$/i;
  } else if (typeQuery === "series") {
    match.type = /^series$/i;
  } else if (typeQuery && typeQuery !== "undefined") {
    match.type = new RegExp(`^${escapeRegex(typeQuery)}$`, "i");
  }

  if (genreQuery && genreQuery.toLowerCase() !== "genre") {
    match.genre = new RegExp(`^${escapeRegex(genreQuery)}$`, "i");
  }

  try {
    const pipeline = [];
    if (Object.keys(match).length > 0) {
      pipeline.push({ $match: match });
    }
    pipeline.push({ $sample: { size: 10 } });

    const list = await List.aggregate(pipeline);
    return res.status(200).json(list);
  } catch (err) {
    return res.status(500).json(err);
  }
});

module.exports = router;
