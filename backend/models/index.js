const User = require("./User");
const Task = require("./Task");
const WorkLog = require("./WorkLog");

// const { User, Task, WorkLog } = require("./models"); we can use also like this 


// User and Task association
User.hasMany(Task, {
    foreignKey: "userId",
    as: "tasks",
    onDelete: "CASCADE",
    onUpdate: "CASCADE"
});

Task.belongsTo(User, {
    foreignKey: "userId",
    as: "user"
});

// Task and WorkLog association
Task.hasMany(WorkLog, {
    foreignKey: "taskId",
    as: "workLogs",
    onDelete: "CASCADE",
    onUpdate: "CASCADE"
});

WorkLog.belongsTo(Task, {
    foreignKey: "taskId",
    as: "task"
});

module.exports = {
    User,
    Task,
    WorkLog
};