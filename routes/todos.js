var express = require("express");
var router = express.Router();
const {
  addTodo,
  getTodo,
  deleteTodo,
  updateTodo,
} = require("../controllers/todoController");
/* GET todos. */
router.get("/", getTodo);
/* POST todo. */
router.post("/", addTodo);
/* DELETE todo. */
router.delete("/:id", deleteTodo);
/* UPDATE todo. */
router.post("/:id", updateTodo);
module.exports = router;
