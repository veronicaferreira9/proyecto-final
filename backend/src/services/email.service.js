
import { Resend } from 'resend'

export const sendEmail = async ({ to, subject, html, text }) => {
    try {
        const resend = new Resend(process.env.RESEND_API_KEY)

        const { data, error } = await resend.emails.send({
            from: 'Slack <onboarding@resend.dev>',
            to,
            subject,
            html,
            text
        })

        if (error) {
            throw new Error(error.message)
        }

        console.log('Correo enviado correctamente:', data.id)

        return data
    } catch (error) {
        console.error('Error al enviar el correo:', error.message)
        throw error
    }
}

