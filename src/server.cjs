"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var cors_1 = require("cors");
var path_1 = require("path");
var fs_1 = require("fs");
var http_1 = require("http");
var socket_io_1 = require("socket.io");
var app = (0, express_1.default)();
var port = 3000;
// Enable CORS
app.use((0, cors_1.default)());
// Serve static files
app.use(
  "/images",
  express_1.default.static(
    path_1.default.join("C:/Users/elans/OneDrive/Desktop/images_poc")
  )
);
// API endpoint to list all images
app.get("/api/images", function (req, res) {
  var imageDir = path_1.default.join(
    "C:/Users/elans/OneDrive/Desktop/images_poc"
  );
  fs_1.default.readdir(imageDir, function (err, files) {
    if (err) {
      console.error("Error reading directory:", err);
      return res.status(500).json({ error: "Unable to fetch images" });
    }
    // Filter out non-image files (optional)
    var imagePaths = files
      .filter(function (file) {
        return (
          file.endsWith(".jpg") ||
          file.endsWith(".png") ||
          file.endsWith(".jpeg")
        );
      })
      .map(function (file) {
        return "/images/".concat(file);
      });
    res.json(imagePaths); // Return the array of image paths
  });
});
// Create HTTP server and attach Socket.IO
var server = http_1.default.createServer(app);
var io = new socket_io_1.Server(server, {
  cors: {
    origin: "*", // Frontend URL
  },
});
// Watch for changes in the image directory
var imageDir = path_1.default.join(
  "C:/Users/elans/OneDrive/Desktop/images_poc"
);
fs_1.default.watch(imageDir, function (eventType, filename) {
  if (
    filename &&
    (filename.endsWith(".jpg") ||
      filename.endsWith(".png") ||
      filename.endsWith(".jpeg"))
  ) {
    console.log("Image folder changed:", filename);
    // Notify all connected Socket.IO clients
    io.emit("update", "Images Updated"); // Emit "update" event to all clients
  }
});
// Start the server
server.listen(port, function () {
  console.log("Server running at http://localhost:".concat(port));
});
