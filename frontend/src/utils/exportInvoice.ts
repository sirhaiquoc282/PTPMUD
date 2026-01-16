import jsPDF from 'jspdf';
import { formatVNDShort } from './formatCurrency';

interface InvoiceData {
  bookingCode: string;
  guestName: string;
  guestPhone?: string;
  checkInDate: string;
  checkOutDate: string;
  paymentMethod: string;
  rooms: Array<{
    roomNumber?: string;
    roomId?: string;
    branchName?: string;
    pricePerNight: number;
  }>;
  services?: Array<{
    serviceName?: string;
    serviceId?: string;
    quantity: number;
    unitPrice: number;
    status?: string;
  }>;
  totalCost: number;
  deposit: number;
  finalAmount: number;
}

export const exportInvoiceToPDF = (data: InvoiceData) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  let yPos = margin;

  // Header
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('HÓA ĐƠN THANH TOÁN', pageWidth / 2, yPos, { align: 'center' });
  yPos += 10;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Mã đặt phòng: ${data.bookingCode}`, margin, yPos);
  yPos += 5;
  doc.text(`Ngày xuất: ${new Date().toLocaleDateString('vi-VN')}`, margin, yPos);
  yPos += 10;

  // Guest info
  doc.setFont('helvetica', 'bold');
  doc.text('Thông tin khách hàng:', margin, yPos);
  yPos += 5;
  doc.setFont('helvetica', 'normal');
  doc.text(`Tên: ${data.guestName}`, margin, yPos);
  yPos += 5;
  if (data.guestPhone) {
    doc.text(`Số điện thoại: ${data.guestPhone}`, margin, yPos);
    yPos += 5;
  }
  doc.text(`Phương thức thanh toán: ${data.paymentMethod}`, margin, yPos);
  yPos += 10;

  // Rooms
  doc.setFont('helvetica', 'bold');
  doc.text('Phòng:', margin, yPos);
  yPos += 5;
  doc.setFont('helvetica', 'normal');
  
  const nights = Math.ceil(
    (new Date(data.checkOutDate).getTime() - new Date(data.checkInDate).getTime()) / (1000 * 60 * 60 * 24)
  );

  data.rooms.forEach((room) => {
    const roomNumber = room.roomNumber || (room.roomId ? `#${room.roomId.substring(0, 8)}` : 'N/A');
    const roomTotal = room.pricePerNight * nights;
    let roomText = `Phòng ${roomNumber} - ${nights} đêm: ${formatVNDShort(roomTotal)}`;
    if (room.branchName) {
      roomText = `Phòng ${roomNumber} (${room.branchName}) - ${nights} đêm: ${formatVNDShort(roomTotal)}`;
    }
    doc.text(roomText, margin + 5, yPos);
    yPos += 5;
  });

  yPos += 5;

  // Services
  if (data.services && data.services.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.text('Dịch vụ:', margin, yPos);
    yPos += 5;
    doc.setFont('helvetica', 'normal');

    data.services
      .filter((s) => (s.status || 'Active') === 'Active')
      .forEach((service) => {
        const serviceName = service.serviceName || (service.serviceId ? `Service #${service.serviceId.substring(0, 8)}` : 'N/A');
        const serviceTotal = service.unitPrice * service.quantity;
        doc.text(`${serviceName} x ${service.quantity}: ${formatVNDShort(serviceTotal)}`, margin + 5, yPos);
        yPos += 5;
      });

    yPos += 5;
  }

  // Summary
  doc.setFont('helvetica', 'bold');
  doc.text('Tổng kết:', margin, yPos);
  yPos += 5;
  doc.setFont('helvetica', 'normal');
  doc.text(`Tạm tính: ${formatVNDShort(data.totalCost)}`, margin + 5, yPos);
  yPos += 5;
  doc.text(`Đã đặt cọc: -${formatVNDShort(data.deposit)}`, margin + 5, yPos);
  yPos += 5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`Tổng cộng: ${formatVNDShort(data.finalAmount)}`, margin + 5, yPos);
  yPos += 10;

  // Footer
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Cảm ơn quý khách đã sử dụng dịch vụ!', pageWidth / 2, yPos, { align: 'center' });

  // Save PDF
  doc.save(`HoaDon_${data.bookingCode}_${Date.now()}.pdf`);
};

