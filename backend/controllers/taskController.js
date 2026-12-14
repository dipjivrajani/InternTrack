const { Task } = require("../models");

// Create Task
async function createTask(req, res) {
    try {
        const {
            title,
            description,
            type,
            priority,
            dueDate,
            progress = 0
        } = req.body || {};

        if (typeof title !== "string" || !title.trim() || !type) {
            return res.status(400).json({
                message: "Title and task type are required"
            });
        }

        if (!Number.isInteger(progress) || progress < 0 || progress > 100) {
            return res.status(400).json({
                message: "Progress must be an integer between 0 and 100"
            });
        }

        let status = "Pending";

        if (progress === 100) {
            status = "Completed";
        } else if (progress > 0) {
            status = "In Progress";
        }

        const task = await Task.create({
            userId: req.user.userId,
            title: title.trim(),
            description,
            type,
            priority,
            dueDate,
            progress,
            status
        });

        return res.status(201).json({
            message: "Task created successfully",
            task
        });

    } catch (error) {
        if (error.name === "SequelizeValidationError") {
            return res.status(400).json({
                message: error.errors[0].message
            });
        }

        console.error("Task creation failed:", error.name);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

// Get All Tasks
async function getAllTasks(req, res) {
    try {
        const tasks = await Task.findAll({
            where: {
                userId: req.user.userId
            },
            order: [["createdAt", "DESC"], ["id", "DESC"]]
        });

        return res.status(200).json({
            message: "Tasks fetched successfully",
            totalTasks: tasks.length,
            tasks
        });

    } catch (error) {
        console.error("Task fetch failed:", error.name);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

// Get Single Task
async function getTaskById(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        const task = await Task.findOne({
            where: {
                id,
                userId: req.user.userId
            }
        });

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        return res.status(200).json({
            message: "Task fetched successfully",
            task
        });

    } catch (error) {
        console.error("Task fetch failed:", error.name);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

// Update Task
async function updateTask(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        const task = await Task.findOne({
            where: {
                id,
                userId: req.user.userId
            }
        });

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const {
            title = task.title,
            description = task.description,
            type = task.type,
            priority = task.priority,
            dueDate = task.dueDate,
            progress = task.progress
        } = req.body || {};

        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                message: "Title is required"
            });
        }

        if (!Number.isInteger(progress) || progress < 0 || progress > 100) {
            return res.status(400).json({
                message: "Progress must be an integer between 0 and 100"
            });
        }

        let status = "Pending";

        if (progress === 100) {
            status = "Completed";
        } else if (progress > 0) {
            status = "In Progress";
        }

        await task.update({
            title: title.trim(),
            description,
            type,
            priority,
            dueDate,
            progress,
            status
        });

        return res.status(200).json({
            message: "Task updated successfully",
            task
        });

    } catch (error) {
        if (error.name === "SequelizeValidationError") {
            return res.status(400).json({
                message: error.errors[0].message
            });
        }

        console.error("Task update failed:", error.name);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

// Delete Task
async function deleteTask(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        const deletedCount = await Task.destroy({
            where: {
                id,
                userId: req.user.userId
            }
        });

        if (deletedCount === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        return res.status(200).json({
            message: "Task deleted successfully"
        });

    } catch (error) {
        console.error("Task deletion failed:", error.name);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

module.exports = {
    createTask,
    getAllTasks,
    getTaskById,
    updateTask,
    deleteTask
};