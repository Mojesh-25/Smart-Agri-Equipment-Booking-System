// backend/controllers/equipmentController.js

const { validationResult } = require('express-validator');
const pool = require('../config/db');

const equipmentController = {

  /**
   * Get all equipment
   */
  async getAll(req, res) {

    try {

      const { type, lat, lng, radius } = req.query;

      let query = `
        SELECT
          e.*,
          u.name AS owner_name,

          (
            SELECT COUNT(*)
            FROM bookings b
            WHERE b.equipment_id = e.id
            AND b.status = 'confirmed'
          ) AS total_bookings

        FROM equipment e

        JOIN users u
        ON e.owner_id = u.id

        WHERE e.is_available = TRUE
      `;

      const params = [];

      // Filter by equipment type
      if (type) {

        query += ` AND e.type = ?`;
        params.push(type);
      }

      /**
       * Location-based search
       */
      if (lat && lng) {

        query = `
          SELECT
            e.*,
            u.name AS owner_name,

            (
              6371 *
              acos(
                cos(radians(?)) *
                cos(radians(e.latitude)) *
                cos(radians(e.longitude) - radians(?)) +
                sin(radians(?)) *
                sin(radians(e.latitude))
              )
            ) AS distance,

            (
              SELECT COUNT(*)
              FROM bookings b
              WHERE b.equipment_id = e.id
              AND b.status = 'confirmed'
            ) AS total_bookings

          FROM equipment e

          JOIN users u
          ON e.owner_id = u.id

          WHERE e.is_available = TRUE
        `;

        params.unshift(lat, lng, lat);

        if (type) {

          query += ` AND e.type = ?`;
          params.push(type);
        }

        if (radius) {

          query += ` HAVING distance <= ?`;
          params.push(parseFloat(radius));
        }

        query += ` ORDER BY distance ASC`;

      } else {

        query += ` ORDER BY e.created_at DESC`;
      }

      const [equipment] =
        await pool.query(query, params);

      res.json({

        success: true,

        count: equipment.length,

        data: equipment
      });

    } catch (error) {

      console.error(
        'Get equipment error:',
        error
      );

      res.status(500).json({

        success: false,

        message:
          'Failed to fetch equipment'
      });
    }
  },

  /**
   * Get equipment by ID
   */
  async getById(req, res) {

    try {

      const [equipment] = await pool.query(

        `
        SELECT
          e.*,
          u.name AS owner_name,
          u.phone AS owner_phone

        FROM equipment e

        JOIN users u
        ON e.owner_id = u.id

        WHERE e.id = ?
        `,

        [req.params.id]
      );

      if (equipment.length === 0) {

        return res.status(404).json({

          success: false,

          message: 'Equipment not found'
        });
      }

      // Available drivers
      const [drivers] = await pool.query(

        `
        SELECT
          id,
          name,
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

        data: {

          ...equipment[0],

          availableDrivers: drivers
        }
      });

    } catch (error) {

      console.error(
        'Get equipment error:',
        error
      );

      res.status(500).json({

        success: false,

        message:
          'Failed to fetch equipment'
      });
    }
  },

  /**
   * Create equipment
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
        type,
        description,
        base_price,
        latitude,
        longitude,
        speed_per_acre,
        image_url
      } = req.body;

      const [result] = await pool.query(

        `
        INSERT INTO equipment
        (
          owner_id,
          name,
          type,
          description,
          base_price,
          latitude,
          longitude,
          speed_per_acre,
          image_url
        )

        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,

        [
          req.user.id,
          name,
          type,
          description,
          base_price,
          latitude,
          longitude,
          speed_per_acre,
          image_url || null
        ]
      );

      res.status(201).json({

        success: true,

        message:
          'Equipment added successfully',

        data: {
          id: result.insertId
        }
      });

    } catch (error) {

      console.error(
        'Create equipment error:',
        error
      );

      res.status(500).json({

        success: false,

        message:
          'Failed to add equipment'
      });
    }
  },

  /**
   * Update equipment
   */
  async update(req, res) {

    try {

      const {
        name,
        type,
        description,
        base_price,
        latitude,
        longitude,
        speed_per_acre,
        image_url,
        is_available
      } = req.body;

      // Verify ownership
      const [equipment] = await pool.query(

        `SELECT owner_id
         FROM equipment
         WHERE id = ?`,

        [req.params.id]
      );

      if (equipment.length === 0) {

        return res.status(404).json({

          success: false,

          message:
            'Equipment not found'
        });
      }

      if (
        equipment[0].owner_id !== req.user.id &&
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
        UPDATE equipment SET

          name = COALESCE(?, name),
          type = COALESCE(?, type),
          description = COALESCE(?, description),
          base_price = COALESCE(?, base_price),
          latitude = COALESCE(?, latitude),
          longitude = COALESCE(?, longitude),
          speed_per_acre = COALESCE(?, speed_per_acre),
          image_url = COALESCE(?, image_url),
          is_available = COALESCE(?, is_available)

        WHERE id = ?
        `,

        [
          name,
          type,
          description,
          base_price,
          latitude,
          longitude,
          speed_per_acre,
          image_url,
          is_available,
          req.params.id
        ]
      );

      res.json({

        success: true,

        message:
          'Equipment updated successfully'
      });

    } catch (error) {

      console.error(
        'Update equipment error:',
        error
      );

      res.status(500).json({

        success: false,

        message:
          'Failed to update equipment'
      });
    }
  },

  /**
   * Delete equipment
   */
  async delete(req, res) {

    try {

      const [equipment] = await pool.query(

        `
        SELECT owner_id
        FROM equipment
        WHERE id = ?
        `,

        [req.params.id]
      );

      if (equipment.length === 0) {

        return res.status(404).json({

          success: false,

          message:
            'Equipment not found'
        });
      }

      if (
        equipment[0].owner_id !== req.user.id &&
        req.user.role !== 'admin'
      ) {

        return res.status(403).json({

          success: false,

          message:
            'Not authorized'
        });
      }

      await pool.query(

        `DELETE FROM equipment WHERE id = ?`,

        [req.params.id]
      );

      res.json({

        success: true,

        message:
          'Equipment deleted successfully'
      });

    } catch (error) {

      console.error(
        'Delete equipment error:',
        error
      );

      res.status(500).json({

        success: false,

        message:
          'Failed to delete equipment'
      });
    }
  },

  /**
   * Owner equipment dashboard
   */
  async getMyEquipment(req, res) {

    try {

      const [equipment] = await pool.query(

        `
        SELECT
          e.*,

          (
            SELECT COUNT(*)
            FROM bookings b
            WHERE b.equipment_id = e.id
            AND b.status = 'confirmed'
          ) AS total_bookings,

          (
            SELECT SUM(total_price)
            FROM bookings b
            WHERE b.equipment_id = e.id
            AND b.status IN ('confirmed', 'completed')
          ) AS total_revenue

        FROM equipment e

        WHERE e.owner_id = ?

        ORDER BY e.created_at DESC
        `,

        [req.user.id]
      );

      res.json({

        success: true,

        count: equipment.length,

        data: equipment
      });

    } catch (error) {

      console.error(
        'Get owner equipment error:',
        error
      );

      res.status(500).json({

        success: false,

        message:
          'Failed to fetch equipment'
      });
    }
  }
};

module.exports = equipmentController;