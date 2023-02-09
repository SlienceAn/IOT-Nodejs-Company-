var createError = require('http-errors');
var express = require('express');
var bodyParser = require('body-parser')
var path = require('path');
var cookieParser = require('cookie-parser');
var session = require('express-session');
var cors = require('cors')
require('./models/sql').ConnectSQL();
require('./models/sql_v2').ConnectSQL();
//var Socket = require('./models/websocket');
var api_v2Router = require('./routes/api_v2');
var api_AIOT = require('./routes/api_AIOT');
var app = express();

app.use(cors({
    //credentials: true,
}));
app.use(session({
    resave: false,
    saveUninitialized: false,
    secret: 'jsene'
}));
app.use(express.json({ limit: '50mb' }))
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');

// app.use(express.json());
// app.use(express.urlencoded({ extended: false }))
app.use(bodyParser.json())
app.use(bodyParser.urlencoded({ extended: true }))

app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/files', express.static(path.join(__dirname, 'files')))
// catch 404 and forward to error handler
app.use(function (req, res, next) {
    console.log(new Date(Date.now()).toLocaleString() + ' >> ' + req.method, req.url);
    next();
});

app.use('/api_v2', api_v2Router);
app.use('/api_AIOT', api_AIOT);
// catch 404 and forward to error handler
app.use(function (req, res, next) {
    next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
    // set locals, only providing error in development
    res.locals.message = err.message;
    res.locals.error = req.app.get('env') === 'development' ? err : {};
    // render the error page
    res.status(err.status || 500);
    res.render('error');
});
module.exports = app;

