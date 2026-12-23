import nodemailer from 'nodemailer'

function getTransporter() {
  const host = process.env.EMAIL_SERVER_HOST || process.env.SMTP_HOST
  const port = Number(process.env.EMAIL_SERVER_PORT || process.env.SMTP_PORT || 465)
  const user = process.env.EMAIL_SERVER_USER || process.env.SMTP_USER
  const pass =
    process.env.EMAIL_SERVER_PASSWORD ||
    process.env.SMTP_PASSWORD ||
    process.env.SMTP_PASS

  if (!host || !user || !pass) return null

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  })
}

export type EmailAttachment = {
  filename: string
  content: string | Buffer
  contentType?: string
}

export async function sendEmail({
  to,
  subject,
  html,
  text,
  attachments,
}: {
  to: string
  subject: string
  html: string
  text?: string
  attachments?: EmailAttachment[]
}): Promise<{ ok: true; simulated: boolean }> {
  const transporter = getTransporter()
  const from =
    process.env.EMAIL_FROM ||
    process.env.SMTP_FROM ||
    process.env.EMAIL_SERVER_USER ||
    'noreply@aumveda.co'

  if (!transporter) {
    console.log('\n┌────────────────────────────────────────────────────────┐')
    console.log(`│ [SMTP SIMULATOR] Email sent to: ${to.padEnd(25)} │`)
    console.log(`│ Subject: ${subject.padEnd(46)} │`)
    if (attachments?.length) {
      console.log(`│ Attachments: ${attachments.map((a) => a.filename).join(', ')}`)
    }
    console.log('├────────────────────────────────────────────────────────┤')
    console.log(text || html)
    console.log('└────────────────────────────────────────────────────────┘\n')
    return { ok: true, simulated: true }
  }

  try {
    await transporter.sendMail({
      from,
      to,
      subject,
      html,
      text,
      attachments: attachments?.map((a) => ({
        filename: a.filename,
        content: a.content,
        contentType: a.contentType,
      })),
    })
    return { ok: true, simulated: false }
  } catch (error) {
    console.error(`FAILED TO SEND EMAIL to ${to}:`, error)
    throw error
  }
}
