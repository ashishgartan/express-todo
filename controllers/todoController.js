const fs = require("node:fs");
const path = require("path");

const filePath = path.join(__dirname, "../data/todos.json");

const addTodo = (req, res) => {
  const todo = req.body;

  fs.readFile(filePath, "utf-8", (err, data) => {
    let todos = [];

    if (!err && data) {
      try {
        todos = JSON.parse(data).todos || [];
      } catch (e) {
        console.error("Error parsing todos:", e);
      }
    }

    todos.push(todo);

    fs.writeFile(filePath, JSON.stringify({ todos }, null, 2), (err) => {
      if (err) {
        console.error("Error writing todos:", err);
        return res.status(500).send("Error saving todo");
      }
      res.render("todo", { todos });
    });
  });
};

const getTodo = (req, res) => {
  fs.readFile(filePath, "utf-8", (err, data) => {
    if (err) {
      console.error("Error reading todos:", err);
      return res.render("home", { todos: [] });
    }

    let todos = [];
    try {
      todos = JSON.parse(data).todos || [];
    } catch (e) {
      console.error("Error parsing todos:", e);
    }
    req.session.tracker++;
    res.render("home", { todos, user: req.session.user });
  });
};

const deleteTodo = (req, res) => {
  const { id } = req.params;

  fs.readFile(filePath, "utf-8", (err, data) => {
    if (err) return res.status(500).send("Error reading todos");

    let todos = [];
    try {
      todos = JSON.parse(data).todos || [];
    } catch (e) {
      console.error("Error parsing todos:", e);
    }

    const newTodos = todos.filter((todo) => todo.id != id);

    fs.writeFile(
      filePath,
      JSON.stringify({ todos: newTodos }, null, 2),
      (err) => {
        if (err) return res.status(500).send("Error deleting todo");
        res.render("todo", { todos: newTodos });
      }
    );
  });
};

const updateTodo = (req, res) => {
  const newTodo = req.body;
  const { id } = req.params;

  fs.readFile(filePath, "utf-8", (err, data) => {
    if (err) return res.status(500).send("Error reading todos");

    let todos = [];
    try {
      todos = JSON.parse(data).todos || [];
    } catch (e) {
      console.error("Error parsing todos:", e);
    }

    todos = todos.map((todo) =>
      todo.id == id ? { ...todo, ...newTodo } : todo
    );

    fs.writeFile(filePath, JSON.stringify({ todos }, null, 2), (err) => {
      if (err) return res.status(500).send("Error updating todo");
      res.render("todo", { todos });
    });
  });
};

module.exports = { addTodo, getTodo, deleteTodo, updateTodo };
