const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('./admin.model');
const Res = require('../utils/response'); // Assuming you have a response utility

// Hash the password
const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

// Compare entered password with hashed password
const comparePassword = async (enteredPassword, hashedPassword) => {
  return await bcrypt.compare(enteredPassword, hashedPassword);
};

// Register a user
const registerAdmin = async (req, res) => {
  try {
    const { username, password } = req.body;
    const adminExists = await Admin.findOne({ username });

    if (adminExists) {
      return res.status(400).json(Res.error('admin already exists'));
    }

    const hashedPassword = await hashPassword(password);
    const admin = new Admin({ username, password: hashedPassword });

    await admin.save();
    
    return res.status(201).json(Res.success('admin created successfully', admin));
  } catch (error) {
    console.error('Error registering admin:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};

// Login a admin
const loginAdmin = async (req, res) => {
  try {
    const { username, password } = req.body;
    const admin = await Admin.findOne({ username });

    if (!admin) {
      return res.status(401).json(Res.error('Invalid username or password'));
    }


    const isMatch = await comparePassword(password, admin.password);

    if (!isMatch) {
      return res.status(401).json(Res.error('Invalid username or password'));
    }

    const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET);
    return res.json(Res.success('Login successful', { token }));
  } catch (error) {
    console.error('Error logging in user:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};

module.exports = {
  hashPassword,
  comparePassword,
  registerAdmin,
  loginAdmin,
};