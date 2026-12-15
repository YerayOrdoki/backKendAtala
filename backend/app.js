const express = require('express');
const path = require('path');
const session = require('express-session');
const { MongoStore } = require('connect-mongo');

const config = require('./config');
const logger = require('./middleware/logger');
const { ez404, errorHandler } = require('./middleware/errorHandler');
const { saioaBeharra, orriaBabestu, adminBeharra, orriaAdminBeharra } = require('./middleware/auth');
const itemsRouter = require('./routes/api/items');
const authRouter = require('./routes/auth');
const bildumaRouter = require('./routes/api/bilduma');
const usersRouter = require('./routes/api/users');
const adminRouter = require('./routes/admin');


const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(logger);

app.use(session({
  secret: config.sessionSecret,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: config.mongodbUri }),
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 24 }
}));

app.use('/', authRouter);

app.use('/api', saioaBeharra);
app.use('/api/items', itemsRouter);
app.use('/api/bilduma', bildumaRouter);
app.use('/api/users', adminBeharra, usersRouter);
app.use('/admin', orriaAdminBeharra, adminRouter);

app.get(['/', '/index.html'], orriaBabestu);

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.use(ez404);
app.use(errorHandler);

module.exports = app;