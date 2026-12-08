const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const apiRoutes = require('./routes/apiRoutes');
require('./listeners/reminderListener');
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.use(cors());
app.use(requestLogger);
app.use(express.json());
app.use('/api/v1', apiRoutes);
app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 5000;

async function startServer() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required in the root .env file.');
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required in the root .env file.');
  await mongoose.connect(process.env.MONGO_URI);
  app.listen(port, () => console.log(`MediSlot API listening on port ${port}`));
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Unable to start MediSlot API:', error.message);
    process.exitCode = 1;
  });
}

module.exports = { app, startServer };
