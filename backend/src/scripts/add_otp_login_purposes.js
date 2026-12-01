require("dotenv").config();
const ConnectDB = require("../config/db");

async function run() {
  try {
    // Email OTP can now be used to sign in
    await ConnectDB.query(
      "ALTER TABLE email_otp MODIFY purpose ENUM('signup','forgot_password','change_email','login') NOT NULL DEFAULT 'signup'"
    );
    console.log("✓ email_otp.purpose supports 'login'");

    // SMS OTP is used both to sign in and to verify the mobile number at signup
    const [columns] = await ConnectDB.query("SHOW COLUMNS FROM sms_otp");
    if (!columns.some((c) => c.Field === "purpose")) {
      await ConnectDB.query("ALTER TABLE sms_otp ADD COLUMN purpose ENUM('login','signup') NOT NULL DEFAULT 'login' AFTER otp_hash");
      console.log("✓ Added sms_otp.purpose");
    }

    process.exit(0);
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
}

run();
