require("dotenv").config();
const ConnectDB = require("../config/db");

// Accounts created through the signup form were saved with is_registered = 0,
// so password login treated them as guest-checkout accounts. Guest checkout never
// verifies a signup OTP, so an account whose email has a verified signup OTP is a
// real registration.
async function run() {
  try {
    const [result] = await ConnectDB.query(`
      UPDATE users u
      SET u.is_registered = 1
      WHERE u.is_registered = 0
        AND EXISTS (SELECT 1 FROM email_otp o WHERE o.email = u.email AND o.purpose = 'signup' AND o.verified = 1)
    `);
    console.log(`✓ Marked ${result.affectedRows} signed-up account(s) as registered`);
    process.exit(0);
  } catch (error) {
    console.error("Fix failed:", error);
    process.exit(1);
  }
}

run();
