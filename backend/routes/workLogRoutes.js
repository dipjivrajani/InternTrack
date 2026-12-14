const express = require("express");
const cors = require("cors");
const sequelize = require("./config/database");

const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");
const workLogRoutes = require("./routes/workLogRoutes");

require("./models");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
    origin: "http://localhost:4200"
}));

app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        message: "InternTrack API is running"
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/work-logs", workLogRoutes);

async function startServer() {
    try {
        await sequelize.authenticate();
        console.log("Supabase database connected successfully!");

        await sequelize.sync();
        console.log("Database tables synchronized successfully!");

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
}

startServer();