const path = require("path");
const dns = require("dns");
const bcrypt = require("bcryptjs");

dns.setServers(["8.8.8.8", "1.1.1.1"]);
dns.setDefaultResultOrder("ipv4first");

require("dotenv").config({
  path: path.resolve(__dirname, "../.env"),
});

const { connectDB } = require("./db");
const User = require("./models/User");

async function resetAdmin() {
  try {
    await connectDB();

    const email = String(process.env.ADMIN_EMAIL || "")
      .trim()
      .toLowerCase();

    const phone = String(process.env.ADMIN_PHONE || "").trim();
    const plainPassword = process.env.ADMIN_PASSWORD;
    const name = process.env.ADMIN_NAME || "Dream Space IT Admin";

    if (!email || !phone || !plainPassword) {
      throw new Error(
        "ADMIN_EMAIL, ADMIN_PHONE and ADMIN_PASSWORD must exist in backend/.env"
      );
    }

    console.log("MongoDB connected");

    // Remove old/conflicting admin account
    await User.deleteMany({
      $or: [{ email }, { phone }],
    });

    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    const admin = await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
      role: "admin",
      isActive: true,
    });

    // Verify password immediately
    const passwordOK = await bcrypt.compare(
      plainPassword,
      admin.password
    );

    console.log("-----------------------------------");
    console.log("ADMIN RESET SUCCESSFUL");
    console.log("Email:", admin.email);
    console.log("Role:", admin.role);
    console.log("Password verification:", passwordOK);
    console.log("-----------------------------------");

    process.exit(0);
  } catch (error) {
    console.error("ADMIN RESET FAILED");
    console.error(error);
    process.exit(1);
  }
}

resetAdmin();