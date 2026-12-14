const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const WorkLog = sequelize.define("WorkLog", {

    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    taskId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },

    date: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },

    startTime: {
        type: DataTypes.TIME,
        allowNull: false
    },

    endTime: {
        type: DataTypes.TIME,
        allowNull: false
    },

    durationMinutes: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 1,
            max: 1440
        }
    },

    workDescription: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    }

}, {
    tableName: "work_logs",
    timestamps: true
});

module.exports = WorkLog;