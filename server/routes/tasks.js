import { Router } from "express";
import mongoose from "mongoose";
import Task from "../models/Task.js";
import Course from "../models/Course.js";
import HttpError from "../middleware/HttpError.js";

const router = Router();
const VALID_STATUSES = new Set(["todo", "doing", "done"]);

function ensureValidObjectId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new HttpError(400, "Invalid id");
  }
}

function parsePositiveInt(rawValue, fallback, maxValue = Infinity) {
  if (rawValue === undefined) {
    return fallback;
  }
  const str = String(rawValue).trim();
  if (!/^\d+$/.test(str)) {
    throw new HttpError(400, "Invalid pagination parameter");
  }
  const num = Number(str);
  if (!Number.isSafeInteger(num) || num < 1 || num > maxValue) {
    throw new HttpError(400, "Pagination parameter out of allowed range");
  }
  return num;
}

router.get("/", async (req, res) => {
  const filter = {};

  if (req.query.status !== undefined) {
    const statusVal = String(req.query.status);
    if (!VALID_STATUSES.has(statusVal)) {
      throw new HttpError(400, "Invalid status filter");
    }
    filter.status = statusVal;
  }

  if (req.query.course !== undefined) {
    const courseId = String(req.query.course);
    if (!mongoose.isValidObjectId(courseId)) {
      throw new HttpError(400, "Invalid id");
    }
    filter.course = courseId;
  }

  const page = parsePositiveInt(req.query.page, 1);
  const limit = parsePositiveInt(req.query.limit, 10, 50);
  const skip = (page - 1) * limit;

  const [total, items] = await Promise.all([
    Task.countDocuments(filter),
    Task.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .populate("course", "name code")
  ]);

  res.json({
    items,
    page,
    limit,
    total
  });
});

router.get("/:id", async (req, res) => {
  ensureValidObjectId(req.params.id);
  const task = await Task.findById(req.params.id).populate("course", "name code");
  if (!task) {
    throw new HttpError(404, "Task not found");
  }
  res.json(task);
});

router.post("/", async (req, res) => {
  const body = req.body && typeof req.body === "object" ? req.body : {};

  if (!body.course || !mongoose.isValidObjectId(String(body.course))) {
    throw new HttpError(400, "Invalid course id");
  }

  const existingCourse = await Course.findById(body.course);
  if (!existingCourse) {
    throw new HttpError(404, "Referenced course does not exist");
  }

  const payload = {
    title: body.title,
    course: existingCourse._id,
    status: body.status,
    dueDate: body.dueDate
  };

  const created = await Task.create(payload);
  const populated = await Task.findById(created._id).populate(
    "course",
    "name code"
  );
  res.status(201).json(populated);
});

router.patch("/:id", async (req, res) => {
  ensureValidObjectId(req.params.id);
  const body = req.body && typeof req.body === "object" ? req.body : {};
  const updates = {};

  if (Object.prototype.hasOwnProperty.call(body, "title")) {
    updates.title = body.title;
  }
  if (Object.prototype.hasOwnProperty.call(body, "status")) {
    updates.status = body.status;
  }
  if (Object.prototype.hasOwnProperty.call(body, "dueDate")) {
    updates.dueDate = body.dueDate;
  }

  const updated = await Task.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
    context: "query"
  }).populate("course", "name code");

  if (!updated) {
    throw new HttpError(404, "Task not found");
  }

  res.json(updated);
});

router.delete("/:id", async (req, res) => {
  ensureValidObjectId(req.params.id);
  const deleted = await Task.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new HttpError(404, "Task not found");
  }
  res.status(204).send();
});

export default router;
