// utils/sendEmail.js
require("dotenv").config({ path: __dirname + '/../.env' });
const nodemailer = require("nodemailer");

const emailUser = process.env.EMAIL_USER;
const emailPass = process.env.EMAIL_PASS;

if (!emailUser || !emailPass) {
  throw new Error(
    "Missing EMAIL_USER or EMAIL_PASS environment variables for email transport."
  );
}

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: emailUser,
    pass: emailPass,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

transporter
  .verify()
  .then(() => {
    console.log("Email transporter verified and ready to send messages.");
  })
  .catch((err) => {
    console.error("Email transporter configuration error:", err);
  });

const sendEmail = async (to, subject, html) => {
  await transporter.sendMail({
    from: `"B2B Portal" <${emailUser}>`,
    to,
    subject,
    html,
    text: html.replace(/<br\s*\/?>/gi, "\n"),
  });
};

module.exports = sendEmail;