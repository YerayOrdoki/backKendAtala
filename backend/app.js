const express = require('express');
const path = require('path');

const itemsRouter = require('./routes/api/items');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use('/api/items', itemsRouter);

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, '..', 'frontend')));

module.exports = app;   