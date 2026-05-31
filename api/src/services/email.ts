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
  invoiceUrl: string
  deadline: string
}) {
  await resend.emails.send({
    from: FROM,
    to: params.parentEmail,
    subject: "Your friend group session is approved — pay to confirm your spot",
    html: layout(`
      <h2 style="color:#FF4D00;margin-top:0">Session approved — pay to confirm</h2>
      <p>Hey ${params.parentName},</p>
      <p>Great news — the friend group session for <strong>${params.childName}</strong> with <strong>${params.coachName}</strong> has been approved.</p>
      <table style="margin:16px 0;border-collapse:collapse;width:100%">
        <tr><td style="padding:6px 16px 6px 0;color:#888;width:80px">When</td><td><strong>${params.when}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Where</td><td><strong>${params.location}</strong></td></tr>
      </table>
      <p>Click below to complete your payment and lock in your spot. <strong>You have until ${params.deadline}</strong> — unpaid spots will be released after that.</p>
      ${btn(params.invoiceUrl, 'Pay Now and Confirm Spot')}
      <p style="font-size:13px;color:#888;margin-top:12px">Having trouble with the link? Copy and paste: ${params.invoiceUrl}</p>
    `)
  })
}

export async function sendFriendGroupRequestConfirmation(params: {
  parentEmail: string
  parentName: string
  childName: string
  coachName: string
  preferredDate: string
  preferredTime: string
  shareUrl: string
  manageUrl: string
}) {
  await resend.emails.send({
    from: FROM,
    to: params.parentEmail,
    subject: "Friend group request submitted — Sleeper Coaching",
    html: layout(`
      <h2 style="color:#FF4D00;margin-top:0">Request submitted</h2>
      <p>Hey ${params.parentName},</p>
      <p>Your friend group request for <strong>${params.childName}</strong> with <strong>${params.coachName}</strong> has been submitted.</p>
      <table style="margin:16px 0;border-collapse:collapse;width:100%">
        <tr><td style="padding:6px 16px 6px 0;color:#888;width:80px">Date</td><td><strong>${params.preferredDate}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Time</td><td><strong>${params.preferredTime}</strong></td></tr>
      </table>
      <p>The coach will review your request. In the meantime, share the link below with other parents to fill your group.</p>
      ${btn(params.shareUrl, 'Share with Friends')}
      <p style="font-size:13px;color:#888;margin-top:16px">Manage your group (view signups, send invites): <a href="${params.manageUrl}" style="color:#FF4D00">${params.manageUrl}</a></p>
      <p style="font-size:12px;color:#aaa">Keep this manage link private — it shows who's signed up.</p>
    `)
  })
}

export async function sendFriendGroupRequestCoachNotification(params: {
  coachEmail: string
  coachName: string
  parentName: string
  parentEmail: string
  childName: string
  preferredDate: string
  preferredTime: string
  manageUrl: string
}) {
  await resend.emails.send({
    from: FROM,
    to: params.coachEmail,
    subject: `New friend group request — ${params.childName}, ${params.preferredDate}`,
    html: layout(`
      <h2 style="color:#FF4D00;margin-top:0">New friend group request</h2>
      <p>Hey ${params.coachName}, you have a new friend group request.</p>
      <table style="margin:16px 0;border-collapse:collapse;width:100%">
        <tr><td style="padding:6px 16px 6px 0;color:#888;width:80px">From</td><td>${params.parentName} — ${params.parentEmail}</td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Child</td><td><strong>${params.childName}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Date</td><td><strong>${params.preferredDate}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Time</td><td><strong>${params.preferredTime}</strong></td></tr>
      </table>
      ${btn(params.manageUrl, 'Review Requests')}
    `)
  })
}

export async function sendFriendGroupRequestAdminNotification(params: {
  adminEmail: string
  coachName: string
  parentName: string
  parentEmail: string
  childName: string
  preferredDate: string
  preferredTime: string
}) {
  const adminUrl = `${process.env.WEB_ORIGIN}/admin`
  await resend.emails.send({
    from: FROM,
    to: params.adminEmail,
    subject: `New friend group request — ${params.childName} with ${params.coachName}`,
    html: layout(`
      <h2 style="color:#FF4D00;margin-top:0">New friend group request</h2>
      <table style="margin:16px 0;border-collapse:collapse;width:100%">
        <tr><td style="padding:6px 16px 6px 0;color:#888;width:80px">Coach</td><td><strong>${params.coachName}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">From</td><td>${params.parentName} — ${params.parentEmail}</td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Child</td><td><strong>${params.childName}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Date</td><td><strong>${params.preferredDate}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Time</td><td><strong>${params.preferredTime}</strong></td></tr>
      </table>
      ${btn(adminUrl, 'View Admin')}
    `)
  })
}

export async function sendFriendGroupSignupConfirmation(params: {
  parentEmail: string
  parentName: string
  childName: string
  coachName: string
  preferredDate: string
  preferredTime: string
  shareUrl: string
}) {
  await resend.emails.send({
    from: FROM,
    to: params.parentEmail,
    subject: "You're in — friend group session with Sleeper Coaching",
    html: layout(`
      <h2 style="color:#FF4D00;margin-top:0">You're in</h2>
      <p>Hey ${params.parentName},</p>
      <p>You've signed up for the friend group session for <strong>${params.childName}</strong> with <strong>${params.coachName}</strong>.</p>
      <table style="margin:16px 0;border-collapse:collapse;width:100%">
        <tr><td style="padding:6px 16px 6px 0;color:#888;width:80px">Date</td><td><strong>${params.preferredDate}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Time</td><td><strong>${params.preferredTime}</strong></td></tr>
      </table>
      <p>The coach still needs to approve the session — you'll hear once it's confirmed. Share the link to help fill the group.</p>
      ${btn(params.shareUrl, 'View Group Session')}
    `)
  })
}

