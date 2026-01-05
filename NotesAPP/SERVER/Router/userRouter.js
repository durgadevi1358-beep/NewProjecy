import express from 'express';
import { registerUser, loginUser,logOutUser,sendVerificationCode,verifyVerificationCode,passwordChange, sendForgotPasswordCode,verifyForgotPasswordCode } from '../controllers/userControllers.js';
import auth  from '../middleware/auth.js';

const userRouter = express.Router();

userRouter.post('/register', registerUser);
userRouter.post('/login', loginUser);
userRouter.post('/logout', auth,logOutUser);
userRouter.patch('/send-verification-code',auth, sendVerificationCode);
userRouter.patch('/verify-code',auth,verifyVerificationCode);
userRouter.patch('/change-password', auth,passwordChange);
userRouter.patch('/send-forgot-password-code', sendForgotPasswordCode);
userRouter.patch('/verify-forgot-password-code', verifyForgotPasswordCode);



export default userRouter;



