import mongoose from 'mongoose';

const connectDB = async () => {
    try{
      const connect = mongoose.connect(process.env.CONNECTION);
      console.log("Database connected");
    }catch(err){
        console.log(err);
        process.exit(1);
    }
} 

export default connectDB;