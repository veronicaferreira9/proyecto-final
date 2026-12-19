
import sgMail from '@sendgrid/mail'

export const sendEmail = async ({ to, subject, html, text }) => {
    try {
        sgMail.setApiKey(process.env.SENDGRID_API_KEY)

        const [response] = await sgMail.send({
            to,
            from: {
                email: 'ferreiraveronica9@hotmail.com',
                name: 'Slack'
            },
            subject,
            html,
            text
        })

        console.log('Correo enviado correctamente:', response.statusCode)

        return response
    } catch (error) {
        console.error(
            'Error al enviar el correo:',
            error.response?.body || error.message
        )
        throw error
    }
}
