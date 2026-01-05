
import bcrypt from 'bcryptjs';
import crypto from 'crypto';


export const hashedPassword=async(password)=>{

       let salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password, salt);
}

export const comparePassword=async(password,hashedPassword)=>{
    return await bcrypt.compare(password,hashedPassword);
}

export const hmacProcess=(value,key)=>{
    const result=crypto.createHmac("sha256",key).update(value).digest("hex");
    return result;
}





