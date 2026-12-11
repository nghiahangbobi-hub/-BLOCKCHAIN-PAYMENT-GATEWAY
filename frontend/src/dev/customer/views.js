export const resultCopy = {
  pending: ['Đang chờ xác minh', 'Chưa xác nhận Paid. Không gửi lại thanh toán khi đang chờ kết quả.'],
  success: ['Thanh toán thành công', 'Thanh toán đã được xác minh trong kịch bản mẫu.'],
  paid: ['Hóa đơn đã thanh toán', 'Không gửi lại thanh toán cho hóa đơn này.'],
  withdrawn: ['Merchant đã rút tiền', 'Hóa đơn đã hoàn tất thanh toán và rút tiền.'],
  failed: ['Thanh toán thất bại', 'Đọc lại hóa đơn trước khi xác nhận một yêu cầu mới.'],
  insufficient: ['Không đủ số dư', 'Kiểm tra MyUSD và ETH phí mạng trước khi tiếp tục.'],
  notfound: ['Không tìm thấy hóa đơn', 'Kiểm tra lại đường dẫn và định danh hóa đơn.'],
  recovering: ['Đang đồng bộ', 'Đọc lại trạng thái. Không tự gửi giao dịch.'],
  rejected: ['Bạn đã từ chối yêu cầu', 'Chưa gửi giao dịch. Kiểm tra lại trước khi xác nhận.'],
  rpc: ['Chưa đọc được blockchain', 'Lỗi kết nối không có nghĩa thanh toán thất bại.'],
  unknown: ['Chưa xác định kết quả', 'Không gửi lại khi chưa xác định kết quả giao dịch trước.'],
  network: ['Sai mạng', 'Hóa đơn này yêu cầu Sepolia.'],
}
export const customerViews = ['home', 'loading', 'loading-gta', 'catalog', 'empty', 'error', 'product', 'checkout', 'approve', 'ready', ...Object.keys(resultCopy), 'history', 'history-empty', 'documents', 'receipt', 'invoice', 'preparing', 'unavailable', 'forbidden', 'missing', 'nft', 'account', 'expired', 'changed', 'merchant', 'transaction']
