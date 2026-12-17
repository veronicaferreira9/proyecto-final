
import mongoose from "mongoose";
import ENVIRONMENT from "../config/environment.config.js";

let connectionPromise = null;

async function connectMongoDB() {
    if (mongoose.connection.readyState === 1) {
        console.log('Conexion exitosa con MONGODB')
        return mongoose.connection;
    }

    if (!connectionPromise) {
        connectionPromise = mongoose.connect(
            `${ENVIRONMENT.MONGO_DB_URI}/${ENVIRONMENT.MONGO_DB_NAME}`,
            {
                serverSelectionTimeoutMS: 10000
            }
        ).catch(error => {
            connectionPromise = null;
            throw error;
        });
    }

    await connectionPromise;

    return mongoose.connection;
}

export default connectMongoDB;
