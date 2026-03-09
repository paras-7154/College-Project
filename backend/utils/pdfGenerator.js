import PDFDocument from "pdfkit";

export const generatePDF = (orderData) => {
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

      // Order Details
      doc.fontSize(14).font("Helvetica-Bold").text("Order Details");
      doc.moveDown(0.5);
      doc.fontSize(11).font("Helvetica");
      doc.text(`Order ID: ${orderData.order._id}`);
      doc.text(`Order Date: ${new Date(orderData.order.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      })}`);
      doc.text(`Status: ${orderData.order.status}`);
      doc.moveDown();

      // Customer Details
      doc.fontSize(14).font("Helvetica-Bold").text("Customer Details");
      doc.moveDown(0.5);
      doc.fontSize(11).font("Helvetica");
      doc.text(`Name: ${orderData.user.name}`);
      doc.text(`Email: ${orderData.user.email}`);
      if (orderData.order.address) {
        doc.text(`Delivery Address: ${orderData.order.address}`);
      }
      if (orderData.order.customerPhone) {
        doc.text(`Phone: ${orderData.order.customerPhone}`);
      }
      doc.moveDown();

      // Horizontal line
      doc.strokeColor("#000").lineWidth(1).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown();

      // Items Table Header
      doc.fontSize(14).font("Helvetica-Bold").text("Order Items");
      doc.moveDown(0.5);

      const tableTop = doc.y;
      const itemColX = 50;
      const qtyColX = 300;
      const priceColX = 380;
      const totalColX = 470;

      // Table Header
      doc.fontSize(11).font("Helvetica-Bold");
      doc.text("Item", itemColX, tableTop);
      doc.text("Qty", qtyColX, tableTop);
      doc.text("Price (₹)", priceColX, tableTop);
      doc.text("Total (₹)", totalColX, tableTop);
      
      doc.moveDown();
      doc.strokeColor("#000").lineWidth(0.5).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.5);

      // Table Rows
      doc.font("Helvetica").fontSize(10);
      let yPos = doc.y;
      
      orderData.order.items.forEach((item, index) => {
        const itemName = item.menuItem?.name || "Unknown Item";
        const quantity = item.quantity;
        const price = item.menuItem?.price || 0;
        const itemTotal = price * quantity;

        doc.text(itemName, itemColX, yPos);
        doc.text(quantity.toString(), qtyColX, yPos);
        doc.text(price.toFixed(2), priceColX, yPos);
        doc.text(itemTotal.toFixed(2), totalColX, yPos);
        
        yPos += 20;
      });

      doc.moveDown(yPos - doc.y + 10);

      // Horizontal line
      doc.strokeColor("#000").lineWidth(1).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown();

      // Totals
      const totalsY = doc.y;
      doc.fontSize(12).font("Helvetica");
      
      // Subtotal
      doc.text("Subtotal:", 350, totalsY);
      doc.text(`₹${orderData.order.totalAmount.toFixed(2)}`, 470, totalsY);
      doc.moveDown();

      // Delivery Fee
      if (orderData.order.deliveryFee > 0) {
        doc.text("Delivery Fee:", 350, doc.y);
        doc.text(`₹${orderData.order.deliveryFee.toFixed(2)}`, 470, doc.y - 20);
        doc.moveDown();
      }

      // Grand Total
      const grandTotal = orderData.order.totalAmount + (orderData.order.deliveryFee || 0);
      doc.fontSize(14).font("Helvetica-Bold");
      doc.text("Grand Total:", 350, doc.y);
      doc.text(`₹${grandTotal.toFixed(2)}`, 470, doc.y);
      doc.moveDown(2);

      // Payment Details
      doc.fontSize(11).font("Helvetica");
      doc.text(`Payment Method: ${orderData.order.paymentMethod || "Cash on Delivery"}`);
      doc.text(`Payment Status: ${orderData.order.paymentStatus || "Pending"}`);
      doc.moveDown(2);

      // Footer
      doc.fontSize(10).font("Helvetica-Oblique").text("Thank you for your order!", {
        align: "center",
      });
      doc.text("Please visit again!", { align: "center" });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

