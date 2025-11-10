const express = require('express');
const {Chess} = require("chess.js");
const http = require("http");
const socket = require("socket.io");
// const ejs = require("ejs");
const path = require("path");


const app = express();
const port = 3000;

app.set("view engine", "ejs");

// express.static() is used in an Express.js application to serve static files. 
app.use(express.static(path.join(__dirname, "public")));

// Initialize HTTP server with Express
const server = http.createServer(app);
// Instantiate Socket.io on HTTP server
const io = socket(server);

// Create Chess object instance
const chess = new Chess();
let players = {};
let currentPlayer = "w";




app.get("/", (req, res) => {
  res.render("index", { title: "Online Chess Game" });
})


io.on("connection", (socket) => {
  console.log("New client connected:", socket.id);

  if(!players.white){
    players.white = socket.id;
    socket.emit("playerRole", "w");
  } else if (!players.black){
    players.black = socket.id;
    socket.emit("playerRole", "b");
  } else {
    socket.emit("playerRole", "spectator");
  }

  socket.on("disconnect", function () {
    console.log("Client Disconnected:", socket.id);
    if (players.white === socket.id) {
      delete players.white;
    } else if (players.black === socket.id) {
      delete players.black;
    }
  });

  socket.on("move", (move) => {
    try {
      if (chess.turn() === "w" && socket.id !== players.white) return;
      if (chess.turn() === "b" && socket.id !== players.black) return;

      const result = chess.move(move);
      if(result){
        currentPlayer = chess.turn();
        io.emit("move", move);
        io.emit("boardState", chess.fen());
      } else {
        console.log("Invalid move attempted:", move);
        socket.emit("invalidMove", move);
      }
    } catch (error) {
      console.log(error);
      console.error("Invalid move error:", move);
    }
  })
});

server.listen(port, () => {
  console.log(`Server is listening on port http://localhost:${port}`);
})