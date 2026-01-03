const User = require("../models/login");
const Investor = require("../models/investor");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// COOKIE OPTIONS
const cookieOptions = {
  httpOnly: true,
  secure: true, // set false only for localhost without https
  sameSite: "None",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

// REGISTER
const register = async (req, res) => {
  const { investorId, username, password, role } = req.body;

  if (!username || !password)
    return res.status(400).json({ message: "username and password are required" });

  try {
    const exists = await User.findOne({ username });
    if (exists)
      return res.status(400).json({ error: "Username already exists" });

    const hashed = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      username,
      password: hashed,
      role,
      investorId: investorId || null,
    });

    res.status(201).json({
      message: "User registered successfully",
      user: newUser,
    });
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

// LOGIN
const login = async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await User.findOne({ username });
    if (!user) return res.status(404).json({ message: "User not found" });

    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return res.status(400).json({ message: "Invalid username or password" });


    // Prepare final user object
    let finalUser = {
      id: user._id,
      username: user.username,
      role: user.role,
      investorId: user.investorId,
    };

    // Add Name for Investor
    if (user.role === "Investor") {
      const investor = await Investor.findById(user.investorId);
      finalUser.name = investor ? investor.name : "Investor";
      finalUser.permissions = ['view_own_investments'];
    }

    // Add Name for Admin
    if (user.role === "Admin"){
        finalUser.name = "Admin";
        finalUser.permissions = ['manage_investors', 'create_investments', 'view_reports'];
    } 
    if (user.role === "SuperAdmin"){
         finalUser.name = "Super Admin";
         finalUser.permissions = ['all'];
    }
        // Create JWT
    const token = jwt.sign(
      { id: user._id, role: user.role, investorId: user.investorId },
      process.env.SECRET_KEY,
      { expiresIn: "7d" }
    );


    // Set Cookie
    res.cookie("token", token, cookieOptions).json({ message: "Login successful", success: true, user: finalUser });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// LOGOUT
const logOut = (req, res) => {
  res.clearCookie("token", { ...cookieOptions, maxAge: 0 }).json({ message: "Logged out" });
};

// CHECK LOGIN (Protected Route)

const check = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    let finalUser = {
      id: user._id,
      username: user.username,
      role: user.role,
      investorId: user.investorId || null,
      name: "",
      permissions: [],
    };

    if (user.role === "Investor") {
      const investor = await Investor.findById(user.investorId);
      finalUser.name = investor ? investor.name : "Investor";
      finalUser.permissions = ["view_own_investments"];
    } else if (user.role === "Admin") {
      finalUser.name = "Admin";
      finalUser.permissions = ["manage_investors", "create_investments", "view_reports"];
    } else if (user.role === "SuperAdmin") {
      finalUser.name = "Super Admin";
      finalUser.permissions = ["all"];
    }

    res.json(finalUser);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET ALL USERS
const getAllUser = async (req, res) => {
  const users = await User.find().populate("investorId", "name");
  res.json(users);
};

// DELETE USER
const deleteUser = async (req, res) => {
  try {
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted)
      return res.status(404).json({ message: "User not found" });

    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: "Invalid user ID", error });
  }
};

module.exports = {
  register,
  login,
  logOut,
  check,
  getAllUser,
  deleteUser,
};
