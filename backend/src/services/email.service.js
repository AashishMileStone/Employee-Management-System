const nodemailer = require('nodemailer');
require('dotenv').config();

console.log('Gmail user configured:', !!process.env.EMAIL_USER);

console.log(
    'App password loaded:',
    !!process.env.EMAIL_APP_PASSWORD
);

console.log(
    'App password length:',
    process.env.EMAIL_APP_PASSWORD?.replace(/\s/g, '').length
);

const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,

    auth: {
        user: process.env.EMAIL_USER?.trim(),
        pass: process.env.EMAIL_APP_PASSWORD?.replace(/\s/g, '')
    }
});

// Send password reset email
const sendPasswordResetEmail = async (email, resetLink) => {

    const mailOptions = {

        from: `"Employee Management System" <${process.env.EMAIL_USER}>`,

        to: email,

        subject: 'Reset Your Password',

        html: `
            <div style="font-family: Arial, sans-serif; padding: 20px;">

                <h2>Password Reset Request</h2>

                <p>
                    We received a request to reset your password.
                </p>

                <p>
                    Click the button below to create a new password.
                </p>

                <a
                    href="${resetLink}"
                    style="
                        display: inline-block;
                        padding: 12px 20px;
                        background: #2563eb;
                        color: white;
                        text-decoration: none;
                        border-radius: 5px;
                    "
                >
                    Reset Password
                </a>

                <p style="margin-top: 20px;">
                    This link expires in 15 minutes.
                </p>

                <p>
                    If you did not request this, you can ignore this email.
                </p>

            </div>
        `

    };

    return transporter.sendMail(mailOptions);

};

transporter.verify((error, success) => {

    if (error) {
        console.error('Gmail SMTP connection failed:', error);
    } else {
        console.log('Gmail SMTP connection successful!');
    }

});

module.exports = {
    sendPasswordResetEmail
};