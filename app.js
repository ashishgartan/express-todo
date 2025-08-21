var createError = require("http-errors");
var express = require("express");
var path = require("path");
var cookieParser = require("cookie-parser");
var logger = require("morgan");

var indexRouter = require("./routes/index");
var usersRouter = require("./routes/users");
var authRouter = require("./routes/auth");
var todoRouter = require("./routes/todos");
let app = express();
var session = require("express-session");
function isAuthenticated(req, res, next) {
  if (req.session.user) {
    console.log(req.session.user.username, " Is trying to acces your server");
    console.log("You visited this site ", req.session.tracker);
    if (req.session.tracker > 5) {
      res.redirect("/logout");
    }
    next();
  } else {
    res.redirect("/auth/login");
  }
}
app.use(
  session({
    secret: "super-secret-key", // must be a string
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 10, // 10 min
      httpOnly: true,
    },
  })
);

// view engine setup
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

app.use("/", indexRouter);
app.use("/users", isAuthenticated, usersRouter);
app.use("/auth", authRouter);
app.use("/todo", isAuthenticated, todoRouter);
app.get("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) console.error(err);
    res.clearCookie("connect.sid"); // clear cookie
    res.redirect("/auth/login");
  });
});
// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get("env") === "development" ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render("error");
});

module.exports = app;
