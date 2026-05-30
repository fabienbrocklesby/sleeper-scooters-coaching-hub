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
  sendAdminOrderNotification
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

  it('sendFriendGroupApproved sends to signup with Book Your Spot button linking to coach page', async () => {
    await sendFriendGroupApproved({
      parentEmail: 'parent@test.com',
      parentName: 'Jane',
      childName: 'Tom',
      coachName: 'Mike',
      when: 'Monday 9 June, 10:00',
      location: 'Riverside Skatepark',
      coachId: 'coach-uuid-123'
    })
    expect(mockSend).toHaveBeenCalledOnce()
    const call = mockSend.mock.calls[0][0]
    expect(call.to).toBe('parent@test.com')
    expect(call.html).toContain('https://test.example.com/coaches/coach-uuid-123')
    expect(call.html).toContain('Book Your Spot')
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
})
