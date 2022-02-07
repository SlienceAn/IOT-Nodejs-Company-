var express = require("express");
var router = express.Router();

router.get("/", function(req, res, next) {
  res.sendFile('D:/Project/高市事件網站/前端搭Vue框/Github_Clone2/Neverland/index.html')
});

module.exports = router;
