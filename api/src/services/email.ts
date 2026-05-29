import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY!)
const FROM = process.env.RESEND_FROM!

export async function sendBookingConfirmation(params: {
  parentEmail: string
  parentName: string
  coachName: string
  childName: string
  when: string
  location: string
}) {
  await resend.emails.send({
    from: FROM,
    to: params.parentEmail,
    subject: 'Your Sleeper Coaching lesson is confirmed',
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto">
        <h2 style="color:#FF4D00">You're booked in</h2>
        <p>Hey ${params.parentName},</p>
        <p>${params.childName}'s lesson with <strong>${params.coachName}</strong> is confirmed.</p>
        <table style="margin:16px 0;border-collapse:collapse">
          <tr><td style="padding:4px 12px 4px 0;color:#888">When</td><td><strong>${params.when}</strong></td></tr>
          <tr><td style="padding:4px 12px 4px 0;color:#888">Where</td><td><strong>${params.location}</strong></td></tr>
        </table>
        <p>Wear comfortable clothes and bring water. See you out there.</p>
        <p style="color:#888;font-size:13px">— Sleeper Scooters</p>
      </div>
    `
  })
}

export async function sendCoachNewBooking(params: {
  coachEmail: string
  coachName: string
  childName: string
  childAge?: number | null
  parentName: string
  parentEmail: string
  when: string
  notes?: string | null
}) {
  const ageStr = params.childAge ? ` (age ${params.childAge})` : ''
  await resend.emails.send({
    from: FROM,
    to: params.coachEmail,
    subject: `New booking — ${params.childName}, ${params.when}`,
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto">
        <h2 style="color:#FF4D00">New lesson booked</h2>
        <p>Hey ${params.coachName}, you have a new booking.</p>
        <table style="margin:16px 0;border-collapse:collapse">
          <tr><td style="padding:4px 12px 4px 0;color:#888">Student</td><td><strong>${params.childName}${ageStr}</strong></td></tr>
          <tr><td style="padding:4px 12px 4px 0;color:#888">Parent</td><td>${params.parentName} — ${params.parentEmail}</td></tr>
          <tr><td style="padding:4px 12px 4px 0;color:#888">When</td><td><strong>${params.when}</strong></td></tr>
          ${params.notes ? `<tr><td style="padding:4px 12px 4px 0;color:#888">Notes</td><td>${params.notes}</td></tr>` : ''}
        </table>
      </div>
    `
  })
}

export async function sendCancellationEmail(params: {
  parentEmail: string
  parentName: string
  childName: string
  when: string
  coachName: string
}) {
  await resend.emails.send({
    from: FROM,
    to: params.parentEmail,
    subject: 'Your Sleeper Coaching lesson has been cancelled',
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto">
        <p>Hi ${params.parentName},</p>
        <p>Unfortunately the lesson for ${params.childName} with ${params.coachName} on ${params.when} has been cancelled.</p>
        <p>If you paid, a refund will be processed via Shopify. For questions, reply to this email.</p>
        <p style="color:#888;font-size:13px">— Sleeper Scooters</p>
      </div>
    `
  })
}
