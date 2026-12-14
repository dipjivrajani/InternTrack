const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Task = sequelize.define("Task", {

    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    userId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },

    title: {
        type: DataTypes.STRING(150),
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },

    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },

    type: {
        type: DataTypes.ENUM(
            "Learning",
            "Development",
            "Practice",
            "Bug Fixing",
            "Testing",
            "Documentation",
            "Other"
        ),
        allowNull: false
    },

    priority: {
        type: DataTypes.ENUM("Low", "Medium", "High"),
        allowNull: false,
        defaultValue: "Medium"
    },

    dueDate: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },

    status: {
        type: DataTypes.ENUM(
            "Pending",
            "In Progress",
            "Completed"
        ),
        allowNull: false,
        defaultValue: "Pending"
    },

    progress: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: {
            min: 0,
            max: 100
        }
    }

}, {
    tableName: "tasks",
    timestamps: true
});

module.exports = Task;