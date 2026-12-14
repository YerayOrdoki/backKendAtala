const express = require('express');
const path = require('path');

const logger = require('./middleware/logger');
const { ez404, errorHandler } = require('./middleware/errorHandler');
const itemsRouter = require('./routes/api/items');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(logger);

app.use('/api/items', itemsRouter);

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.use(ez404);
app.use(errorHandler);

module.exports = app;