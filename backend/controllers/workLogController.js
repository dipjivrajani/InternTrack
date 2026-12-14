const { Op } = require("sequelize");
const { Task, WorkLog } = require("../models");

function isValidId(id) {
    return Number.isInteger(id) && id > 0 && id <= 2147483647;
}

function calculateDuration(startTime, endTime) {
    const pattern = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (!pattern.test(startTime) || !pattern.test(endTime)) {
        return null;
    }

    const [startHour, startMinute] = startTime.split(":").map(Number);
    const [endHour, endMinute] = endTime.split(":").map(Number);

    const start = startHour * 60 + startMinute;
    const end = endHour * 60 + endMinute;

    return end > start ? end - start : null;
}

function isValidDate(date) {
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    }

    const parsedDate = new Date(date);

    return !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === date;
}

function ownedTask(userId) {
    return {
        model: Task,
        as: "task",
        where: { userId },
        attributes: ["id", "title"],
        required: true
    };
}

async function hasOverlap(userId, date, startTime, endTime, excludeId) {
    const where = {
        date,
        startTime: { [Op.lt]: endTime },
        endTime: { [Op.gt]: startTime }
    };

    if (excludeId !== undefined) {
        where.id = { [Op.ne]: excludeId };
    }

    const existingLog = await WorkLog.findOne({
        where,
        include: [ownedTask(userId)]
    });

    return Boolean(existingLog);
}

function handleError(res, error) {
    if (error.name === "SequelizeValidationError") {
        return res.status(400).json({
            message: "Invalid work log details"
        });
    }

    console.error("Work log operation failed:", error.name);

    return res.status(500).json({
        message: "Internal server error"
    });
}

// Create Work Log
async function createWorkLog(req, res) {
    try {
        const {
            taskId,
            date,
            startTime,
            endTime,
            workDescription
        } = req.body || {};

        if (
            !isValidId(taskId) ||
            !isValidDate(date) ||
            typeof workDescription !== "string" ||
            !workDescription.trim()
        ) {
            return res.status(400).json({
                message: "Valid task, date and work description are required"
            });
        }

        const durationMinutes = calculateDuration(startTime, endTime);

        if (durationMinutes === null) {
            return res.status(400).json({
                message: "Use HH:mm format. End time must be after start time"
            });
        }

        const task = await Task.findOne({
            where: {
                id: taskId,
                userId: req.user.userId
            }
        });

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        if (await hasOverlap(req.user.userId, date, startTime, endTime)) {
            return res.status(409).json({
                message: "Work log overlaps with an existing work log"
            });
        }

        const workLog = await WorkLog.create({
            taskId,
            date,
            startTime,
            endTime,
            durationMinutes,
            workDescription: workDescription.trim()
        });

        return res.status(201).json({
            message: "Work log created successfully",
            workLog
        });

    } catch (error) {
        return handleError(res, error);
    }
}

// Get All Work Logs
async function getAllWorkLogs(req, res) {
    try {
        const workLogs = await WorkLog.findAll({
            include: [ownedTask(req.user.userId)],
            order: [
                ["date", "DESC"],
                ["startTime", "DESC"],
                ["id", "DESC"]
            ]
        });

        const totalMinutes = workLogs.reduce(
            (total, log) => total + log.durationMinutes,
            0
        );

        return res.status(200).json({
            message: "Work logs fetched successfully",
            totalWorkLogs: workLogs.length,
            totalMinutes,
            workLogs
        });

    } catch (error) {
        return handleError(res, error);
    }
}

// Get Single Work Log
async function getWorkLogById(req, res) {
    try {
        const id = Number(req.params.id);

        if (!isValidId(id)) {
            return res.status(400).json({
                message: "Invalid work log ID"
            });
        }

        const workLog = await WorkLog.findOne({
            where: { id },
            include: [ownedTask(req.user.userId)]
        });

        if (!workLog) {
            return res.status(404).json({
                message: "Work log not found"
            });
        }

        return res.status(200).json({
            message: "Work log fetched successfully",
            workLog
        });

    } catch (error) {
        return handleError(res, error);
    }
}

// Update Work Log
async function updateWorkLog(req, res) {
    try {
        const id = Number(req.params.id);

        if (!isValidId(id)) {
            return res.status(400).json({
                message: "Invalid work log ID"
            });
        }

        const workLog = await WorkLog.findOne({
            where: { id },
            include: [ownedTask(req.user.userId)]
        });

        if (!workLog) {
            return res.status(404).json({
                message: "Work log not found"
            });
        }

        const {
            taskId = workLog.taskId,
            date = workLog.date,
            startTime = workLog.startTime.slice(0, 5),
            endTime = workLog.endTime.slice(0, 5),
            workDescription = workLog.workDescription
        } = req.body || {};

        if (
            !isValidId(taskId) ||
            !isValidDate(date) ||
            typeof workDescription !== "string" ||
            !workDescription.trim()
        ) {
            return res.status(400).json({
                message: "Invalid work log details"
            });
        }

        const durationMinutes = calculateDuration(startTime, endTime);

        if (durationMinutes === null) {
            return res.status(400).json({
                message: "Use HH:mm format. End time must be after start time"
            });
        }

        const task = await Task.findOne({
            where: {
                id: taskId,
                userId: req.user.userId
            }
        });

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        if (await hasOverlap(
            req.user.userId,
            date,
            startTime,
            endTime,
            id
        )) {
            return res.status(409).json({
                message: "Work log overlaps with an existing work log"
            });
        }

        await workLog.update({
            taskId,
            date,
            startTime,
            endTime,
            durationMinutes,
            workDescription: workDescription.trim()
        });

        await workLog.reload({
            include: [ownedTask(req.user.userId)]
        });

        return res.status(200).json({
            message: "Work log updated successfully",
            workLog
        });

    } catch (error) {
        return handleError(res, error);
    }
}

// Delete Work Log
async function deleteWorkLog(req, res) {
    try {
        const id = Number(req.params.id);

        if (!isValidId(id)) {
            return res.status(400).json({
                message: "Invalid work log ID"
            });
        }

        const workLog = await WorkLog.findOne({
            where: { id },
            include: [ownedTask(req.user.userId)]
        });

        if (!workLog) {
            return res.status(404).json({
                message: "Work log not found"
            });
        }

        await workLog.destroy();

        return res.status(200).json({
            message: "Work log deleted successfully"
        });

    } catch (error) {
        return handleError(res, error);
    }
}

module.exports = {
    createWorkLog,
    getAllWorkLogs,
    getWorkLogById,
    updateWorkLog,
    deleteWorkLog
};