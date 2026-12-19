import nodemailer from 'nodemailer'

export const sendEmail = async ({ to, subject, html, text }) => {
    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.GMAIL_USER,
                pass: process.env.GMAIL_APP_PASSWORD
            }
        })

        const response = await transporter.sendMail({
            from: `"Slack" <${process.env.GMAIL_USER}>`,
            to,
            subject,
            html,
            text
        })

        console.log('Correo enviado correctamente:', response.messageId)

        return response
    } catch (error) {
        console.error('Error al enviar el correo:', error.message)
        throw error
    }
}