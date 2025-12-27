
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/userModel';

// Load environment variables
dotenv.config();

const seedAdmin = async () => {
  const db = process.env.MONGO_URI;

  if (!db) {
    console.error('MONGO_URI is not defined in your .env file');
    process.exit(1);
  }

  try {
    await mongoose.connect(db);
    console.log('MongoDB Connected...');

    const adminEmail = 'rojiva3415@gamegta.com';

    // Check if admin user already exists
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (existingAdmin) {
      console.log('Admin user already exists.');
    } else {
      // Create the admin user
      await User.create({
        name: 'Admin',
        email: adminEmail,
        password: 'Test@123', // The pre-save hook will hash this
        role: 'admin',
        status: 'active'
      });
      console.log('Admin user created successfully!');
    }
  } catch (error) {
    console.error('Error seeding admin user:', error);
  } finally {
    // Disconnect from the database
    await mongoose.disconnect();
    console.log('MongoDB Disconnected.');
    process.exit(0);
  }
};

seedAdmin();
