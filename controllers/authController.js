const fs = require("node:fs");
const path = require("path");
const { register } = require("node:module");

const verifyUser = (req, res, next) => {
  const authUser = req.body;
  console.log("now verifying user");

  const filePath = path.join(__dirname, "../data/users.json");

  fs.readFile(filePath, "utf-8", (err, data) => {
    if (err) {
      console.error("Error reading users.json:", err);
      return res.status(500).send("Internal Server Error");
    }

    let users = [];
    try {
      users = JSON.parse(data).users || [];
    } catch (parseErr) {
      console.error("Error parsing users.json:", parseErr);
      return res.status(500).send("Internal Server Error");
    }

    const user = users.find(
      (u) =>
        u.username === authUser.username && u.password === authUser.password
    );

    if (user) {
      console.log("User verified:", user.username);

      // ✅ store user in session
      req.session.user = {
        username: user.username,
        email: user.email, // if exists
      };
      req.session.tracker = 0;

      return res.render("login", {
        success: "Login Successfully. Redirecting to home page....",
        error: "",
      });
    } else {
      return res.render("login", { success: "", error: "Wrong credentials" });
    }
  });
};

const registerUser = (req, res, next) => {
  const newUser = req.body; // { username, password, email }
  console.log("Registering new user:", newUser);

  const filePath = path.join(__dirname, "../data/users.json");

  fs.readFile(filePath, "utf-8", (err, data) => {
    let users = [];

    if (!err && data) {
      try {
        users = JSON.parse(data).users || [];
      } catch (parseErr) {
        console.error("Error parsing users.json:", parseErr);
        return res.status(500).send("Internal Server Error");
      }
    }

    // check if username already exists
    if (users.find((u) => u.username === newUser.username)) {
      return res.render("signup", { error: "Username already taken" });
    }

    // push new user
    users.push(newUser);

    // save back to file
    fs.writeFile(filePath, JSON.stringify({ users }, null, 2), (err) => {
      if (err) {
        console.error("Error writing users.json:", err);
        return res.status(500).send("Internal Server Error");
      }

      console.log("User registered:", newUser.username);
      return res.render("login", {
        success: "Signup successful! Please log in.",
      });
    });
  });
};

module.exports = { verifyUser, registerUser };
