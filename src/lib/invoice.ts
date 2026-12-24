import type { Booking } from "./api";
import { formatDate, formatHours } from "./format";

export async function downloadInvoice(booking: Booking) {
  // Loaded on the first click, so the dashboards do not carry the PDF library
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF();

  pdf.setFontSize(20).text("KhelaHobe - Invoice", 20, 25);
  pdf.setFontSize(12);
  const rows = [
    ["Invoice no", `KH-${booking.id}`],
    ["Transaction ID", booking.transactionId ?? ""],
    ["Player", booking.playerName],
    ["Turf", `${booking.turfName}, ${booking.city}`],
    ["Date", formatDate(booking.date)],
    ["Time", formatHours(booking.startHour, booking.endHour)],
    // The built-in PDF font has no Taka sign
    ["Amount paid", `BDT ${booking.amount.toLocaleString("en-US")}`],
  ];
  rows.forEach(([label, value], index) => {
    pdf.text(label, 20, 45 + index * 10);
    pdf.text(value, 70, 45 + index * 10);
  });
  pdf.save(`invoice-KH-${booking.id}.pdf`);
}
