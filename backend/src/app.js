import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import { withConnection } from "./db.js";

const SECRET = "super_secret_key";

const app = express();
const port = 3000;

// --- CONFIG ---
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true
  })
);


// --- Crear usuaris ràpidament ---
app.post("/users", async (req, res) => {
  const { name, password, role } = req.body;

  if (!name || !password) {
    return res.status(400).json({ error: "Falten dades" });
  }

  try {
    const hashed = await bcrypt.hash(password, 10);

    const id = await withConnection(async (conn) => {
      const [result] = await conn.query(
        "INSERT INTO usuari (name, password, role) VALUES (?, ?, ?)",
        [name, hashed, role || "user"]
      );
      return result.insertId;
    });

    res.json({ message: "Usuari creat", id });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      res.status(409).json({ error: "L'usuari ja existeix" });
    } else {
      console.error(err);
      res.status(500).json({ error: "Error del servidor" });
    }
  }
});



// ----------- LOGIN -----------
app.post("/login", async (req, res) => {
  const { name, password } = req.body;

  const user = await withConnection(async (conn) => {
    const [rows] = await conn.query(
      "SELECT * FROM usuari WHERE name = ?",
      [name]
    );
    return rows[0];
  });

  if (!user) return res.status(401).json({ error: "Usuari no trobat" });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(403).json({ error: "Contrasenya incorrecta" });

  const token = jwt.sign(
    { id: user.id, name: user.name, role: user.role },
    SECRET,
    { expiresIn: "2h" }
  );

  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax"
  });

  res.json({ message: "Sessió iniciada" });
});

// ----------- MIDDLEWARE TOKEN -----------
function verifyToken(req, res, next) {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ error: "No autenticat" });

  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(403).json({ error: "Token invàlid" });
  }
}

// ----------- PRODUCTES -----------
app.get("/productes", verifyToken, async (req, res) => {
  const productes = await withConnection(async (conn) => {
    const [rows] = await conn.query("SELECT * FROM producte");
    return rows;
  });

  res.json(productes);
});

// ----------- CREAR REVIEW -----------
app.post("/reviews", verifyToken, async (req, res) => {
  const { producte_id, coment, rating, reccomend } = req.body;

  const userId = req.user.id;

  const result = await withConnection(async (conn) => {
    const [r] = await conn.query(
      "INSERT INTO review (usuari_id, producte_id, coment, rating, reccomend) VALUES (?, ?, ?, ?, ?)",
      [userId, producte_id, coment, rating, reccomend]
    );
    return r.insertId;
  });

  res.json({ message: "Review creada", id: result });
});

// ----------- LOGOUT -----------
app.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Sessió tancada" });
});

// ----------- Reseñes -----------

// GET /productes/:id/reviews
app.get("/productes/:id/reviews", async (req, res) => {
  const producte_id = req.params.id;

  const [rows] = await withConnection(conn =>
    conn.execute(
      `SELECT r.coment, r.rating, r.reccomend, u.name AS usuari 
       FROM review r 
       JOIN usuari u ON r.usuari_id = u.id
       WHERE r.producte_id = ?`,
      [producte_id]
    )
  );

  res.json(rows);
});

app.listen(port, () => {
  console.log(`Backend actiu a http://localhost:${port}`);
});
