import twilio from "twilio";

const sendSMS = async (phone, message) => {
  try {
    // Check if Twilio credentials are configured
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const twilioPhone = process.env.TWILIO_PHONE_NUMBER;

    if (!accountSid || !authToken || !twilioPhone) {
      console.log("Twilio credentials not configured. SMS not sent.");
      console.log("Please set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER in .env");
      return false;
    }

    const client = twilio(accountSid, authToken);

    // Format phone number (add country code if not present)
    let formattedPhone = phone;
    if (!phone.startsWith("+")) {
      // Assuming Indian numbers, add +91
      formattedPhone = "+91" + phone;
    }

    const result = await client.messages.create({
      body: message,
      from: twilioPhone,
      to: formattedPhone,
    });

    console.log(`SMS sent successfully to ${formattedPhone}. SID: ${result.sid}`);
    return true;
  } catch (error) {
    console.error("Error sending SMS:", error.message);
    return false;
  }
};

export const sendBookingStatusSMS = async (phone, name, date, time, status) => {
  let statusMessage = "";
  
  switch (status) {
    case "Approved":
      statusMessage = "Your table booking has been APPROVED!";
      break;
    case "Cancelled":
      statusMessage = "Your table booking has been CANCELLED.";
      break;
    case "Pending":
      statusMessage = "Your table booking is now PENDING.";
      break;
    default:
      statusMessage = `Your booking status is: ${status}`;
  }

  const message = `Hello ${name}, ${statusMessage} Date: ${date}, Time: ${time}. Thank you for choosing our restaurant!`;

  return await sendSMS(phone, message);
};

export const sendDeliveryBoyLoginSMS = async (phone, name) => {
  const message = `Hello ${name}, You have successfully logged in as a Delivery Boy. This is Delivery Boy Login notification.`;
  return await sendSMS(phone, message);
};

export default sendSMS;

