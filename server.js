const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
app.use(express.static("public"));
app.get("/ice", (req, res) => {
  const servers = [{ urls: "stun:stun.l.google.com:19302" }];
  if (process.env.TURN_URL)
    servers.push({ urls: process.env.TURN_URL, username: process.env.TURN_USER, credential: process.env.TURN_PASS });
  res.json(servers);
});

// name -> socket.id
const users = new Map();

io.on("connection", (socket) => {
  socket.on("register", (name, cb) => {
    name = String(name || "").trim().slice(0, 20);
    if (!name || users.has(name)) return cb({ ok: false });
    socket.data.name = name;
    users.set(name, socket.id);
    cb({ ok: true });
    io.emit("users", [...users.keys()]);
  });

  // সব সিগন্যাল (offer/answer/ice/call/end) সরাসরি অন্য ইউজারকে পাঠানো হয়
  ["call", "accept", "reject", "offer", "answer", "ice", "end", "share"].forEach((ev) => {
    socket.on(ev, (to, data) => {
      const id = users.get(to);
      if (id) io.to(id).emit(ev, socket.data.name, data);
    });
  });

  socket.on("disconnect", () => {
    if (socket.data.name) {
      users.delete(socket.data.name);
      io.emit("users", [...users.keys()]);
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log("http://localhost:" + PORT));
