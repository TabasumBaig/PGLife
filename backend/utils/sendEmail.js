const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
    // Create a transporter
    // If you don't have proper env variables, we can use ethereal email for testing
    let transporter;
    if (process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
        transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port: process.env.EMAIL_PORT || 587,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });
    } else {
        // Fallback to ethereal for testing if no real config provided
        const testAccount = await nodemailer.createTestAccount();
        transporter = nodemailer.createTransport({
            host: "smtp.ethereal.email",
            port: 587,
            secure: false,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass,
            },
        });
    }

    // Define email options
    const mailOptions = {
        from: `PG Life <noreply@pglife.com>`,
        to: options.email,
        subject: options.subject,
        text: options.message,
    };

    // Send email
    const info = await transporter.sendMail(mailOptions);

    if (!process.env.EMAIL_HOST) {
        console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
    }
};

module.exports = sendEmail;
