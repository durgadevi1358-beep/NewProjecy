import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';  
import connectDB from './config/mongoose.js';
import cookieParser from 'cookie-parser';
import 'dotenv/config';
import userRouter from './Router/userRouter.js';
import notesRouter from "./Router/notesRouter.js"

const app = express();
const port = 3360|| process.env.PORT;
 connectDB();
app.use(cors());
app.use(morgan('dev'));
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.get('/', (req, res) => {
  res.send('Hello from the Notes App Server!');
}); 

// Routes
app.use('/api/users', userRouter);
app.use('/api/notes', notesRouter);

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);   
});





