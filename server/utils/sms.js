// SMS pathano. Provider bodlate shudhu ei file bodlaw.
export async function sendSms(phone, message) {
  if (process.env.SMS_DEV_MODE === 'true') { console.log(`[DEV SMS] ${phone}: ${message}`); return; }
  const q = new URLSearchParams({ api_key: process.env.SMS_API_KEY, type: 'text', number: `88${phone}`, senderid: process.env.SMS_SENDER_ID, message });
  const r = await fetch(`${process.env.SMS_API_URL}?${q}`);
  if (!r.ok) throw Object.assign(new Error('Could not send SMS. Try again.'), { status: 502 });
}
