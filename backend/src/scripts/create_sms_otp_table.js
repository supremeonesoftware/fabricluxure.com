require("dotenv").config();
const ConnectDB = require("../config/db");

async function run() {
  try {
    console.log("Creating sms_otp table...");
    await ConnectDB.query(`
      CREATE TABLE IF NOT EXISTS sms_otp (
        otp_id INT AUTO_INCREMENT PRIMARY KEY,
        mobile VARCHAR(15) NOT NULL,
        otp_hash VARCHAR(255) NOT NULL,
        verified TINYINT(1) NOT NULL DEFAULT 0,
        expires_at DATETIME NOT NULL,
        attempts INT NOT NULL DEFAULT 0,
        created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
        KEY idx_mobile (mobile)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log("✓ sms_otp table ready");

    // Users who sign up by SMS have no email until they add one in their profile
    await ConnectDB.query("ALTER TABLE users MODIFY email VARCHAR(255) NULL");
    console.log("✓ users.email is now nullable");

    process.exit(0);
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
}

run();
