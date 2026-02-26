import express from "express";
import { createServer as createViteServer } from "vite";
import db from "./src/db.ts";
import { v4 as uuidv4 } from "uuid";
import path from "path";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // API Routes
  
  // Users
  app.get("/api/users", (req, res) => {
    const users = db.prepare("SELECT id, name, email, role, status, joined_at as joinedAt FROM users").all();
    res.json(users);
  });

  app.post("/api/login", (req, res) => {
    const { email, password } = req.body;
    try {
      const user = db.prepare("SELECT id, name, email, password, role, status, joined_at as joinedAt FROM users WHERE email = ?").get(email);
      if (!user) {
        return res.status(401).json({ error: "No account found with this email" });
      }
      if (user.password !== password) {
        return res.status(401).json({ error: "Incorrect password" });
      }
      if (user.status === 'Inactive') {
        return res.status(403).json({ error: "Your account is inactive. Please contact admin." });
      }
      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Internal server error during login" });
    }
  });

  app.post("/api/register", (req, res) => {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email and password are required" });
    }
    try {
      const id = uuidv4();
      db.prepare("INSERT INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)")
        .run(id, name, email, password, role || 'User');
      const user = db.prepare("SELECT id, name, email, role, status, joined_at as joinedAt FROM users WHERE id = ?").get(id);
      res.json(user);
    } catch (error: any) {
      console.error("Registration error:", error);
      if (error.message.includes('UNIQUE constraint failed')) {
        res.status(400).json({ error: "An account with this email already exists" });
      } else {
        res.status(500).json({ error: "Registration failed. Please try again later." });
      }
    }
  });

  // Events
  app.get("/api/events", (req, res) => {
  const events = db.prepare("SELECT * FROM events").all();
  res.json(events);
});

  app.post("/api/events", (req, res) => {
    const { title, description, date, location, category, capacity, price, organizer_id, image, needs_volunteers, needs_workers } = req.body;
    const id = uuidv4();
    try {
      db.prepare(`
        INSERT INTO events (id, title, description, date, location, category, capacity, price, organizer_id, image, status, needs_volunteers, needs_workers)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Published', ?, ?)
      `).run(id, title, description, date, location, category, capacity, price, organizer_id, image, needs_volunteers ? 1 : 0, needs_workers ? 1 : 0);
      res.json({ id });
    } catch (error) {
      console.error("Error creating event:", error);
      res.status(500).json({ error: "Failed to create event" });
    }
  });

  app.patch("/api/events/:id", (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    const keys = Object.keys(updates);
    const setClause = keys.map(k => `${k} = ?`).join(", ");
    const values = [...Object.values(updates), id];
    db.prepare(`UPDATE events SET ${setClause} WHERE id = ?`).run(...values);
    res.json({ success: true });
  });

  // Registrations
  app.get("/api/registrations/:userId", (req, res) => {
    const { userId } = req.params;
    const registrations = db.prepare(`
      SELECT r.*, e.title, e.date, e.location, e.image, e.price
      FROM registrations r
      JOIN events e ON r.event_id = e.id
      WHERE r.user_id = ?
    `).all(userId);
    res.json(registrations);
  });

  app.post("/api/registrations", (req, res) => {
    const { event_id, user_id } = req.body;
    try {
      const id = uuidv4();
      const qr_code_data = `TICKET-${id}-${event_id}-${user_id}`;
      db.prepare(`
        INSERT INTO registrations (id, event_id, user_id, qr_code_data)
        VALUES (?, ?, ?, ?)
      `).run(id, event_id, user_id, qr_code_data);
      res.json({ id, qr_code_data });
    } catch (error) {
      console.error("Event registration error:", error);
      res.status(500).json({ error: "Failed to register for event" });
    }
  });

  app.delete("/api/registrations/:id", (req, res) => {
    const { id } = req.params;
    db.prepare("DELETE FROM registrations WHERE id = ?").run(id);
    res.json({ success: true });
  });

  // Reviews
  app.get("/api/reviews/:eventId", (req, res) => {
    const { eventId } = req.params;
    const reviews = db.prepare(`
      SELECT r.*, u.name as user_name
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.event_id = ?
    `).all(eventId);
    res.json(reviews);
  });

  app.post("/api/reviews", (req, res) => {
    const { event_id, user_id, rating, comment } = req.body;
    const id = uuidv4();
    db.prepare(`
      INSERT INTO reviews (id, event_id, user_id, rating, comment)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, event_id, user_id, rating, comment);
    res.json({ id });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve("dist/index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
