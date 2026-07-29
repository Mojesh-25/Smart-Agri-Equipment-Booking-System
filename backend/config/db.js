const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'smart_agri',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Safe test connection
(async () => {
  try {
    const conn = await pool.getConnection();
    console.log('✅ MySQL Connected Successfully');
    conn.release();
  } catch (err) {
    console.error('❌ DB Connection Failed:', err.message);
  }
})();

module.exports = pool;