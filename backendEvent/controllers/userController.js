import asyncHandler from "express-async-handler";
import User from '../models/userModel.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

//@desc register the user
//@route POST /api/user/register
//@access public
export const registerUser = asyncHandler( async(req,res)=> {
    const {name,email,password}=req.body;
    if(!name || !email || !password){
        res.status(400);
        throw new Error("All fields are mandatory");
    }
    const userAvailable = await User.findOne({email});
    if(userAvailable){
        res.status(400);
        throw new Error("User already exists");
    }
    //hash password
    const hashedPassword = await bcrypt.hash(password,10);
    const user = await User.create({
        name,
        email,
        password:hashedPassword,
    })
    console.log(`User created ${user}`);
    if(user){
       res.status(201).json({_id:user.id,email:user.email});
    }else{
        res.status(400);
        throw new Error("User data not valid");
    }
})

//@desc login the user
//@route POST /api/user/login
//@access public
export const loginUser = asyncHandler(async(req,res)=> {
    const {email,password} = req.body;
    if(!email || !password){
         res.status(400);
        throw new Error("All fields are mandatory");
    }
    const user = await User.findOne({email});
    //compare password with hashed password
    if(user && (await bcrypt.compare(password,user.password))){
        const token = jwt.sign(
            { user: { id: user._id, name: user.name, email: user.email } },
            process.env.SECRET_KEY,
           { expiresIn: "7d" }
    );
      res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token,  // note: field name is 'token'
    });
    }else{
        res.status(401);
        throw new Error("Email or password not valid");
    }
})
//@desc login the user
//@route POST /api/user/login
//@access public
export const adminLogin = (req, res) => {
  const { email, password } = req.body;

  if (
    email === process.env.ADMIN_EMAIL &&
    password === process.env.ADMIN_PASSWORD
  ) {
    const token = jwt.sign(
      { role: 'admin', email },
      process.env.SECRET_KEY,
      { expiresIn: '1d' }
    );

    return res.status(200).json({
      message: 'Login successful',
      token
    });
  }

  res.status(401).json({ message: 'Invalid email or password' });
};


//@desc current user
//@route GET /api/user/current
//@access private
export const currentUser = asyncHandler(async(req,res)=>{
    res.json(req.user);
})
