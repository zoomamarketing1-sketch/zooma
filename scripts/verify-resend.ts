import { getMailProvider, ResendEmailProvider } from '../src/modules/notifications/infrastructure/mail'

async function main() {
  if (process.env.APP_ENV !== 'preview') {
    console.error('ERROR: verify-resend requires APP_ENV=preview')
    process.exit(1)
  }

  if (process.env.ALLOW_EXTERNAL_EMAIL_TEST !== 'true') {
    console.error('ERROR: verify-resend requires ALLOW_EXTERNAL_EMAIL_TEST=true')
    process.exit(1)
  }

  if (process.env.CI === 'true') {
    console.error('ERROR: verify-resend is forbidden in CI environments')
    process.exit(1)
  }

  const recipient = process.env.RESEND_TEST_RECIPIENT
  if (!recipient || recipient !== 'zoomamarketing1@gmail.com') {
    console.error('ERROR: verify-resend requires RESEND_TEST_RECIPIENT to be the approved address')
    process.exit(1)
  }

  // Force EMAIL_PROVIDER=resend for this test
  process.env.EMAIL_PROVIDER = 'resend'
  
  const provider = getMailProvider()
  if (!(provider instanceof ResendEmailProvider)) {
    console.error('ERROR: provider is not ResendEmailProvider')
    process.exit(1)
  }

  console.log('Sending verification email to approved recipient...')
  
  const result = await provider.send({
    to: recipient,
    subject: 'ZOOMA Phase 6D: Resend Integration Verification',
    html: '<div dir="rtl"><h2>تأكيد تكامل البريد الإلكتروني</h2><p>هذه رسالة اختبار للتحقق من تكامل خدمة Resend في بيئة Preview.</p></div>',
    idempotencyKey: `verify-${Date.now()}`
  })

  if (result.error) {
    console.error('ERROR: Provider failed with error:', result.error)
    process.exit(1)
  }

  console.log('SUCCESS: Email sent successfully.')
  console.log('Provider Message ID:', result.messageId)
}

main().catch(err => {
  console.error('UNEXPECTED ERROR:', err.message)
  process.exit(1)
})
