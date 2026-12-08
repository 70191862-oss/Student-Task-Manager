
const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");

let tasks = [];

// Load tasks from database
async function loadTasks() {
    try {
        const response = await fetch("/api/tasks");
        if (!response.ok) throw new Error("Could not load tasks");

        tasks = await response.json();
        displayTasks();
    } catch (error) {
        console.error("Error loading tasks:", error);
        alert("Tasks load nahi ho sake. Server check karo.");
    }
}

// Add new task
taskForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const title = document.getElementById("taskTitle").value;
    const description = document.getElementById("taskDescription").value;
    const deadline = document.getElementById("taskDeadline").value;

    try {
        const response = await fetch("/api/tasks", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title,
                description,
                deadline
            })
        });

        if (!response.ok) throw new Error("Task could not be added");

        taskForm.reset();
        await loadTasks();

    } catch (error) {
        console.error(error);
        alert("Task add nahi hua!");
    }
});

// Display tasks
function displayTasks() {
    taskList.innerHTML = "";

    tasks.forEach(function(task) {
        const taskCard = document.createElement("div");
        taskCard.className = "task-card";

        const title = document.createElement("h3");
        title.textContent = task.title;

        const description = document.createElement("p");
        description.textContent = task.description || "";

        const deadline = document.createElement("p");
        deadline.textContent = "Deadline: " + (task.deadline || "Not set");

        const status = document.createElement("p");
        status.textContent = task.completed ? "Completed" : "Pending";

        const completeButton = document.createElement("button");
        completeButton.textContent = task.completed ? "Undo" : "Complete";

        completeButton.addEventListener("click", function() {
            updateTask(task.id, !task.completed);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteTask(task.id);
        });

        taskCard.appendChild(title);
        taskCard.appendChild(description);
        taskCard.appendChild(deadline);
        taskCard.appendChild(status);
        taskCard.appendChild(completeButton);
        taskCard.appendChild(deleteButton);

        taskList.appendChild(taskCard);
    });

    // Update dashboard statistics
    document.getElementById("totalTasks").textContent = tasks.length;

    document.getElementById("completedTasks").textContent =
        tasks.filter(task => task.completed).length;

    document.getElementById("pendingTasks").textContent =
        tasks.filter(task => !task.completed).length;
}

// Complete or undo task
async function updateTask(id, completed) {
    try {
        const response = await fetch(`/api/tasks/${id}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ completed })
        });

        if (!response.ok) throw new Error("Update failed");

        await loadTasks();

    } catch (error) {
        console.error(error);
        alert("Task update nahi hua!");
    }
}

// Delete task
async function deleteTask(id) {
    try {
        const response = await fetch(`/api/tasks/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) throw new Error("Delete failed");

        await loadTasks();

    } catch (error) {
        console.error(error);
        alert("Task delete nahi hua!");
    }
}

// Load tasks when website opens
loadTasks();
