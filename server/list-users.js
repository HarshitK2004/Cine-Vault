// server/list-users.js
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from .env file
dotenv.config({ path: path.resolve(__dirname, './.env') });

// Define the User schema and model
const UserSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
});

const User = mongoose.model('User', UserSchema);

// Function to connect to the database, list users, and disconnect
async function listUsers() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    console.error('Error: MONGODB_URI is not defined in the .env file.');
    process.exit(1);
  }

  try {
    // Connect to the database
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB connected successfully.');

    // Fetch all users
    const users = await User.find({}, 'username email');

    if (users.length === 0) {
      console.log('No users found in the database.');
    } else {
      console.log('Users in the database:');
      users.forEach(user => {
        console.log(`- Username: ${user.username}, Email: ${user.email}`);
      });
    }
  } catch (error) {
    console.error('❌ Failed to connect to MongoDB or fetch users:', error);
  } finally {
    // Disconnect from the database
    await mongoose.disconnect();
    console.log('🔌 MongoDB connection closed.');
  }
}

// Run the function
listUsers();
