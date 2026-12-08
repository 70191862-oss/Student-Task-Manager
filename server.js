
const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Database connection
const db = new sqlite3.Database("./tasks.db", (err) => {
    if (err) {
        console.log("Database connection error:", err.message);
    } else {
        console.log("SQLite Database Connected!");
    }
});

// Create tasks table
db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        deadline TEXT,
        completed INTEGER DEFAULT 0
    )
`, (err) => {
    if (err) {
        console.log("Table creation error:", err.message);
        return;
    }

    console.log("Tasks Table Ready!");

    app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });
});

// Get all tasks
app.get("/api/tasks", (req, res) => {
    db.all("SELECT * FROM tasks ORDER BY id DESC", [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.json(rows);
    });
});

// Add new task
app.post("/api/tasks", (req, res) => {
    const { title, description, deadline } = req.body;

    if (!title || !title.trim()) {
        return res.status(400).json({ error: "Title is required" });
    }

    db.run(
        "INSERT INTO tasks (title, description, deadline) VALUES (?, ?, ?)",
        [title.trim(), description || "", deadline || ""],
        function (err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json({
                id: this.lastID,
                title: title.trim(),
                description: description || "",
                deadline: deadline || "",
                completed: 0
            });
        }
    );
});

// Mark task complete or incomplete
app.patch("/api/tasks/:id", (req, res) => {
    const { completed } = req.body;

    db.run(
        "UPDATE tasks SET completed = ? WHERE id = ?",
        [completed ? 1 : 0, req.params.id],
        function (err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json({ success: true });
        }
    );
});

// Delete task
app.delete("/api/tasks/:id", (req, res) => {
    db.run(
        "DELETE FROM tasks WHERE id = ?",
        [req.params.id],
        function (err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json({ success: true });
        }
    );
});
