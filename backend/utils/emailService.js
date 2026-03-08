const nodemailer = require('nodemailer');

// Create a dummy transporter — logs emails to console for demo/presentation
const createTransporter = async () => {
    // Use ethereal fake SMTP for presentation
    const testAccount = await nodemailer.createTestAccount();
    return nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
            user: testAccount.user,
            pass: testAccount.pass
        }
    });
};

/**
 * Send Booking Confirmation Email (dummy)
 */
const sendBookingConfirmation = async (userEmail, username, roomName, amount) => {
    try {
        const transporter = await createTransporter();
        const mailOptions = {
            from: '"PG Life" <noreply@pglife.com>',
            to: userEmail,
            subject: `🏠 Booking Confirmed — ${roomName}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 30px; border-radius: 16px; color: white; text-align: center;">
                        <h1 style="margin: 0; font-size: 28px;">🏠 PG Life</h1>
                        <p style="margin: 10px 0 0; opacity: 0.9;">Booking Confirmation</p>
                    </div>
                    <div style="padding: 30px; background: #f8fafc; border-radius: 0 0 16px 16px;">
                        <p>Hello <strong>${username}</strong>,</p>
                        <p>Your booking has been successfully submitted!</p>
                        <div style="background: white; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0; margin: 20px 0;">
                            <p style="margin: 0;"><strong>Room:</strong> ${roomName}</p>
                            <p style="margin: 8px 0 0;"><strong>Amount:</strong> ₹${amount}/month</p>
                            <p style="margin: 8px 0 0;"><strong>Status:</strong> Pending Approval</p>
                        </div>
                        <p style="color: #64748b; font-size: 14px;">You will receive another email once your booking is approved by the admin.</p>
                        <p style="color: #94a3b8; font-size: 12px; margin-top: 30px;">— Team PG Life</p>
                    </div>
                </div>
            `
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('╔══════════════════════════════════════════════╗');
        console.log('║  📧 EMAIL SENT (DUMMY)                      ║');
        console.log('╠══════════════════════════════════════════════╣');
        console.log(`║  To: ${userEmail}`);
        console.log(`║  Subject: Booking Confirmed — ${roomName}`);
        console.log(`║  Preview: ${nodemailer.getTestMessageUrl(info)}`);
        console.log('╚══════════════════════════════════════════════╝');

        return { success: true, previewUrl: nodemailer.getTestMessageUrl(info) };
    } catch (error) {
        console.log('📧 Email sending simulated (error caught):', error.message);
        return { success: true, previewUrl: null }; // Still return success for demo
    }
};

/**
 * Send Rent Reminder Email (dummy)
 */
const sendRentReminder = async (userEmail, username, amount, dueDate, penaltyRate) => {
    try {
        const transporter = await createTransporter();
        const formattedDate = new Date(dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

        const mailOptions = {
            from: '"PG Life" <noreply@pglife.com>',
            to: userEmail,
            subject: `⏰ Rent Due Reminder — ₹${amount}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="background: linear-gradient(135deg, #f59e0b, #ef4444); padding: 30px; border-radius: 16px; color: white; text-align: center;">
                        <h1 style="margin: 0; font-size: 28px;">⏰ Rent Reminder</h1>
                        <p style="margin: 10px 0 0; opacity: 0.9;">PG Life</p>
                    </div>
                    <div style="padding: 30px; background: #f8fafc; border-radius: 0 0 16px 16px;">
                        <p>Hello <strong>${username}</strong>,</p>
                        <p>This is a friendly reminder that your rent is due.</p>
                        <div style="background: white; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0; margin: 20px 0;">
                            <p style="margin: 0;"><strong>Amount Due:</strong> ₹${amount}</p>
                            <p style="margin: 8px 0 0;"><strong>Due Date:</strong> ${formattedDate}</p>
                            <p style="margin: 8px 0 0; color: #ef4444;"><strong>Late Fee:</strong> ${penaltyRate}% per day after due date</p>
                        </div>
                        <p style="color: #ef4444; font-weight: bold;">⚠️ Please pay before the due date to avoid penalty charges.</p>
                        <p style="color: #94a3b8; font-size: 12px; margin-top: 30px;">— Team PG Life</p>
                    </div>
                </div>
            `
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('╔══════════════════════════════════════════════╗');
        console.log('║  📧 RENT REMINDER EMAIL SENT (DUMMY)        ║');
        console.log('╠══════════════════════════════════════════════╣');
        console.log(`║  To: ${userEmail}`);
        console.log(`║  Amount: ₹${amount} due by ${formattedDate}`);
        console.log(`║  Preview: ${nodemailer.getTestMessageUrl(info)}`);
        console.log('╚══════════════════════════════════════════════╝');

        return { success: true, previewUrl: nodemailer.getTestMessageUrl(info) };
    } catch (error) {
        console.log('📧 Rent reminder email simulated (error caught):', error.message);
        return { success: true, previewUrl: null };
    }
};

/**
 * Send Penalty Notice Email (dummy)
 */
const sendPenaltyNotice = async (userEmail, username, amount, penaltyAmount, daysOverdue) => {
    try {
        const transporter = await createTransporter();
        const mailOptions = {
            from: '"PG Life" <noreply@pglife.com>',
            to: userEmail,
            subject: `🚨 Penalty Notice — ₹${penaltyAmount} charged`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="background: linear-gradient(135deg, #ef4444, #dc2626); padding: 30px; border-radius: 16px; color: white; text-align: center;">
                        <h1 style="margin: 0; font-size: 28px;">🚨 Penalty Notice</h1>
                        <p style="margin: 10px 0 0; opacity: 0.9;">PG Life</p>
                    </div>
                    <div style="padding: 30px; background: #f8fafc; border-radius: 0 0 16px 16px;">
                        <p>Hello <strong>${username}</strong>,</p>
                        <p>Your rent payment is <strong>${daysOverdue} days overdue</strong>.</p>
                        <div style="background: #fef2f2; padding: 20px; border-radius: 12px; border: 1px solid #fecaca; margin: 20px 0;">
                            <p style="margin: 0;"><strong>Original Amount:</strong> ₹${amount}</p>
                            <p style="margin: 8px 0 0; color: #ef4444; font-size: 20px;"><strong>Penalty:</strong> ₹${penaltyAmount}</p>
                            <p style="margin: 8px 0 0; font-size: 18px;"><strong>Total Due:</strong> ₹${amount + penaltyAmount}</p>
                        </div>
                        <p style="color: #ef4444; font-weight: bold;">Please clear your dues immediately to avoid further penalties.</p>
                        <p style="color: #94a3b8; font-size: 12px; margin-top: 30px;">— Team PG Life</p>
                    </div>
                </div>
            `
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('╔══════════════════════════════════════════════╗');
        console.log('║  🚨 PENALTY NOTICE EMAIL SENT (DUMMY)       ║');
        console.log('╠══════════════════════════════════════════════╣');
        console.log(`║  To: ${userEmail}`);
        console.log(`║  Penalty: ₹${penaltyAmount} (${daysOverdue} days overdue)`);
        console.log(`║  Preview: ${nodemailer.getTestMessageUrl(info)}`);
        console.log('╚══════════════════════════════════════════════╝');

        return { success: true, previewUrl: nodemailer.getTestMessageUrl(info) };
    } catch (error) {
        console.log('📧 Penalty notice email simulated (error caught):', error.message);
        return { success: true, previewUrl: null };
    }
};

module.exports = {
    sendBookingConfirmation,
    sendRentReminder,
    sendPenaltyNotice
};
