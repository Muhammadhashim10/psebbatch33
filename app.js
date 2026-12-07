// Application Version 1.1git add app.js

const express = require("express");
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

let tasks = [];
let nextId = 1;

// =============================
// BACKEND API
// =============================

// Get all tasks
app.get("/tasks", (req, res) => {
    res.json(tasks);
});

// Add a task
app.post("/tasks", (req, res) => {
    const text = req.body.text;

    if (typeof text !== "string" || !text.trim()) {
        return res.status(400).json({
            message: "Task is required"
        });
    }

    const task = {
        id: nextId++,
        text: text.trim(),
        completed: false
    };

    tasks.push(task);
    res.status(201).json(task);
});

// Complete a task
app.put("/tasks/:id", (req, res) => {
    const task = tasks.find(
        t => t.id === Number(req.params.id)
    );

    if (!task) {
        return res.status(404).json({
            message: "Task not found"
        });
    }

    task.completed = !task.completed;
    res.json(task);
});

// Delete a task
app.delete("/tasks/:id", (req, res) => {
    tasks = tasks.filter(
        t => t.id !== Number(req.params.id)
    );

    res.json({ message: "Task deleted" });
});

// =============================
// FRONTEND: HTML, CSS, JAVASCRIPT
// =============================

app.get("/", (req, res) => {
    res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>To-Do App</title>

    <style>
        * {
            box-sizing: border-box;
        }

        body {
            font-family: Arial, sans-serif;
            background: #f0f4f8;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            margin: 0;
            padding: 20px;
        }

        .container {
            background: white;
            padding: 30px;
            width: 450px;
            max-width: 100%;
            border-radius: 12px;
            box-shadow: 0 5px 20px #00000020;
        }

        h1 {
            text-align: center;
            color: #222;
        }

        p {
            text-align: center;
            color: gray;
        }

        form {
            display: flex;
            gap: 10px;
            margin: 25px 0;
        }

        input {
            flex: 1;
            min-width: 0;
            padding: 12px;
            border: 1px solid #ccc;
            border-radius: 6px;
        }

        button {
            padding: 10px 15px;
            background: #2563eb;
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
        }

        button:hover {
            opacity: 0.8;
        }

        ul {
            list-style: none;
            padding: 0;
        }

        li {
            display: flex;
            align-items: center;
            gap: 10px;
            background: #f3f4f6;
            padding: 12px;
            margin-top: 10px;
            border-radius: 6px;
        }

        li span {
            flex: 1;
            cursor: pointer;
            overflow-wrap: anywhere;
        }

        .completed {
            text-decoration: line-through;
            color: gray;
        }

        .delete {
            background: #dc2626;
        }

        #error {
            color: #dc2626;
        }
    </style>
</head>

<body>

    <div class="container">
        <h1>My To-Do List</h1>
        <p>Node.js + Express.js</p>

        <form id="taskForm">
            <input
                id="taskInput"
                type="text"
                placeholder="Enter a new task..."
                required
            >
            <button type="submit">Add</button>
        </form>

        <ul id="taskList"></ul>
        <p id="stats"></p>
        <p id="error"></p>
    </div>

    <script>
        async function request(url, options = {}) {
            const response = await fetch(url, options);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Request failed");
            }

            return data;
        }

        function showError(error) {
            document.getElementById("error").textContent =
                error.message;
        }

        // Display tasks
        async function loadTasks() {
            const tasks = await request("/tasks");

            const list = document.getElementById("taskList");
            list.innerHTML = "";

            tasks.forEach(task => {
                const li = document.createElement("li");

                const span = document.createElement("span");
                span.textContent = task.text;

                if (task.completed) {
                    span.className = "completed";
                }

                span.onclick = () => toggleTask(task.id);

                const button = document.createElement("button");
                button.textContent = "Delete";
                button.className = "delete";
                button.onclick = () => deleteTask(task.id);

                li.appendChild(span);
                li.appendChild(button);
                list.appendChild(li);
            });

            const completed = tasks.filter(t => t.completed).length;

            document.getElementById("stats").textContent =
                tasks.length + " Tasks | " +
                completed + " Completed";

            document.getElementById("error").textContent = "";
        }

        // Add task
        document.getElementById("taskForm")
            .addEventListener("submit", async function(event) {

                event.preventDefault();

                const input = document.getElementById("taskInput");

                if (!input.value.trim()) return;

                try {
                    await request("/tasks", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            text: input.value
                        })
                    });

                    input.value = "";
                    await loadTasks();
                } catch (error) {
                    showError(error);
                }
            });

        // Complete task
        async function toggleTask(id) {
            try {
                await request("/tasks/" + id, {
                    method: "PUT"
                });

                await loadTasks();
            } catch (error) {
                showError(error);
            }
        }

        // Delete task
        async function deleteTask(id) {
            try {
                await request("/tasks/" + id, {
                    method: "DELETE"
                });

                await loadTasks();
            } catch (error) {
                showError(error);
            }
        }

        loadTasks().catch(showError);
    </script>

</body>
</html>
    `);
});

// =============================
// START SERVER
// =============================

app.listen(PORT, "0.0.0.0", () => {
    console.log("Server running at http://localhost:" + PORT);
});
