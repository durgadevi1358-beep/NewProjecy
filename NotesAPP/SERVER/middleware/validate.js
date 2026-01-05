import validator from "validator";

const validateEmail = (isEmail) => {
  if ( !isEmail || !validator.isEmail(isEmail)) {
    throw new Error("Invalid email format");
  }
};


const validatePassword =(password) => {
  if ( !password || password.length < 6) {
    throw new Error("Password must be at least 6 characters long");
  }
};
export { validateEmail, validatePassword };




