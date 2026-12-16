const express = require("express");
const Task = require("../models/Task");
const auth = require("../middleware/auth");

const router = express.Router();

router.use(auth);

// Get all tasks
router.get("/", async (req, res) => {
    try {
        const tasks = await Task.find({ user: req.userId })
            .sort({ createdAt: -1 });

        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: "Could not fetch tasks" });
    }
});

// Create task
router.post("/", async (req, res) => {
    try {
        const { title, description, priority } = req.body;

        if (!title?.trim()) {
            return res.status(400).json({ message: "Title is required" });
        }

        const task = await Task.create({
            title,
            description,
            priority,
            user: req.userId
        });

        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ message: "Could not create task" });
    }
});

// Update task
router.put("/:id", async (req, res) => {
    try {
        const allowed = ["title", "description", "status", "priority"];
        const updates = {};

        for (const key of allowed) {
            if (req.body[key] !== undefined) updates[key] = req.body[key];
        }

        const task = await Task.findOneAndUpdate(
            { _id: req.params.id, user: req.userId },
            updates,
            { new: true, runValidators: true }
        );

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        res.json(task);
    } catch (error) {
        res.status(400).json({ message: "Invalid task update" });
    }
});

// Delete task
router.delete("/:id", async (req, res) => {
    try {
        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            user: req.userId
        });

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        res.json({ message: "Task deleted successfully" });
    } catch (error) {
        res.status(400).json({ message: "Invalid task ID" });
    }
});

module.exports = router;