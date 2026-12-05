const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

const sendEmail = async (to, subject, html, attachments = []) => {
    try {
        await resend.emails.send({
            from: 'onboarding@resend.dev',
            to,
            subject,
            html,
            attachments,
        });
        console.log(`Email sent to ${to} with subject "${subject}"`);
    } catch (error) {
        console.error('Error sending email:', error);
    }
};

const sendRegistrationEmail = async (to, name) => {
    const subject = 'Welcome to Rantal!';
    const html = `<p>Hi ${name},</p><p>Thank you for registering with Rantal. We're excited to have you on board!</p><p>Best regards,<br>The Rantal Team</p>`;
    await sendEmail(to, subject, html);
};

module.exports = { sendEmail, sendRegistrationEmail };
