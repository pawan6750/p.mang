const mysql = require("mysql2/promise");
require("dotenv").config();

const dbConfig = {
  host: process.env.MYSQLHOST || process.env.DB_HOST || "localhost",
  user: process.env.MYSQLUSER || process.env.DB_USER || "root",
  password: process.env.MYSQLPASSWORD || process.env.DB_PASSWORD || "",
  database: process.env.MYSQLDATABASE || process.env.DB_NAME || "railway",
  port: Number(process.env.MYSQLPORT || process.env.DB_PORT || 3306),

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

const pool = mysql.createPool(dbConfig);

// ✅ Show config (helps debugging in Railway logs)
console.log("✅ DB CONFIG:", {
  host: dbConfig.host,
  user: dbConfig.user,
  database: dbConfig.database,
  port: dbConfig.port,
});

// ✅ Test connection
pool
  .getConnection()
  .then((connection) => {
    console.log("✅ Connected to MySQL database successfully");
    connection.release();
  })
  .catch((err) => {
    console.error("❌ Database connection error FULL:", err);
  });

module.exports = pool;
