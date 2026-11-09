// Initial catalog data from the MVP requirements; application logic must not depend on these codes.
export const DEFAULT_ERROR_CODES = [
  { code: "S", label: "Không đồng bộ kích thước" },
  { code: "K", label: "Kích thước ngoài ngưỡng" },
  { code: "Z", label: "Độ cao ngoài ngưỡng / box bị bay, bị âm đường" },
  { code: "H", label: "Sai hướng" },
  { code: "J", label: "Nhảy ID" },
  { code: "T", label: "Sai kích thước" },
  { code: "D", label: "Khoảng cách quá xa" },
  { code: "F", label: "Thừa box" },
  { code: "M", label: "Missing (frame bị thiếu)" },
  { code: "P", label: "Sai vị trí (box lệch khỏi/cắt vào lidar point)" },
  { code: "A", label: "Sai Attribute" },
  { code: "O", label: "Chồng lấn (mã của tool, giữ nguyên)" },
] as const;
