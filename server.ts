import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";

const db = new Database("medsaude.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    cpf TEXT NOT NULL UNIQUE,
    birth_date TEXT,
    phone TEXT,
    email TEXT,
    plan_type TEXT,
    plan_value REAL DEFAULT 0,
    status TEXT DEFAULT 'Lead',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Migration: Add plan_value if it doesn't exist
try {
  db.exec("ALTER TABLE customers ADD COLUMN plan_value REAL DEFAULT 0");
} catch (e) {
  // Column already exists
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/customers", (req, res) => {
    try {
      const customers = db.prepare("SELECT * FROM customers ORDER BY created_at DESC").all();
      res.json(customers);
    } catch (error) {
      res.status(500).json({ error: "Erro ao buscar clientes" });
    }
  });

  app.get("/api/stats", (req, res) => {
    try {
      const now = new Date();
      const today = now.toISOString().split('T')[0];
      const month = today.substring(0, 7);
      const year = today.substring(0, 4);

      const stats = {
        daily: db.prepare(`
          SELECT COUNT(*) as count, SUM(plan_value) as total 
          FROM customers 
          WHERE status = 'Fechado' AND date(created_at) = ?
        `).get(today),
        monthly: db.prepare(`
          SELECT COUNT(*) as count, SUM(plan_value) as total 
          FROM customers 
          WHERE status = 'Fechado' AND strftime('%Y-%m', created_at) = ?
        `).get(month),
        yearly: db.prepare(`
          SELECT COUNT(*) as count, SUM(plan_value) as total 
          FROM customers 
          WHERE status = 'Fechado' AND strftime('%Y', created_at) = ?
        `).get(year),
        byPlan: db.prepare(`
          SELECT plan_type, COUNT(*) as count, SUM(plan_value) as total 
          FROM customers 
          WHERE status = 'Fechado' 
          GROUP BY plan_type
        `).all()
      };

      res.json(stats);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro ao buscar estatísticas" });
    }
  });

  app.post("/api/customers", (req, res) => {
    const { name, cpf, birth_date, phone, email, plan_type, plan_value, status } = req.body;
    try {
      const info = db.prepare(`
        INSERT INTO customers (name, cpf, birth_date, phone, email, plan_type, plan_value, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(name, cpf, birth_date, phone, email, plan_type, plan_value || 0, status || 'Lead');
      res.status(201).json({ id: info.lastInsertRowid });
    } catch (error: any) {
      if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        res.status(400).json({ error: "CPF já cadastrado" });
      } else {
        res.status(500).json({ error: "Erro ao cadastrar cliente" });
      }
    }
  });

  app.put("/api/customers/:id", (req, res) => {
    const { id } = req.params;
    const { name, cpf, birth_date, phone, email, plan_type, plan_value, status } = req.body;
    try {
      db.prepare(`
        UPDATE customers 
        SET name = ?, cpf = ?, birth_date = ?, phone = ?, email = ?, plan_type = ?, plan_value = ?, status = ?
        WHERE id = ?
      `).run(name, cpf, birth_date, phone, email, plan_type, plan_value || 0, status, id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Erro ao atualizar cliente" });
    }
  });

  app.delete("/api/customers/:id", (req, res) => {
    const { id } = req.params;
    try {
      db.prepare("DELETE FROM customers WHERE id = ?").run(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Erro ao excluir cliente" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
