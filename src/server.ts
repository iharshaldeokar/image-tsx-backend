import express, { Request, Response } from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import http from "http";
import { Server } from "socket.io";

const app = express();
const port: number = 3000;

// Enable CORS
app.use(cors());

// Serve static files
app.use(
  "/images",
  express.static(path.join("C:/Users/elans/OneDrive/Desktop/images_poc"))
);

// API endpoint to list all images
app.get("/api/images", (req: Request, res: Response) => {
  const imageDir = path.join("C:/Users/elans/OneDrive/Desktop/images_poc");

  fs.readdir(imageDir, (err: NodeJS.ErrnoException | null, files: string[]) => {
    if (err) {
      console.error("Error reading directory:", err);
      return res.status(500).json({ error: "Unable to fetch images" });
    }

    // Filter out non-image files (optional)
    const imagePaths: string[] = files
      .filter(
        (file) =>
          file.endsWith(".jpg") ||
          file.endsWith(".png") ||
          file.endsWith(".jpeg")
      )
      .map((file) => `/images/${file}`);

    res.json(imagePaths); // Return the array of image paths
  });
});

// Create HTTP server and attach Socket.IO
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // Frontend URL
  },
});

// Watch for changes in the image directory
const imageDir = path.join("C:/Users/elans/OneDrive/Desktop/images_poc");

fs.watch(imageDir, (eventType: string, filename: string) => {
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
server.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
