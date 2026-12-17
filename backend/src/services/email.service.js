
import nodemailer from 'nodemailer'

const createTransporter = () => {
    return nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.GMAIL_USER,
            pass: process.env.GMAIL_PASSWORD
        }
    })
}

export const sendEmail = async ({ to, subject, html, text }) => {
    try {
        const transporter = createTransporter()

        const info = await transporter.sendMail({
            from: `"Slack" <${process.env.GMAIL_USER}>`,
            to,
            subject,
            html,
            text
        })

        console.log('Correo enviado correctamente:', info.messageId)

        return info
    } catch (error) {
        console.error('Error al enviar el correo:', error.message)
        throw error
    }
}
