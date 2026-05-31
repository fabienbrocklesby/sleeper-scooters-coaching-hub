import { describe, it, expect, vi, beforeEach } from 'vitest'

process.env.RESEND_API_KEY = 're_test'
process.env.RESEND_FROM = 'noreply@test.com'
process.env.WEB_ORIGIN = 'https://test.example.com'
process.env.ADMIN_EMAIL = 'admin@test.com'

const mockSend = vi.fn().mockResolvedValue({ data: { id: 'test_id' }, error: null })
vi.mock('resend', () => ({
  Resend: vi.fn(() => ({ emails: { send: mockSend } }))
}))

const {
  sendBookingConfirmation,
  sendCoachNewBooking,
  sendCancellationEmail,
  sendFriendGroupApproved,
  sendAdminOrderNotification,
  sendFriendGroupRequestConfirmation,
  sendFriendGroupRequestCoachNotification,
  sendFriendGroupRequestAdminNotification,
  sendFriendGroupSignupConfirmation,
  sendFriendGroupOrganizerNewSignup,
  sendFriendGroupInvite,
  sendPendingBookingCoach,
  sendPendingBookingAdmin
} = await import('../src/services/email.js')

describe('email service', () => {
  beforeEach(() => { mockSend.mockClear() })

  it('sendBookingConfirmation sends to parent with child and location', async () => {
    await sendBookingConfirmation({
      parentEmail: 'parent@test.com',
      parentName: 'Jane Smith',
      coachName: 'Mike',
      childName: 'Tom',
      when: 'Monday 9 June, 10:00 – 11:00',
      location: 'Riverside Skatepark'
    })
    expect(mockSend).toHaveBeenCalledOnce()
    const call = mockSend.mock.calls[0][0]
    expect(call.to).toBe('parent@test.com')
    expect(call.html).toContain('Tom')
    expect(call.html).toContain('Mike')
    expect(call.html).toContain('Riverside Skatepark')
  })

  it('sendCoachNewBooking sends to coach with Manage Bookings button', async () => {
    await sendCoachNewBooking({
      coachEmail: 'coach@test.com',
      coachName: 'Mike',
      childName: 'Tom',
      childAge: 8,
      parentName: 'Jane',
      parentEmail: 'parent@test.com',
      when: 'Monday 9 June, 10:00 – 11:00',
      notes: null
    })
    expect(mockSend).toHaveBeenCalledOnce()
    const call = mockSend.mock.calls[0][0]
    expect(call.to).toBe('coach@test.com')
    expect(call.html).toContain('https://test.example.com/coach')
    expect(call.html).toContain('Manage Bookings')
    expect(call.html).toContain('Tom (age 8)')
  })

  it('sendCoachNewBooking omits age when not provided', async () => {
    await sendCoachNewBooking({
      coachEmail: 'coach@test.com',
      coachName: 'Mike',
      childName: 'Tom',
      childAge: null,
      parentName: 'Jane',
      parentEmail: 'parent@test.com',
      when: 'Monday 9 June, 10:00 – 11:00',
      notes: null
    })
    const call = mockSend.mock.calls[0][0]
    expect(call.html).toContain('Tom')
    expect(call.html).not.toContain('(age ')
  })

  it('sendFriendGroupApproved sends payment link and deadline to each signup', async () => {
    await sendFriendGroupApproved({
      parentEmail: 'parent@test.com',
      parentName: 'Jane',
      childName: 'Tom',
      coachName: 'Mike',
      when: 'Monday 9 June, 10:00',
      location: 'Riverside Skatepark',
      invoiceUrl: 'https://checkout.shopify.com/invoice/abc123',
      deadline: 'Wednesday 11 June, 10:00'
    })
    expect(mockSend).toHaveBeenCalledOnce()
    const call = mockSend.mock.calls[0][0]
    expect(call.to).toBe('parent@test.com')
    expect(call.html).toContain('https://checkout.shopify.com/invoice/abc123')
    expect(call.html).toContain('Pay Now')
    expect(call.html).toContain('Wednesday 11 June')
    expect(call.html).toContain('approved')
  })

  it('sendAdminOrderNotification sends to admin with booking details and View Bookings button', async () => {
    await sendAdminOrderNotification({
      adminEmail: 'admin@test.com',
      coachName: 'Mike',
      childName: 'Tom',
      childAge: 8,
      parentName: 'Jane',
      parentEmail: 'parent@test.com',
      bookingType: 'private',
      when: 'Monday 9 June, 10:00 – 11:00',
      location: 'Riverside Skatepark',
      priceNzd: 120,
      shopifyOrderNumber: '1001'
    })
    expect(mockSend).toHaveBeenCalledOnce()
    const call = mockSend.mock.calls[0][0]
    expect(call.to).toBe('admin@test.com')
    expect(call.html).toContain('Mike')
    expect(call.html).toContain('#1001')
    expect(call.html).toContain('https://test.example.com/admin')
    expect(call.html).toContain('View Bookings')
    expect(call.html).toContain('$120')
  })

  it('sendCancellationEmail sends to parent with cancellation message', async () => {
    await sendCancellationEmail({
      parentEmail: 'parent@test.com',
      parentName: 'Jane',
      childName: 'Tom',
      when: 'Monday 9 June',
      coachName: 'Mike'
    })
    expect(mockSend).toHaveBeenCalledOnce()
    const call = mockSend.mock.calls[0][0]
    expect(call.to).toBe('parent@test.com')
    expect(call.html).toContain('cancelled')
    expect(call.html).toContain('Jane')
  })

  // New email function tests

  it('sendFriendGroupRequestConfirmation sends to organizer with manage and share links', async () => {
    await sendFriendGroupRequestConfirmation({
      parentEmail: 'organizer@test.com',
      parentName: 'Jane',
      childName: 'Tom',
      coachName: 'Mike',
      preferredDate: 'Monday 9 June 2025',
      preferredTime: '10:00',
      shareUrl: 'https://test.example.com/request/abc123',
      manageUrl: 'https://test.example.com/request/abc123/manage?token=xyz'
    })
    expect(mockSend).toHaveBeenCalledOnce()
    const call = mockSend.mock.calls[0][0]
    expect(call.to).toBe('organizer@test.com')
    expect(call.html).toContain('Tom')
    expect(call.html).toContain('Mike')
    expect(call.html).toContain('https://test.example.com/request/abc123')
    expect(call.html).toContain('https://test.example.com/request/abc123/manage?token=xyz')
  })

  it('sendFriendGroupRequestCoachNotification sends to coach with request details', async () => {
    await sendFriendGroupRequestCoachNotification({
      coachEmail: 'coach@test.com',
      coachName: 'Mike',
      parentName: 'Jane',
      parentEmail: 'organizer@test.com',
      childName: 'Tom',
      preferredDate: 'Monday 9 June 2025',
      preferredTime: '10:00',
      manageUrl: 'https://test.example.com/coach'
    })
    expect(mockSend).toHaveBeenCalledOnce()
    const call = mockSend.mock.calls[0][0]
    expect(call.to).toBe('coach@test.com')
    expect(call.html).toContain('Tom')
    expect(call.html).toContain('Jane')
    expect(call.html).toContain('https://test.example.com/coach')
  })

  it('sendFriendGroupRequestAdminNotification sends to admin with full request details', async () => {
    await sendFriendGroupRequestAdminNotification({
      adminEmail: 'admin@test.com',
      coachName: 'Mike',
      parentName: 'Jane',
      parentEmail: 'organizer@test.com',
      childName: 'Tom',
      preferredDate: 'Monday 9 June 2025',
      preferredTime: '10:00'
    })
    expect(mockSend).toHaveBeenCalledOnce()
    const call = mockSend.mock.calls[0][0]
    expect(call.to).toBe('admin@test.com')
    expect(call.html).toContain('Mike')
    expect(call.html).toContain('Tom')
    expect(call.html).toContain('https://test.example.com/admin')
  })

  it('sendFriendGroupSignupConfirmation sends to joiner with session details and share link', async () => {
    await sendFriendGroupSignupConfirmation({
      parentEmail: 'joiner@test.com',
      parentName: 'Sarah',
      childName: 'Alex',
      coachName: 'Mike',
      preferredDate: 'Monday 9 June 2025',
      preferredTime: '10:00',
      shareUrl: 'https://test.example.com/request/abc123'
    })
    expect(mockSend).toHaveBeenCalledOnce()
    const call = mockSend.mock.calls[0][0]
    expect(call.to).toBe('joiner@test.com')
    expect(call.html).toContain('Alex')
    expect(call.html).toContain('Mike')
    expect(call.html).toContain('https://test.example.com/request/abc123')
  })

  it('sendFriendGroupOrganizerNewSignup notifies organizer with count and manage link', async () => {
    await sendFriendGroupOrganizerNewSignup({
      organizerEmail: 'organizer@test.com',
      organizerName: 'Jane',
      newMemberName: 'Sarah',
      newChildName: 'Alex',
      signupCount: 2,
      minParticipants: 3,
      manageUrl: 'https://test.example.com/request/abc123/manage?token=xyz'
    })
    expect(mockSend).toHaveBeenCalledOnce()
    const call = mockSend.mock.calls[0][0]
    expect(call.to).toBe('organizer@test.com')
    expect(call.html).toContain('Sarah')
    expect(call.html).toContain('2')
    expect(call.html).toContain('https://test.example.com/request/abc123/manage?token=xyz')
    expect(call.html).toContain('Manage Group')
  })

  it('sendFriendGroupOrganizerNewSignup shows minimum met message when count reaches minimum', async () => {
    await sendFriendGroupOrganizerNewSignup({
      organizerEmail: 'organizer@test.com',
      organizerName: 'Jane',
      newMemberName: 'Sarah',
      newChildName: 'Alex',
      signupCount: 3,
      minParticipants: 3,
      manageUrl: 'https://test.example.com/request/abc123/manage?token=xyz'
    })
    const call = mockSend.mock.calls[0][0]
    expect(call.html).toContain('approve')
  })

  it('sendFriendGroupInvite sends to invited email with organizer name and share link', async () => {
    await sendFriendGroupInvite({
      toEmail: 'friend@test.com',
      organizerName: 'Jane',
      coachName: 'Mike',
      preferredDate: 'Monday 9 June 2025',
      preferredTime: '10:00',
      shareUrl: 'https://test.example.com/request/abc123'
    })
    expect(mockSend).toHaveBeenCalledOnce()
    const call = mockSend.mock.calls[0][0]
    expect(call.to).toBe('friend@test.com')
    expect(call.html).toContain('Jane')
    expect(call.html).toContain('Mike')
    expect(call.html).toContain('https://test.example.com/request/abc123')
    expect(call.subject).toContain('Jane')
  })

  it('sendPendingBookingCoach sends to coach with awaiting payment note', async () => {
    await sendPendingBookingCoach({
      coachEmail: 'coach@test.com',
      coachName: 'Mike',
      childName: 'Tom',
      childAge: 8,
      parentName: 'Jane',
      parentEmail: 'parent@test.com',
      bookingType: 'private',
      when: 'Monday 9 June, 10:00 – 11:00',
      location: 'Riverside Skatepark'
    })
    expect(mockSend).toHaveBeenCalledOnce()
    const call = mockSend.mock.calls[0][0]
    expect(call.to).toBe('coach@test.com')
    expect(call.html).toContain('Tom (age 8)')
    expect(call.html).toContain('Jane')
    expect(call.html).toContain("Payment hasn't been confirmed")
    expect(call.html).toContain('https://test.example.com/coach')
  })

  it('sendPendingBookingAdmin sends to admin with awaiting payment note and expiry warning', async () => {
    await sendPendingBookingAdmin({
      adminEmail: 'admin@test.com',
      coachName: 'Mike',
      childName: 'Tom',
      childAge: null,
      parentName: 'Jane',
      parentEmail: 'parent@test.com',
      bookingType: 'group',
      when: 'Monday 9 June, 10:00',
      location: 'Riverside Skatepark'
    })
    expect(mockSend).toHaveBeenCalledOnce()
    const call = mockSend.mock.calls[0][0]
    expect(call.to).toBe('admin@test.com')
    expect(call.html).toContain('Mike')
    expect(call.html).toContain('Tom')
    expect(call.html).not.toContain('(age ')
    expect(call.html).toContain('30 minutes')
    expect(call.html).toContain('https://test.example.com/admin')
  })
})
