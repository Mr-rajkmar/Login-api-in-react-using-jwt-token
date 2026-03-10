const express = require("express");
const jwt = require("jsonwebtoken");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();

// 1. MIDDLEWARE SETUP
app.use(cors()); // Allows your React app (usually port 3000/5173) to talk to this API
app.use(bodyParser.json());

// 2. CONFIGURATION (In production, use an .env file)
const SECRET_KEY = "mysecretkey";

// Mock User Database
const user = {
  id: 1,
  username: "admin",
  password: "1234" // Note: Real apps should use hashed passwords (bcrypt)
};

// 3. JWT VERIFICATION MIDDLEWARE
// This function checks if the token sent from React is valid
const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Gets token from "Bearer <token>"

  if (!token) {
    return res.status(403).json({ message: "Access denied. No token provided." });
  }

  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) {
      return res.status(401).json({ message: "Invalid or expired token." });
    }
    req.user = decoded; // Attach user info (id, username) to the request object
    next(); // Move to the next function
  });
};

// 4. PUBLIC ROUTE: Login
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (username === user.username && password === user.password) {
    // Generate Token
    const token = jwt.sign(
      { id: user.id, username: user.username },
      SECRET_KEY,
      { expiresIn: "1h" }
    );

    res.json({
      message: "Login successful",
      token: token
    });
  } else {
    res.status(401).json({ message: "Invalid credentials" });
  }
});

// 5. PROTECTED ROUTE: Profile
// This route can only be accessed if a valid JWT is sent in the header
app.get("/profile", verifyToken, (req, res) => {
  res.json({
    message: "This is a protected route",
    userData: req.user // This comes from the verifyToken middleware
  });
});

// 6. START SERVER
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});