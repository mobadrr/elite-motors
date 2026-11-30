const nodemailer = require("nodemailer");

class Email {
  constructor(user, url) {
    this.to = user.email;
    this.name = user.name;
    this.url = url;
    this.from = process.env.EMAIL_FROM;
  }

  newTransport() {
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT),
      secure: false,
      auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD,
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });
  }

  async send(subject, message) {
    const mailOptions = {
      from: this.from,
      to: this.to,
      subject,
      text: message,
      html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h2>Reset Your Elite Motors Password</h2>
        <p>Hello ${this.name},</p>
        <p>We received a request to reset your Elite Motors account password.</p>
        <p>Click the button below to reset your password:</p>
        <a
          href="${this.url}"
          style="
            display: inline-block;
            padding: 12px 24px;
            background-color: #242729;
            color: #ffffff;
            text-decoration: none;
            border-radius: 4px;
          "
        >
          Reset Password
        </a>
        <p>This link is valid for 10 minutes.</p>
        <p>If you did not request a password reset, please ignore this email.</p>
        <p>Elite Motors Team</p>
      </div>
    `,
    };

    await this.newTransport().sendMail(mailOptions);
  }

  async sendPasswordReset() {
    await this.send(
      "Reset Your Elite Motors Password",
      `Hello ${this.name},

We received a request to reset your Elite Motors account password.

Use the following link to reset your password:

${this.url}

This link is valid for 10 minutes.

If you did not request a password reset, please ignore this email.

Elite Motors Team`,
    );
  }
}

module.exports = Email;
