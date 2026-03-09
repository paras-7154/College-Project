import PDFDocument from "pdfkit";

export const generateBookingPDF = (bookingData) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const chunks = [];

      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => {
        const result = Buffer.concat(chunks);
        resolve(result);
      });
      doc.on("error", reject);

      // Restaurant Header
      doc.fontSize(25).font("Helvetica-Bold").text("Radiant Hotel", {
        align: "center",
      });
      doc.moveDown(0.5);
      doc.fontSize(12).font("Helvetica").text("123 Food Street, City, State - 123456", {
        align: "center",
      });
      doc.text("Phone: +91 9876543210 | Email: info@radianthotel.com", {
        align: "center",
      });
      doc.moveDown();

      // Horizontal line
      doc.strokeColor("#000").lineWidth(1).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown();

      // Booking Title
      doc.fontSize(18).font("Helvetica-Bold").text("Table Booking Confirmation", {
        align: "center",
      });
      doc.moveDown();

      // Booking Details
      doc.fontSize(14).font("Helvetica-Bold").text("Booking Details");
      doc.moveDown(0.5);
      doc.fontSize(11).font("Helvetica");
      doc.text(`Booking ID: ${bookingData.booking._id}`);
      doc.text(`Booking Date: ${new Date(bookingData.booking.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      })}`);
      doc.text(`Status: ${bookingData.booking.status}`);
      doc.moveDown();

      // Customer Details
      doc.fontSize(14).font("Helvetica-Bold").text("Customer Details");
      doc.moveDown(0.5);
      doc.fontSize(11).font("Helvetica");
      doc.text(`Name: ${bookingData.booking.name}`);
      doc.text(`Phone: ${bookingData.booking.phone}`);
      doc.moveDown();

      // Table Details
      doc.fontSize(14).font("Helvetica-Bold").text("Table Reservation Details");
      doc.moveDown(0.5);
      doc.fontSize(11).font("Helvetica");
      doc.text(`Date: ${new Date(bookingData.booking.date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric"
      })}`);
      doc.text(`Time: ${bookingData.booking.time}`);
      doc.text(`Number of Guests: ${bookingData.booking.numberOfPeople}`);
      
      if (bookingData.booking.note) {
        doc.moveDown(0.5);
        doc.text(`Special Note: ${bookingData.booking.note}`);
      }
      
      doc.moveDown(2);

      // Horizontal line
      doc.strokeColor("#000").lineWidth(1).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown();

      // Booking Summary
      doc.fontSize(14).font("Helvetica-Bold").text("Booking Summary");
      doc.moveDown(0.5);
      doc.fontSize(11).font("Helvetica");
      
      const summaryY = doc.y;
      doc.text("Reservation:", 50, summaryY);
      doc.text(`${bookingData.booking.numberOfPeople} Guests`, 200, summaryY);
      
      doc.moveDown();
      doc.text("Status:", 50, doc.y);
      doc.text(`${bookingData.booking.status}`, 200, doc.y - 20);
      
      doc.moveDown(2);

      // Footer
      doc.fontSize(10).font("Helvetica-Oblique").text("Thank you for your reservation!", {
        align: "center",
      });
      doc.text("Please arrive on time. For any modifications or cancellations, contact us.", { align: "center" });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

