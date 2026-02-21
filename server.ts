import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import { Server } from "socket.io";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("eco_unity.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    name TEXT,
    college TEXT,
    role TEXT DEFAULT 'volunteer',
    location_lat REAL,
    location_lng REAL,
    points INTEGER DEFAULT 0,
    avatar TEXT,
    bio TEXT,
    hours_contributed INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS campaigns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    description TEXT,
    area_type TEXT,
    location_lat REAL,
    location_lng REAL,
    location_name TEXT,
    maps_url TEXT,
    instructions TEXT,
    required_proofs TEXT, -- JSON array of strings
    start_date TEXT,
    end_date TEXT,
    duration INTEGER,
    target_volunteers INTEGER,
    organizer_id INTEGER,
    status TEXT DEFAULT 'active',
    banner TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(organizer_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS participations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    campaign_id INTEGER,
    status TEXT DEFAULT 'joined', -- 'joined', 'pending_verification', 'completed', 'rejected'
    waste_collected_kg REAL DEFAULT 0,
    hours_spent INTEGER DEFAULT 0,
    admin_remarks TEXT,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(campaign_id) REFERENCES campaigns(id)
  );

  CREATE TABLE IF NOT EXISTS proofs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    participation_id INTEGER,
    type TEXT, -- e.g., 'before', 'during', 'after', 'waste', 'video', 'selfie'
    image_url TEXT,
    description TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(participation_id) REFERENCES participations(id)
  );

  CREATE TABLE IF NOT EXISTS discussions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    campaign_id INTEGER, -- NULL for global forum
    user_id INTEGER,
    parent_id INTEGER, -- For replies
    message TEXT,
    likes INTEGER DEFAULT 0,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(campaign_id) REFERENCES campaigns(id),
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(parent_id) REFERENCES discussions(id)
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    title TEXT,
    message TEXT,
    type TEXT,
    is_read INTEGER DEFAULT 0,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );
