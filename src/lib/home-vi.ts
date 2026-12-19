import { navigation } from "./content";

export const homeNavigation = navigation.map((item, i) => ({
  ...item,
  label: [
    "Dịch vụ",
    "Bảng giá",
    "Thành quả",
    "Tin tức",
    "Giới thiệu",
    "Thương hiệu",
  ][i],
}));

export const homeVi = {
  process: [
    {
      title: "Chọn dịch vụ",
      description: "Chọn dịch vụ phù hợp với nhu cầu và tình trạng xe của bạn.",
    },
    {
      title: "Liên hệ hoặc ghé gara",
      description:
        "Gọi trước để được tư vấn dịch vụ và sắp xếp thời gian đưa xe đến.",
    },
    {
      title: "Kiểm tra và báo giá",
      description:
        "Chúng tôi kiểm tra xe, tư vấn hạng mục, báo chi phí và thời gian hoàn thành.",
    },
    {
      title: "Nhận xe và kiểm tra",
      description:
        "Khi hoàn tất, chúng tôi sẽ liên hệ để bạn đến nhận xe, kiểm tra kết quả và thanh toán.",
    },
  ],
  benefits: [
    {
      title: "Kỹ thuật viên giàu kinh nghiệm",
      description: "Am hiểu nhiều dòng xe và quy trình chăm sóc chuyên sâu.",
    },
    {
      title: "Thiết bị chuyên nghiệp",
      description: "Trang bị đầy đủ cho vệ sinh, hiệu chỉnh và bảo vệ xe.",
    },
    {
      title: "Sản phẩm chất lượng",
      description: "Lựa chọn kỹ lưỡng, phù hợp với từng bề mặt và dịch vụ.",
    },
    {
      title: "Tư vấn rõ ràng",
      description: "Kiểm tra tình trạng xe trước khi đề xuất dịch vụ phù hợp.",
    },
    {
      title: "Cam kết hài lòng",
      description: "Tận tâm với từng công việc và trải nghiệm của bạn.",
    },
    {
      title: "Lịch hẹn linh hoạt",
      description: "Sắp xếp thời gian chăm sóc xe phù hợp với bạn.",
    },
  ],
  faq: [
    {
      question: "Có cần đặt lịch trước không?",
      answer:
        "Một số dịch vụ có thể tiếp nhận trực tiếp. Với phủ ceramic, hiệu chỉnh sơn, dán PPF và phim cách nhiệt, bạn nên gọi trước.",
    },
    {
      question: "Có thể mang xe đến ngay không?",
      answer:
        "Có. Khả năng tiếp nhận tùy vào dịch vụ và lượng xe tại gara trong ngày.",
    },
    {
      question: "Chăm sóc xe mất bao lâu?",
      answer:
        "Thời gian tùy vào dịch vụ, kích thước và tình trạng thực tế của xe.",
    },
    {
      question: "Lớp phủ ceramic bền bao lâu?",
      answer:
        "Độ bền tùy vào loại phủ, cách sử dụng xe, chế độ chăm sóc và môi trường.",
    },
    {
      question: "Giá có thay đổi theo kích thước xe không?",
      answer: "Có. Xe lớn hoặc cần vệ sinh, xử lý thêm có thể có mức giá khác.",
    },
    {
      question: "Dịch vụ nào nên đặt lịch trước?",
      answer:
        "Bạn nên đặt trước khi hiệu chỉnh sơn, phủ ceramic, dán PPF, dán phim cách nhiệt hoặc chăm sóc xe chuyên sâu.",
    },
    {
      question: "Gara có nhận xe cũ không?",
      answer:
        "Có. Chúng tôi sẽ kiểm tra và tư vấn cách vệ sinh, phục hồi hoặc bảo vệ phù hợp.",
    },
    {
      question: "Có thể nhận xe trong ngày không?",
      answer:
        "Một số dịch vụ hoàn thành trong ngày. Các hạng mục chuyên sâu hoặc bảo vệ xe có thể cần thêm thời gian.",
    },
  ],
};
