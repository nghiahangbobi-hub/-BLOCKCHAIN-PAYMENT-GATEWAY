// Presentation fixtures sourced from Figma; these are not API status enums.
export const paymentDesigns = {
  paid: {
    node: '18:1814', label: 'Paid', tone: 'success', invoiceStatus: 'Paid', complete: true,
    title: 'Hóa đơn đã được thanh toán',
    body: 'Hóa đơn này không thể thanh toán thêm. Chứng từ riêng tư cần đúng ví có quyền.',
    action: 'Xem hóa đơn',
  },
  withdrawn: {
    node: '18:1880', label: 'Withdrawn', tone: 'success', invoiceStatus: 'Withdrawn', complete: true,
    title: 'Merchant đã rút tiền',
    body: 'Hóa đơn đã được thanh toán và Merchant đã rút tiền. Đây không phải trạng thái hoàn tiền.',
    action: 'Xem hóa đơn',
  },
  insufficient: {
    node: '18:1546', label: 'Insufficient', tone: 'error',
    title: 'Số dư MyUSD chưa đủ',
    body: 'Cần {amount} MyUSD để thanh toán. Số dư ví mẫu: 10.00 MyUSD.',
    action: 'Kiểm tra lại số dư',
  },
  unknown: {
    node: '18:1212', label: 'Unknown', tone: 'waiting', blocked: true,
    title: 'Chưa xác định được kết quả',
    body: 'Chưa đọc được kết quả giao dịch. Hãy kiểm tra lại trước khi thực hiện tiếp.',
    action: 'Kiểm tra lại trạng thái',
  },
}

export const documentDesigns = {
  preparing: {
    node: '19:2834', heading: 'Chứng từ hóa đơn', label: 'Documents', tone: 'waiting', payment: true,
    title: 'Biên nhận đang được chuẩn bị',
    body: 'Thanh toán đã thành công. Bạn không cần thanh toán lại.', action: 'Kiểm tra biên nhận',
  },
  unavailable: {
    node: '19:2875', heading: 'Chứng từ hóa đơn', label: 'Documents', tone: 'error', payment: true,
    title: 'Chưa tải được biên nhận',
    body: 'Tài liệu hiện chưa truy xuất được. Trạng thái thanh toán vẫn được giữ.', action: 'Thử tải lại',
  },
  missing: {
    node: '19:2915', heading: 'Chứng từ hóa đơn', label: 'Documents', tone: 'waiting', payment: true,
    title: 'Chưa có tài liệu để hiển thị',
    body: 'Hệ thống chưa có tài liệu hoặc CID phù hợp cho hóa đơn này.', action: 'Kiểm tra lại',
  },
  forbidden: {
    node: '19:2955', heading: 'Xác thực ví', label: 'Auth', tone: 'error',
    title: 'Ví này không có quyền xem tài liệu',
    body: 'Hãy đăng nhập bằng ví đã thanh toán hóa đơn tương ứng.', action: 'Đổi ví',
  },
  expired: {
    node: '19:2994', heading: 'Xác thực ví', label: 'Auth', tone: 'waiting',
    title: 'Phiên đăng nhập đã hết hạn',
    body: 'Đăng nhập lại để tiếp tục xem hóa đơn và tài liệu riêng tư.', action: 'Đăng nhập lại',
  },
}
