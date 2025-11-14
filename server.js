import express from "express"
import cors from "cors"
import router from "./route.js"
import sequelize from "./config/db.js"
import './models/index.model.js';
import { verifyToken } from "./middleware/AuthMiddleware.js";
const app = express()
app.use(cors())
app.use(express.json()) // Add this to parse JSON bodies
app.use("/auth", router)

const PORT = process.env.PORT || 5000;

// Initialize database and start server
async function startServer() {
    try {
        // Test database connection
        await sequelize.authenticate()
        console.log('✅ Database connection established successfully.')
        
        // Sync database models (optional - remove in production)
        await sequelize.sync({ force: true  })
        console.log('✅ tables synchronized successfully.')
        
        // Start server
        app.listen(PORT, () => {
            console.log(`🚀 Server is running on port ${PORT}`)
        })
    } catch (error) {
        console.error('❌ Unable to start server:', error)
        process.exit(1)
    }
}

startServer()