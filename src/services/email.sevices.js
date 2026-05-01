const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        type: 'OAuth2',
        user: process.env.EMAIL_USER,
        clientId: process.env.CLIENT_ID,
        clientSecret: process.env.CLIENT_SECRET,
        refreshToken: process.env.REFRESH_TOKEN,
    },
});

transporter.verify((error, success) => {
    if (error) {
        console.error('Error connecting to email server:', error);
    } else {
        console.log('Email server is ready to send messages');
    }
});

const sendEmail = async (to, subject, text, html) => {
    const mailOptions = {
        from: `"Rantal" ${process.env.EMAIL_USER}`,
        to,
        subject,
        text,
        html
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`Email sent to ${to} with subject "${subject}" and text "${text}" `);
    } catch (error) {
        console.error('Error sending email:', error);
    }
};

const sendRegistrationEmail = async (to, name) => {
    const subject = 'Welcome to Rantal!';
    const text = `Hi ${name},\n\nThank you for registering with Rantal. We're excited to have you on board!\n\nBest regards,\nThe Rantal Team`;
    const html = `<p>Hi ${name},</p><p>Thank you for registering with Rantal. We're excited to have you on board!</p><p>Best regards,<br>The Rantal Team</p>`;
    
    await sendEmail(to, subject, text, html);
}

module.exports = { sendEmail, sendRegistrationEmail };
