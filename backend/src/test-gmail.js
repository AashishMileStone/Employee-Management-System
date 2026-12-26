
require('dotenv').config();

const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD?.replace(/\s/g, '')
    }
});

async function testGmail() {
    try {
        console.log('Checking Gmail SMTP...');

        await transporter.verify();

        console.log('Gmail authentication successful!');

        const info = await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: process.env.EMAIL_USER,
            subject: 'Employee Management System - SMTP Test',
            text: 'Your Gmail SMTP integration is working!'
        });

        console.log('Test email sent:', info.messageId);

    } catch (error) {
        console.error('SMTP test failed:', error.code);
        console.error('Error message:', error.message);
    }
}

testGmail();
