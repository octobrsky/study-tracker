import mongoose from "mongoose";
import config from "./config.js";
import Course from "./models/Course.js";
import Task from "./models/Task.js";

const INITIAL_COURSES = [
  { name: "Web Programming", code: "WEB301" },
  { name: "Computer Networks", code: "CN204" },
  { name: "Database Systems", code: "DB202" }
];

async function seed() {
  await mongoose.connect(config.mongodbUri, {
    serverSelectionTimeoutMS: 5000
  });

  const courseMap = new Map();

  for (const item of INITIAL_COURSES) {
    const normalizedCode = item.code.trim().toUpperCase();
    const doc = await Course.findOneAndUpdate(
      { code: normalizedCode },
      {
        $setOnInsert: {
          name: item.name.trim(),
          code: normalizedCode
        }
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
        runValidators: true,
        collation: { locale: "en", strength: 2 }
      }
    );
    courseMap.set(normalizedCode, doc);
  }

  const webCourse = courseMap.get("WEB301");
  const netCourse = courseMap.get("CN204");
  const dbCourse = courseMap.get("DB202");

  const initialTasks = [
    {
      title: "Design Express routers and central error handler",
      course: webCourse._id,
      status: "done",
      dueDate: new Date("2026-12-15T23:59:00.000Z")
    },
    {
      title: "Verify nginx reverse proxy and SPA fallback",
      course: webCourse._id,
      status: "doing",
      dueDate: new Date("2026-12-17T20:00:00.000Z")
    },
    {
      title: "Review TCP congestion control and packet traces",
      course: netCourse._id,
      status: "todo",
      dueDate: new Date("2026-12-19T18:00:00.000Z")
    },
    {
      title: "Practice compound indexes and query execution plans",
      course: dbCourse._id,
      status: "todo",
      dueDate: new Date("2026-12-21T18:00:00.000Z")
    }
  ];

  for (const taskItem of initialTasks) {
    await Task.findOneAndUpdate(
      { title: taskItem.title, course: taskItem.course },
      {
        $setOnInsert: taskItem
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
        runValidators: true
      }
    );
  }

  console.log("Seed completed idempotently.");
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error("Seed failed:", err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
