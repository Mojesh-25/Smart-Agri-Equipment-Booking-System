// backend/controllers/driverController.js

const { validationResult } = require('express-validator');
const pool = require('../config/db');

const driverController = {

  /**
   * Get all drivers for logged-in owner
   */
  async getMyDrivers(req, res) {

    try {

      const [drivers] = await pool.query(

        `
        SELECT
          d.*,

          (
            SELECT COUNT(*)
            FROM bookings b
            WHERE b.driver_id = d.id
            AND b.status IN ('confirmed', 'completed')
          ) AS total_trips

        FROM drivers d

        WHERE d.owner_id = ?

        ORDER BY d.created_at DESC
        `,

        [req.user.id]
      );

      res.json({

        success: true,

        count: drivers.length,

        data: drivers
      });

    } catch (error) {

      console.error(
        'Get drivers error:',
        error
      );

      res.status(500).json({

        success: false,

        message:
          'Failed to fetch drivers'
      });
    }
  },

  /**
   * Add new driver
   */
  async create(req, res) {

    try {

      const errors = validationResult(req);

      if (!errors.isEmpty()) {

        return res.status(400).json({

          success: false,

          errors: errors.array()
        });
      }

      const {
        name,
        phone,
        experience_years,
        license_number
      } = req.body;

      const [result] = await pool.query(

        `
        INSERT INTO drivers
        (
          owner_id,
          name,
          phone,
          experience_years,
          license_number
        )

        VALUES (?, ?, ?, ?, ?)
        `,

        [
          req.user.id,
          name,
          phone,
          experience_years || 0,
          license_number || null
        ]
      );

      res.status(201).json({

        success: true,

        message:
          'Driver added successfully',

        data: {
          id: result.insertId
        }
      });

    } catch (error) {

      console.error(
        'Create driver error:',
        error
      );

      res.status(500).json({

        success: false,

        message:
          'Failed to add driver'
      });
    }
  },

  /**
   * Update driver
   */
  async update(req, res) {

    try {

      const {
        name,
        phone,
        experience_years,
        license_number,
        status
      } = req.body;

      // Verify ownership
      const [drivers] = await pool.query(

        `
        SELECT owner_id
        FROM drivers
        WHERE id = ?
        `,

        [req.params.id]
      );

      if (drivers.length === 0) {

        return res.status(404).json({

          success: false,

          message:
            'Driver not found'
        });
      }

      if (
        drivers[0].owner_id !== req.user.id &&
        req.user.role !== 'admin'
      ) {

        return res.status(403).json({

          success: false,

          message:
            'Not authorized'
        });
      }

      await pool.query(

        `
        UPDATE drivers SET

          name = COALESCE(?, name),
          phone = COALESCE(?, phone),
          experience_years = COALESCE(?, experience_years),
          license_number = COALESCE(?, license_number),
          status = COALESCE(?, status)

        WHERE id = ?
        `,

        [
          name,
          phone,
          experience_years,
          license_number,
          status,
          req.params.id
        ]
      );

      res.json({

        success: true,

        message:
          'Driver updated successfully'
      });

    } catch (error) {

      console.error(
        'Update driver error:',
        error
      );

      res.status(500).json({

        success: false,

        message:
          'Failed to update driver'
      });
    }
  },

  /**
   * Delete driver
   */
  async delete(req, res) {

    try {

      // Verify ownership
      const [drivers] = await pool.query(

        `
        SELECT owner_id
        FROM drivers
        WHERE id = ?
        `,

        [req.params.id]
      );

      if (drivers.length === 0) {

        return res.status(404).json({

          success: false,

          message:
            'Driver not found'
        });
      }

      if (
        drivers[0].owner_id !== req.user.id &&
        req.user.role !== 'admin'
      ) {

        return res.status(403).json({

          success: false,

          message:
            'Not authorized'
        });
      }

      await pool.query(

        `DELETE FROM drivers WHERE id = ?`,

        [req.params.id]
      );

      res.json({

        success: true,

        message:
          'Driver deleted successfully'
      });

    } catch (error) {

      console.error(
        'Delete driver error:',
        error
      );

      res.status(500).json({

        success: false,

        message:
          'Failed to delete driver'
      });
    }
  },

  /**
   * Get available drivers for equipment
   */
  async getAvailableDrivers(req, res) {

    try {

      const { equipmentId } = req.params;

      // Find equipment owner
      const [equipment] = await pool.query(

        `
        SELECT owner_id
        FROM equipment
        WHERE id = ?
        `,

        [equipmentId]
      );

      if (equipment.length === 0) {

        return res.status(404).json({

          success: false,

          message:
            'Equipment not found'
        });
      }

      // Available drivers
      const [drivers] = await pool.query(

        `
        SELECT
          id,
          name,
          phone,
          experience_years,
          status

        FROM drivers

        WHERE owner_id = ?
        AND status = 'available'
        `,

        [equipment[0].owner_id]
      );

      res.json({

        success: true,

        count: drivers.length,

        data: drivers
      });

    } catch (error) {

      console.error(
        'Get available drivers error:',
        error
      );

      res.status(500).json({

        success: false,

        message:
          'Failed to fetch drivers'
      });
    }
  }
};

module.exports = driverController;