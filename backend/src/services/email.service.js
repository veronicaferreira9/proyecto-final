
export const sendEmail = async ({ to, subject, html, text }) => {
    try {
        const apiKey = process.env.BREVO_API_KEY

        if (!apiKey) {
            throw new Error('Falta configurar BREVO_API_KEY')
        }

        const recipients = (Array.isArray(to) ? to : [to]).map(recipient =>
            typeof recipient === 'string'
                ? { email: recipient }
                : recipient
        )

        const response = await fetch('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            headers: {
                'accept': 'application/json',
                'api-key': apiKey,
                'content-type': 'application/json'
            },
            body: JSON.stringify({
                sender: {
                    name: 'Proyecto-final',
                    email: 'veronicaferreira413@gmail.com'
                },
                to: recipients,
                subject,
                ...(html && { htmlContent: html }),
                ...(text && { textContent: text })
            })
        })

        const data = await response.json()

        if (!response.ok) {
            throw new Error(data.message || `Error HTTP ${response.status}`)
        }

        console.log('Correo enviado correctamente:', data.messageId)

        return data
    } catch (error) {
        console.error('Error al enviar el correo:', error.message)
        throw error
    }
}
