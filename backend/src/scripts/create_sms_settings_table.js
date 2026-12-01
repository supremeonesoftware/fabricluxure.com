require("dotenv").config();
const ConnectDB = require("../config/db");

async function run() {
  try {
    console.log("Creating sms_settings table...");
    await ConnectDB.query(`
      CREATE TABLE IF NOT EXISTS sms_settings (
        id INT PRIMARY KEY,
        provider VARCHAR(30) NOT NULL DEFAULT 'MSG91',
        auth_key VARCHAR(255) DEFAULT NULL,
        template_id VARCHAR(100) DEFAULT NULL,
        sender_id VARCHAR(20) DEFAULT NULL,
        otp_variable VARCHAR(50) NOT NULL DEFAULT 'otp',
        is_enabled TINYINT(1) NOT NULL DEFAULT 0,
        updated_by INT DEFAULT NULL,
        updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    await ConnectDB.query("INSERT IGNORE INTO sms_settings (id) VALUES (1)");
    console.log("✓ sms_settings table ready");
    process.exit(0);
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
}

run();
