const express = require("express");
const mongoose = require("mongoose");
const Task = require("../models/Task");
const auth = require("../middleware/auth");

const router = express.Router();

// every route below requires a valid token
router.use(auth);

const pick = (body) => {
  const { title, description, status, priority, dueDate } = body;
  const data = { title, description, status, priority, dueDate };
  Object.keys(data).forEach((k) => data[k] === undefined && delete data[k]);
  return data;
};

// GET /api/tasks?status=done&priority=high&search=milk&overdue=true
router.get("/", async (req, res) => {
  const { status, priority, search, overdue } = req.query;
  const filter = { user: req.user.id };

  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (search) filter.title = { $regex: search, $options: "i" };
  if (overdue === "true") {
    filter.dueDate = { $lt: new Date() };
    filter.status = { $ne: "done" };
  }

  const tasks = await Task.find(filter).sort({ dueDate: 1, createdAt: -1 });
  res.json(tasks);
});

// POST /api/tasks
router.post("/", async (req, res) => {
  if (!req.body.title) {
    return res.status(400).json({ message: "Title is required" });
  }
  const task = await Task.create({ ...pick(req.body), user: req.user.id });
  res.status(201).json(task);
});

// PUT /api/tasks/:id
router.put("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid task id" });
  }
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    pick(req.body),
    { new: true, runValidators: true }
  );
  if (!task) return res.status(404).json({ message: "Task not found" });
  res.json(task);
});

// DELETE /api/tasks/:id
router.delete("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid task id" });
  }
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!task) return res.status(404).json({ message: "Task not found" });
  res.json({ message: "Task deleted" });
});

module.exports = router;