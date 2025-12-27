
import http from 'http';
import app from './app';
import connectDB from './config/database';

// Connect to MongoDB
connectDB();

const server = http.createServer(app);

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
