import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = "smart-food-coach-secret-key-123";

// In-memory storage
const users: any[] = [];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(cookieParser());

  // Auth Middleware
  const authenticateToken = (req: any, res: any, next: any) => {
    const token = req.cookies.token;
    if (!token) return res.status(401).json({ error: "Unauthorized" });

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.status(403).json({ error: "Forbidden" });
      req.user = user;
      next();
    });
  };

  // --- AUTH ROUTES ---

  app.post("/api/signup", async (req, res) => {
    const { name, email, password, age, gender, weight, height, goal } = req.body;
    
    if (users.find(u => u.email === email)) {
      return res.status(400).json({ error: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      id: Date.now().toString(),
      name,
      email,
      password: hashedPassword,
      age: Number(age),
      gender,
      weight: Number(weight),
      height: Number(height),
      goal,
      createdAt: new Date()
    };

    users.push(newUser);
    
    const token = jwt.sign({ id: newUser.id, email: newUser.email }, JWT_SECRET, { expiresIn: '24h' });
    res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });
    
    const { password: _, ...userWithoutPassword } = newUser;
    res.status(201).json(userWithoutPassword);
  });

  app.post("/api/login", async (req, res) => {
    const { email, password } = req.body;
    const user = users.find(u => u.email === email);

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '24h' });
    res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });
    
    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  });

  app.post("/api/logout", (req, res) => {
    res.clearCookie('token');
    res.json({ message: "Logged out" });
  });

  // --- USER ROUTES ---

  app.get("/api/user", authenticateToken, (req: any, res) => {
    const user = users.find(u => u.id === req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    
    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  });

  app.put("/api/user", authenticateToken, (req: any, res) => {
    const index = users.findIndex(u => u.id === req.user.id);
    if (index === -1) return res.status(404).json({ error: "User not found" });

    const updatedUser = { ...users[index], ...req.body };
    // Don't allow updating sensitive fields via this endpoint for now
    delete updatedUser.password;
    delete updatedUser.id;
    delete updatedUser.email;

    users[index] = { ...users[index], ...updatedUser };
    
    const { password: _, ...userWithoutPassword } = users[index];
    res.json(userWithoutPassword);
  });

  // --- FEATURE ROUTES ---

  app.post("/api/meal-plan", authenticateToken, (req, res) => {
    const { food, goal, allergies, dietType } = req.body;
    
    // Logic for meal planning
    const isWeightLoss = goal === "Weight Loss";
    const isWeightGain = goal === "Muscle Gain" || goal === "Weight Gain";
    
    const mealSuggestions = {
      breakfast: isWeightLoss ? "Egg white omelet with spinach" : isWeightGain ? "Oatmeal with protein powder, nuts, and banana" : "Greek yogurt with berries and granola",
      lunch: isWeightLoss ? "Grilled chicken salad with balsamic vinaigrette" : isWeightGain ? "Brown rice, grilled salmon, and sweet potato" : "Quinoa bowl with roasted vegetables",
      dinner: isWeightLoss ? "Steamed fish with broccoli and lemon" : isWeightGain ? "Lean steak with mashed potatoes and asparagus" : "Lentil soup with whole grain bread",
      snacks: isWeightLoss ? "Apple slices or a handful of almonds" : isWeightGain ? "Protein shake or peanut butter on rice cakes" : "Hummus with carrot sticks"
    };

    // Nutrition estimation logic
    let calories = 2000;
    if (isWeightLoss) calories = 1500;
    if (isWeightGain) calories = 2800;

    const macros = {
      protein: isWeightGain ? 180 : 120,
      carbs: isWeightLoss ? 150 : 300,
      fat: 60
    };

    res.json({
      mealSuggestions,
      nutrition: { calories, macros },
      warnings: allergies ? `Avoid ingredients containing: ${allergies}` : null
    });
  });

  app.get("/api/workout", authenticateToken, (req: any, res) => {
    const user = users.find(u => u.id === req.user.id);
    const goal = user?.goal || "Healthy Living";

    let workout: any = {};

    if (goal === "Weight Loss") {
      workout = {
        type: "Cardio + Light Strength",
        duration: "45-60 mins",
        exercises: [
          "30 mins Brisk Walking/Jogging",
          "3 sets of 15 Bodyweight Squats",
          "3 sets of 12 Push-ups",
          "3 sets of 30s Plank",
          "10 mins Stretching"
        ]
      };
    } else if (goal === "Muscle Gain" || goal === "Weight Gain") {
      workout = {
        type: "Strength Training Split",
        duration: "60-75 mins",
        exercises: [
          "Bench Press: 4 sets of 8-10 reps",
          "Deadlifts: 3 sets of 5 reps",
          "Squats: 4 sets of 8-10 reps",
          "Overhead Press: 3 sets of 10 reps",
          "Pull-ups: 3 sets to failure"
        ]
      };
    } else {
      workout = {
        type: "Balanced Fitness",
        duration: "45 mins",
        exercises: [
          "15 mins HIIT Cardio",
          "3 sets of 12 Dumbbell Rows",
          "3 sets of 15 Lunges",
          "3 sets of 15 Crunches",
          "10 mins Yoga/Cool down"
        ]
      };
    }

    res.json(workout);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
