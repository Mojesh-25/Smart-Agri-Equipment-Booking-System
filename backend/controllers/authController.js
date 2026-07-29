// backend/controllers/authController.js

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');

const pool = require('../config/db');

const authController = {

  /**
   * Register User
   */
  async register(req, res) {

    try {

      // Validation errors
      const errors = validationResult(req);

      if (!errors.isEmpty()) {

        return res.status(400).json({
          success: false,
          errors: errors.array()
        });
      }

      const {
        name,
        email,
        password,
        role,
        phone,
        latitude,
        longitude
      } = req.body;

      // Check existing email
      const [existingUsers] = await pool.query(

        `SELECT id
         FROM users
         WHERE email = ?`,

        [email]
      );

      if (existingUsers.length > 0) {

        return res.status(400).json({
          success: false,
          message: 'Email already registered'
        });
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);

      const hashedPassword =
        await bcrypt.hash(password, salt);

      // Create user
      const [result] = await pool.query(

        `INSERT INTO users
        (
          name,
          email,
          password,
          role,
          phone,
          latitude,
          longitude
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)`,

        [
          name,
          email,
          hashedPassword,
          role || 'farmer',
          phone || null,
          latitude || null,
          longitude || null
        ]
      );

      // Create farmer stats
      if (!role || role === 'farmer') {

        await pool.query(

          `INSERT INTO farmer_stats (user_id)
           VALUES (?)`,

          [result.insertId]
        );
      }

      // Generate JWT
      const token = jwt.sign(

        {
          userId: result.insertId
        },

        process.env.JWT_SECRET,

        {
          expiresIn:
            process.env.JWT_EXPIRES_IN
        }
      );

      res.status(201).json({

        success: true,

        message: 'Registration successful',

        data: {

          token,

          user: {

            id: result.insertId,

            name,

            email,

            role: role || 'farmer'
          }
        }
      });

    } catch (error) {

      console.error(
        'Registration error:',
        error
      );

      res.status(500).json({

        success: false,

        message: 'Registration failed'
      });
    }
  },

  /**
   * Login User
   */
  async login(req, res) {

    try {

      const errors = validationResult(req);

      if (!errors.isEmpty()) {

        return res.status(400).json({
          success: false,
          errors: errors.array()
        });
      }

      const { email, password } = req.body;

      // Find user
      const [users] = await pool.query(

        `SELECT *
         FROM users
         WHERE email = ?`,

        [email]
      );

      if (users.length === 0) {

        return res.status(401).json({

          success: false,

          message: 'Invalid credentials'
        });
      }

      const user = users[0];

      // Verify password
      const isValidPassword =
        await bcrypt.compare(
          password,
          user.password
        );

      if (!isValidPassword) {

        return res.status(401).json({

          success: false,

          message: 'Invalid credentials'
        });
      }

      // Generate token
      const token = jwt.sign(

        {
          userId: user.id
        },

        process.env.JWT_SECRET,

        {
          expiresIn:
            process.env.JWT_EXPIRES_IN
        }
      );

      res.json({

        success: true,

        message: 'Login successful',

        data: {

          token,

          user: {

            id: user.id,

            name: user.name,

            email: user.email,

            role: user.role
          }
        }
      });

    } catch (error) {

      console.error(
        'Login error:',
        error
      );

      res.status(500).json({

        success: false,

        message: 'Login failed'
      });
    }
  },

  /**
   * Get current user
   */
  async getMe(req, res) {

    try {

      const [users] = await pool.query(

        `SELECT
            id,
            name,
            email,
            role,
            phone,
            latitude,
            longitude

         FROM users
         WHERE id = ?`,

        [req.user.id]
      );

      if (users.length === 0) {

        return res.status(404).json({

          success: false,

          message: 'User not found'
        });
      }

      res.json({

        success: true,

        data: users[0]
      });

    } catch (error) {

      console.error(
        'Get profile error:',
        error
      );

      res.status(500).json({

        success: false,

        message: 'Failed to get profile'
      });
    }
  },

  /**
   * Update profile
   */
  async updateProfile(req, res) {

    try {

      const {
        name,
        phone,
        latitude,
        longitude
      } = req.body;

      await pool.query(

        `UPDATE users
         SET
            name = ?,
            phone = ?,
            latitude = ?,
            longitude = ?
         WHERE id = ?`,

        [
          name,
          phone,
          latitude,
          longitude,
          req.user.id
        ]
      );

      res.json({

        success: true,

        message:
          'Profile updated successfully'
      });

    } catch (error) {

      console.error(
        'Update profile error:',
        error
      );

      res.status(500).json({

        success: false,

        message:
          'Failed to update profile'
      });
    }
  }
};

module.exports = authController;