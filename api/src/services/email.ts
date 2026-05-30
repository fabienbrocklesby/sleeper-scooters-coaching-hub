import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY!)
const FROM = process.env.RESEND_FROM!

function layout(body: string) {
  return `<div style="font-family:sans-serif;max-width:560px;margin:0 auto;background:#f5f5f5;padding:32px 16px"><div style="background:#fff;border-radius:8px;padding:32px">${body}<p style="color:#888;font-size:12px;margin-top:32px;border-top:1px solid #eee;padding-top:16px">Sleeper Scooters Coaching — Nelson, NZ</p></div></div>`
}

function btn(href: string, label: string) {
  return `<a href="${href}" style="display:inline-block;background:#FF4D00;color:#fff;text-decoration:none;padding:12px 24px;border-radius:6px;font-weight:600;margin:16px 0;font-size:15px">${label}</a>`
}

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
    subject: "You're booked in — Sleeper Scooters Coaching",
    html: layout(`
      <h2 style="color:#FF4D00;margin-top:0">You're booked in</h2>
      <p>Hey ${params.parentName},</p>
      <p>${params.childName}'s lesson with <strong>${params.coachName}</strong> is confirmed.</p>
      <table style="margin:16px 0;border-collapse:collapse;width:100%">
        <tr><td style="padding:6px 16px 6px 0;color:#888;width:80px">When</td><td><strong>${params.when}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Where</td><td><strong>${params.location}</strong></td></tr>
      </table>
      <p>Wear comfortable clothes and bring water. See you out there.</p>
    `)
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
  const manageUrl = `${process.env.WEB_ORIGIN}/coach`
  await resend.emails.send({
    from: FROM,
    to: params.coachEmail,
    subject: `New booking — ${params.childName}, ${params.when}`,
    html: layout(`
      <h2 style="color:#FF4D00;margin-top:0">New lesson booked</h2>
      <p>Hey ${params.coachName}, you have a new booking.</p>
      <table style="margin:16px 0;border-collapse:collapse;width:100%">
        <tr><td style="padding:6px 16px 6px 0;color:#888;width:80px">Student</td><td><strong>${params.childName}${ageStr}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Parent</td><td>${params.parentName} — ${params.parentEmail}</td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">When</td><td><strong>${params.when}</strong></td></tr>
        ${params.notes ? `<tr><td style="padding:6px 16px 6px 0;color:#888">Notes</td><td>${params.notes}</td></tr>` : ''}
      </table>
      ${btn(manageUrl, 'Manage Bookings')}
    `)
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
    html: layout(`
      <h2 style="color:#FF4D00;margin-top:0">Lesson cancelled</h2>
      <p>Hi ${params.parentName},</p>
      <p>Unfortunately the lesson for <strong>${params.childName}</strong> with ${params.coachName} on ${params.when} has been cancelled.</p>
      <p>If you paid, a refund will be processed via Shopify. For questions, reply to this email.</p>
    `)
  })
}

export async function sendFriendGroupApproved(params: {
  parentEmail: string
  parentName: string
  childName: string
  coachName: string
  when: string
  location: string
  coachId: string
}) {
  const bookUrl = `${process.env.WEB_ORIGIN}/coaches/${params.coachId}`
  await resend.emails.send({
    from: FROM,
    to: params.parentEmail,
    subject: 'Your friend group session is on — book your spot',
    html: layout(`
      <h2 style="color:#FF4D00;margin-top:0">Your session is approved</h2>
      <p>Hey ${params.parentName},</p>
      <p>Great news — the friend group session for <strong>${params.childName}</strong> with <strong>${params.coachName}</strong> has been approved.</p>
      <table style="margin:16px 0;border-collapse:collapse;width:100%">
        <tr><td style="padding:6px 16px 6px 0;color:#888;width:80px">When</td><td><strong>${params.when}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Where</td><td><strong>${params.location}</strong></td></tr>
      </table>
      <p>Head to the coach page and select the Group Sessions tab to complete your booking.</p>
      ${btn(bookUrl, 'Book Your Spot')}
    `)
  })
}

export async function sendAdminOrderNotification(params: {
  adminEmail: string
  coachName: string
  childName: string
  childAge?: number | null
  parentName: string
  parentEmail: string
  bookingType: string
  when: string
  location: string
  priceNzd: number
  shopifyOrderNumber: string
}) {
  const ageStr = params.childAge ? ` (age ${params.childAge})` : ''
  const adminUrl = `${process.env.WEB_ORIGIN}/admin`
  await resend.emails.send({
    from: FROM,
    to: params.adminEmail,
    subject: `New booking — ${params.childName}, ${params.when}`,
    html: layout(`
      <h2 style="color:#FF4D00;margin-top:0">New booking confirmed</h2>
      <table style="margin:16px 0;border-collapse:collapse;width:100%">
        <tr><td style="padding:6px 16px 6px 0;color:#888;width:100px">Coach</td><td><strong>${params.coachName}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Student</td><td>${params.childName}${ageStr}</td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Parent</td><td>${params.parentName} — ${params.parentEmail}</td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Type</td><td>${params.bookingType}</td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">When</td><td><strong>${params.when}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Where</td><td>${params.location}</td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Price</td><td>$${params.priceNzd} NZD</td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Order</td><td>#${params.shopifyOrderNumber}</td></tr>
      </table>
      ${btn(adminUrl, 'View Bookings')}
    `)
  })
}
