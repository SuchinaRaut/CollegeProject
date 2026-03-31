import dotenv from 'dotenv';
import express from 'express';
import eventRoutes from './routes/eventRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import errorHandler from './middleware/errorHandler.js';
import connectDB from './config/dbConnection.js';
import userRoutes from './routes/userRoutes.js';
import settingRoutes from './routes/settingRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import eventRequestRoutes from './routes/eventRequestRoute.js';
import Esewa from './routes/esewa.js';

import cors from 'cors';

dotenv.config();

connectDB();
const app = express();
app.use(cors({
  origin: 'http://localhost:5173', // or '*' for all origins (not recommended for production)
  credentials: true
}));
const port = process.env.PORT||3000;

app.use(express.json());

app.get('/',(req,res) => {
    res.send("Server is ready");
})
app.use('/api/events',eventRoutes);
app.use('/api/booking', bookingRoutes);
app.use('/api/user',userRoutes);
app.use('/api/admin',settingRoutes);
app.use('/api/registration',adminRoutes);
app.use('/api/eventReq',eventRequestRoutes);
app.use('/api/esewa',Esewa);

app.use(errorHandler);

app.listen(port,() => {
    console.log(`Server at http://localhost:${port}`);
})
