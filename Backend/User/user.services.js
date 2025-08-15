const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('./user.model');
const Res = require('../utils/response');

// Hash the password asd
const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

// Compare entered password with hashed password
const comparePassword = async (enteredPassword, hashedPassword) => {
  return await bcrypt.compare(enteredPassword, hashedPassword);
};

// Register a user
const registerUser = async (req, res) => {
  try {
    const { first_name, last_name, email, phone, password } = req.body;

    const userExists = await User.findOne({ $or: [{ email }, { phone }] });

    if (userExists) {
      return res.status(400).json(Res.error('User already exists'));
    }

    const hashedPassword = await hashPassword(password);
    const user = new User({
      first_name,
      last_name,
      email,
      phone,
      password: hashedPassword,
    });

    await user.save();
    return res.status(201).json(Res.success('User created successfully', user));
  } catch (error) {
    console.error('Error registering user:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};

// Login a user
const loginUser = async (req, res) => {
  try {
    const { phone, password } = req.body;

    const user = await User.findOne({ phone });

    if (!user) {
      return res.status(401).json(Res.error('Invalid phone or password'));
    }

    const isMatch = await comparePassword(password, user.password);

    if (!isMatch) {
      return res.status(401).json(Res.error('Invalid phone or password'));
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: '1d',
    });

    return res.json(Res.success('Login successful', { token }));
  } catch (error) {
    console.error('Error logging in user:', error);
    return res.status(500).json(Res.error('Internal server error', error.message));
  }
};

// Get all users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find();
    return res.status(200).json(Res.success('Users retrieved successfully', users));
  } catch (error) {
    console.error('Error retrieving users:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};

// Get a user by ID
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json(Res.error('User not found'));
    }

    return res.status(200).json(Res.success('User retrieved successfully', user));
  } catch (error) {
    console.error('Error retrieving user:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};

// Update a user by ID
const updateUser = async (req, res) => {
  try {
    const { first_name, last_name, email, phone, password } = req.body;

    const hashedPassword = password ? await hashPassword(password) : undefined;

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      {
        first_name,
        last_name,
        email,
        phone,
        ...(hashedPassword && { password: hashedPassword }),
      },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json(Res.error('User not found'));
    }

    return res.status(200).json(Res.success('User updated successfully', updatedUser));
  } catch (error) {
    console.error('Error updating user:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};

// Delete a user by ID
const deleteUser = async (req, res) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);

    if (!deletedUser) {
      return res.status(404).json(Res.error('User not found'));
    }

    return res.status(200).json(Res.success('User deleted successfully', deletedUser));
  } catch (error) {
    console.error('Error deleting user:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};

module.exports = {
  registerUser,
  loginUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
};