`);

// Seed initial data
const adminExists = db.prepare("SELECT id FROM users WHERE email = ?").get("bantaixyz@gmail.com");
if (!adminExists) {
  db.prepare("INSERT INTO users (email, password, name, college, role, points, avatar) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
    "bantaixyz@gmail.com", "Sachin#123", "Super Admin", "EcoUnity HQ", "admin", 9999, "https://api.dicebear.com/7.x/avataaars/svg?seed=admin"
  );
}

const testVolunteerExists = db.prepare("SELECT id FROM users WHERE email = ?").get("volunteer@test.com");
if (!testVolunteerExists) {
  db.prepare("INSERT INTO users (email, password, name, college, role, points, avatar) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
    "volunteer@test.com", "pass123", "John Doe", "Greenwood University", "volunteer", 150, "https://api.dicebear.com/7.x/avataaars/svg?seed=john"
  );
}

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const io = new Server(server);
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Auth Middleware (Simplified for demo)
  const getUserId = (req: express.Request) => {
    const userId = req.headers['x-user-id'];
    return userId ? parseInt(userId as string) : null;
  };

  const isAdmin = (req: express.Request) => {
    const userId = getUserId(req);
    if (!userId || isNaN(userId)) return false;
    const user = db.prepare("SELECT role FROM users WHERE id = ?").get(userId) as { role: string };
    return user?.role === 'admin';
  };

  // Auth Routes
  app.post("/api/auth/login", (req, res) => {
    const { email, password, role } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ? AND password = ? AND role = ?").get(email, password, role);
    if (user) {
      res.json(user);
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  app.post("/api/auth/signup", (req, res) => {
    const { email, password, name, college, role } = req.body;
    try {
      const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`;
      const result = db.prepare("INSERT INTO users (email, password, name, college, role, avatar) VALUES (?, ?, ?, ?, ?, ?)").run(
        email, password, name, college, role, avatar
      );
      const user = db.prepare("SELECT * FROM users WHERE id = ?").get(result.lastInsertRowid);
      res.json(user);
    } catch (e) {
      res.status(400).json({ error: "Email already exists" });
    }
  });

  // API Routes
  app.get("/api/users/me", (req, res) => {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
    res.json(user);
  });

  // Admin Routes
  app.get("/api/admin/stats", (req, res) => {
    if (!isAdmin(req)) return res.status(403).json({ error: "Forbidden" });
    
    const totalUsers = db.prepare("SELECT COUNT(*) as count FROM users").get() as any;
    const totalCampaigns = db.prepare("SELECT COUNT(*) as count FROM campaigns").get() as any;
    const activeCampaigns = db.prepare("SELECT COUNT(*) as count FROM campaigns WHERE status = 'active'").get() as any;
    const completedCampaigns = db.prepare("SELECT COUNT(*) as count FROM campaigns WHERE status = 'completed'").get() as any;
    const totalWaste = db.prepare("SELECT SUM(waste_collected_kg) as total FROM participations").get() as any;

    res.json({
      totalUsers: totalUsers.count,
      totalCampaigns: totalCampaigns.count,
      activeCampaigns: activeCampaigns.count,
      completedCampaigns: completedCampaigns.count,
      totalWaste: totalWaste.total || 0
    });
  });

  app.get("/api/admin/users", (req, res) => {
    if (!isAdmin(req)) return res.status(403).json({ error: "Forbidden" });
    const users = db.prepare("SELECT * FROM users ORDER BY id DESC").all();
    res.json(users);
  });

  app.delete("/api/admin/users/:id", (req, res) => {
    if (!isAdmin(req)) return res.status(403).json({ error: "Forbidden" });
    db.prepare("DELETE FROM users WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/admin/campaigns", (req, res) => {
    if (!isAdmin(req)) return res.status(403).json({ error: "Forbidden" });
    const campaigns = db.prepare(`
      SELECT c.*, u.name as organizer_name 
      FROM campaigns c 
      JOIN users u ON c.organizer_id = u.id 
      ORDER BY c.created_at DESC
    `).all();
    res.json(campaigns);
  });

  app.put("/api/admin/campaigns/:id", (req, res) => {
    if (!isAdmin(req)) return res.status(403).json({ error: "Forbidden" });
    const { status, title, description } = req.body;
    db.prepare("UPDATE campaigns SET status = ?, title = ?, description = ? WHERE id = ?").run(status, title, description, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/admin/campaigns/:id", (req, res) => {
    if (!isAdmin(req)) return res.status(403).json({ error: "Forbidden" });
    db.prepare("DELETE FROM campaigns WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/admin/proofs", (req, res) => {
    if (!isAdmin(req)) return res.status(403).json({ error: "Forbidden" });
    const proofs = db.prepare(`
      SELECT pr.*, u.name as user_name, c.title as campaign_title, p.id as participation_id
      FROM proofs pr
      JOIN participations p ON pr.participation_id = p.id
      JOIN users u ON p.user_id = u.id
      JOIN campaigns c ON p.campaign_id = c.id
      ORDER BY pr.timestamp DESC
    `).all();
    res.json(proofs);
  });

  app.post("/api/admin/proofs/:id/verify", (req, res) => {
    if (!isAdmin(req)) return res.status(403).json({ error: "Forbidden" });
    const { status, remarks, points } = req.body;
    const proofId = req.params.id;

    const proof = db.prepare("SELECT participation_id FROM proofs WHERE id = ?").get(proofId) as { participation_id: number };
    if (!proof) return res.status(404).json({ error: "Proof not found" });

    db.prepare("UPDATE participations SET status = ?, admin_remarks = ? WHERE id = ?").run(status, remarks, proof.participation_id);
    
    if (status === 'completed') {
      const participation = db.prepare("SELECT user_id FROM participations WHERE id = ?").get(proof.participation_id) as { user_id: number };
      db.prepare("UPDATE users SET points = points + ? WHERE id = ?").run(points || 50, participation.user_id);
      
      db.prepare("INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)").run(
        participation.user_id, "Proof Verified!", `Your proof has been approved. You earned ${points || 50} points!`, "verification"
      );
    }

    res.json({ success: true });
  });

  app.post("/api/admin/notify", (req, res) => {
    if (!isAdmin(req)) return res.status(403).json({ error: "Forbidden" });
    const { title, message, target } = req.body;
    
    let users = [];
    if (target === 'all') {
      users = db.prepare("SELECT id FROM users").all() as any[];
    } else {
      // Mock nearby logic
      users = db.prepare("SELECT id FROM users").all() as any[];
    }

    users.forEach(u => {
      db.prepare("INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)").run(
        u.id, title, message, "admin_announcement"
      );
    });

    io.emit("notification", { type: "admin_announcement", title });
    res.json({ success: true });
  });

  app.get("/api/campaigns", (req, res) => {
    const campaigns = db.prepare(`
      SELECT c.*, u.name as organizer_name, 
      (SELECT COUNT(*) FROM participations WHERE campaign_id = c.id) as volunteer_count
      FROM campaigns c 
      JOIN users u ON c.organizer_id = u.id
      ORDER BY c.created_at DESC
    `).all();
    res.json(campaigns);
  });

  app.get("/api/campaigns/:id", (req, res) => {
    const campaign = db.prepare(`
      SELECT c.*, u.name as organizer_name, u.avatar as organizer_avatar
      FROM campaigns c 
      JOIN users u ON c.organizer_id = u.id
      WHERE c.id = ?
    `).get(req.params.id);
    
    const participants = db.prepare(`
      SELECT p.*, u.name, u.avatar 
      FROM participations p 
      JOIN users u ON p.user_id = u.id 
      WHERE p.campaign_id = ?
    `).all(req.params.id);

    const discussions = db.prepare(`
      SELECT d.*, u.name, u.avatar 
      FROM discussions d 
      JOIN users u ON d.user_id = u.id 
      WHERE d.campaign_id = ?
      ORDER BY d.timestamp ASC
    `).all(req.params.id);

    res.json({ ...campaign, participants, discussions });
  });

  app.post("/api/campaigns", (req, res) => {
    if (!isAdmin(req)) return res.status(403).json({ error: "Admin privileges required" });
    
    const userId = getUserId(req);
    const { 
      title, description, area_type, location_name, maps_url, 
      instructions, required_proofs, start_date, end_date, 
      duration, target_volunteers, banner 
    } = req.body;
    
    const result = db.prepare(`
      INSERT INTO campaigns (
        title, description, area_type, location_name, maps_url, 
        instructions, required_proofs, start_date, end_date, 
        duration, target_volunteers, organizer_id, banner
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      title, description, area_type, location_name, maps_url, 
      instructions, JSON.stringify(required_proofs), start_date, end_date, 
      duration, target_volunteers, userId, banner
    );

    // Notify all users about new campaign
    const users = db.prepare("SELECT id FROM users WHERE id != ?").all(userId) as { id: number }[];
    users.forEach(u => {
      db.prepare("INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)").run(
        u.id, "New Campaign Created!", `Admin has launched a new campaign: "${title}". Check it out!`, "campaign"
      );
    });

    io.emit("notification", { type: "new_campaign", title });
    res.json({ id: result.lastInsertRowid });
  });

  app.post("/api/campaigns/:id/join", (req, res) => {
    const userId = getUserId(req);
    const campaignId = req.params.id;
    
    const existing = db.prepare("SELECT id FROM participations WHERE user_id = ? AND campaign_id = ?").get(userId, campaignId);
    if (existing) return res.status(400).json({ error: "Already joined" });

    db.prepare("INSERT INTO participations (user_id, campaign_id) VALUES (?, ?)").run(userId, campaignId);
    db.prepare("UPDATE users SET points = points + 10 WHERE id = ?").run(userId);
    
    res.json({ success: true });
  });

  app.post("/api/campaigns/:id/proof", (req, res) => {
    const userId = getUserId(req);
    const campaignId = req.params.id;
    const { type, image_url, description, waste_kg, hours } = req.body;

    const participation = db.prepare("SELECT id FROM participations WHERE user_id = ? AND campaign_id = ?").get(userId, campaignId) as { id: number };
    if (!participation) return res.status(404).json({ error: "Participation not found" });

    db.prepare("INSERT INTO proofs (participation_id, type, image_url, description) VALUES (?, ?, ?, ?)").run(
      participation.id, type, image_url, description
    );

    if (type === 'after') {
      db.prepare("UPDATE participations SET status = 'completed', waste_collected_kg = ?, hours_spent = ? WHERE id = ?").run(
        waste_kg || 0, hours || 0, participation.id
      );
      db.prepare("UPDATE users SET points = points + 50, hours_contributed = hours_contributed + ? WHERE id = ?").run(
        hours || 0, userId
      );
    }

    res.json({ success: true });
  });

  app.get("/api/leaderboard", (req, res) => {
    const topUsers = db.prepare(`
      SELECT id, name, avatar, points, college, role
      FROM users 
      ORDER BY points DESC 
      LIMIT 10
    `).all();
    res.json(topUsers);
  });

  app.get("/api/notifications", (req, res) => {
    const userId = getUserId(req);
    const notifications = db.prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY timestamp DESC").all(userId);
    res.json(notifications);
  });

  app.post("/api/discussions", (req, res) => {
    const userId = getUserId(req);
    const { campaign_id, message } = req.body;
    db.prepare("INSERT INTO discussions (campaign_id, user_id, message) VALUES (?, ?, ?)").run(campaign_id, userId, message);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  // Socket.io connection
  io.on("connection", (socket) => {
    console.log("A user connected");
    socket.on("disconnect", () => {
      console.log("User disconnected");
    });
  });

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
