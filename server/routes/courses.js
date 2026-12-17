import { Router } from "express";
import mongoose from "mongoose";
import Course from "../models/Course.js";
import Task from "../models/Task.js";
import HttpError from "../middleware/HttpError.js";

const router = Router();

function ensureValidObjectId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new HttpError(400, "Invalid id");
  }
}

router.get("/", async (_req, res) => {
  const courses = await Course.find().sort({ createdAt: -1 });
  res.json(courses);
});

router.get("/:id", async (req, res) => {
  ensureValidObjectId(req.params.id);
  const course = await Course.findById(req.params.id);
  if (!course) {
    throw new HttpError(404, "Course not found");
  }
  res.json(course);
});

router.post("/", async (req, res) => {
  const body = req.body && typeof req.body === "object" ? req.body : {};
  const payload = {
    name: body.name,
    code: body.code
  };

  const created = await Course.create(payload);
  res.status(201).json(created);
});

router.patch("/:id", async (req, res) => {
  ensureValidObjectId(req.params.id);
  const body = req.body && typeof req.body === "object" ? req.body : {};
  const updates = {};

  if (Object.prototype.hasOwnProperty.call(body, "name")) {
    updates.name = body.name;
  }
  if (Object.prototype.hasOwnProperty.call(body, "code")) {
    updates.code = body.code;
  }

  const updated = await Course.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
    context: "query"
  });

  if (!updated) {
    throw new HttpError(404, "Course not found");
  }

  res.json(updated);
});

router.delete("/:id", async (req, res) => {
  ensureValidObjectId(req.params.id);
  const course = await Course.findById(req.params.id);
  if (!course) {
    throw new HttpError(404, "Course not found");
  }

  const taskCount = await Task.countDocuments({ course: course._id });
  if (taskCount > 0) {
    throw new HttpError(
      409,
      "Cannot delete course while tasks still reference it"
    );
  }

  await Course.findByIdAndDelete(course._id);
  res.status(204).send();
});

export default router;