export async function sendFriendGroupOrganizerNewSignup(params: {
  organizerEmail: string
  organizerName: string
  newMemberName: string
  newChildName: string
  signupCount: number
  minParticipants: number
  manageUrl: string
}) {
  const remaining = Math.max(0, params.minParticipants - params.signupCount)
  const statusLine = remaining > 0
    ? `${remaining} more needed to reach the minimum group size.`
    : `You've reached the minimum group size — the coach can now approve the session.`
  await resend.emails.send({
    from: FROM,
    to: params.organizerEmail,
    subject: `${params.newChildName} just joined your group`,
    html: layout(`
      <h2 style="color:#FF4D00;margin-top:0">New signup</h2>
      <p>Hey ${params.organizerName},</p>
      <p><strong>${params.newMemberName}</strong> just signed up for your friend group session (for ${params.newChildName}).</p>
      <p>You now have <strong>${params.signupCount}</strong> ${params.signupCount === 1 ? 'person' : 'people'} signed up. ${statusLine}</p>
      ${btn(params.manageUrl, 'Manage Group')}
    `)
  })
}

export async function sendFriendGroupInvite(params: {
  toEmail: string
  organizerName: string
  coachName: string
  preferredDate: string
  preferredTime: string
  shareUrl: string
}) {
  await resend.emails.send({
    from: FROM,
    to: params.toEmail,
    subject: `${params.organizerName} invited you to a scooter coaching session`,
    html: layout(`
      <h2 style="color:#FF4D00;margin-top:0">You're invited</h2>
      <p><strong>${params.organizerName}</strong> is putting together a friend group scooter coaching session and wants you to join.</p>
      <table style="margin:16px 0;border-collapse:collapse;width:100%">
        <tr><td style="padding:6px 16px 6px 0;color:#888;width:80px">Coach</td><td><strong>${params.coachName}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Date</td><td><strong>${params.preferredDate}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Time</td><td><strong>${params.preferredTime}</strong></td></tr>
      </table>
      <p>Sign up to hold your spot — the session goes ahead once enough people join.</p>
      ${btn(params.shareUrl, "Join the Session")}
    `)
  })
}

export async function sendPendingBookingCoach(params: {
  coachEmail: string
  coachName: string
  childName: string
  childAge?: number | null
  parentName: string
  parentEmail: string
  bookingType: string
  when: string
  location: string
}) {
  const ageStr = params.childAge ? ` (age ${params.childAge})` : ''
  const manageUrl = `${process.env.WEB_ORIGIN}/coach`
  await resend.emails.send({
    from: FROM,
    to: params.coachEmail,
    subject: `New booking request — ${params.childName}, ${params.when}`,
    html: layout(`
      <h2 style="color:#FF4D00;margin-top:0">New booking request</h2>
      <p>Hey ${params.coachName}, someone has started a booking. Payment hasn't been confirmed yet.</p>
      <table style="margin:16px 0;border-collapse:collapse;width:100%">
        <tr><td style="padding:6px 16px 6px 0;color:#888;width:80px">Student</td><td><strong>${params.childName}${ageStr}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Parent</td><td>${params.parentName} — ${params.parentEmail}</td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Type</td><td>${params.bookingType}</td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">When</td><td><strong>${params.when}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Where</td><td>${params.location}</td></tr>
      </table>
      <p style="font-size:13px;color:#888">You'll get another email once payment is confirmed.</p>
      ${btn(manageUrl, 'View Dashboard')}
    `)
  })
}

export async function sendPendingBookingAdmin(params: {
  adminEmail: string
  coachName: string
  childName: string
  childAge?: number | null
  parentName: string
  parentEmail: string
  bookingType: string
  when: string
  location: string
}) {
  const ageStr = params.childAge ? ` (age ${params.childAge})` : ''
  const adminUrl = `${process.env.WEB_ORIGIN}/admin`
  await resend.emails.send({
    from: FROM,
    to: params.adminEmail,
    subject: `Booking request (awaiting payment) — ${params.childName}`,
    html: layout(`
      <h2 style="color:#FF4D00;margin-top:0">Booking request — awaiting payment</h2>
      <table style="margin:16px 0;border-collapse:collapse;width:100%">
        <tr><td style="padding:6px 16px 6px 0;color:#888;width:100px">Coach</td><td><strong>${params.coachName}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Student</td><td>${params.childName}${ageStr}</td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Parent</td><td>${params.parentName} — ${params.parentEmail}</td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Type</td><td>${params.bookingType}</td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">When</td><td><strong>${params.when}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Where</td><td>${params.location}</td></tr>
      </table>
      <p style="font-size:13px;color:#888">Payment not yet confirmed. This booking expires in 30 minutes if unpaid.</p>
      ${btn(adminUrl, 'View Admin')}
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
