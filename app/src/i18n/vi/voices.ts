import type { Messages } from "../en";

const voices: Messages["voices"] = {
  seo: {
    title: "Chuyển văn bản thành giọng nói, nhân bản giọng và kịch bản | Mirli",
    description:
      "Chuyển văn bản thành giọng nói, nhân bản giọng và kịch bản nhiều người nói ngay trên máy của bạn. {count} mô hình giọng nói trọng số mở, mỗi mô hình kèm giấy phép. Một số chỉ dùng phi thương mại.",
  },
  hero: {
    badge: "Văn bản thành giọng nói · nhân bản giọng · cục bộ",
    title: "Chuyển văn bản thành giọng nói, nhân bản giọng và kịch bản",
    lede: "Gõ một câu và nhận về bản đọc thành một đoạn âm thanh trong thư viện. Nhân bản giọng từ file WAV bạn tải lên hoặc từ âm thanh đã tạo, rồi dùng nó ở bất cứ đâu một giọng có sẵn dùng được. Viết kịch bản với người nói, khoảng ngừng và cách thể hiện, studio sẽ đọc từng câu lên một dòng thời gian bạn có thể sắp xếp lại. Tất cả chạy trên máy của bạn, với các mô hình trọng số mở do bạn chọn và tải.",
    install: "Hướng dẫn cài đặt",
    models: "Xem các mô hình giọng nói",
  },
  storyCaption:
    "Mỗi câu trong kịch bản là một đoạn âm thanh trên làn của người nói. Kéo một đoạn lên trước và kịch bản tự sắp xếp lại theo: dòng thời gian quyết định thứ tự đọc.",
  oneLine: {
    title: "Một câu, một đoạn âm thanh",
    lede: "Trường hợp đơn giản nhất là đọc một lần.",
    library:
      "Gõ một câu, chọn giọng, bấm Speak. Kết quả là một âm thanh bình thường trong thư viện: bạn có thể gắn thẻ, tìm kiếm, xuất ra WAV, và nó vẫn ở đó sau khi bạn rời trang.",
    delivery:
      "Cách thể hiện được đặt riêng với nội dung. Viết <code>{cue}</code> vào nội dung sẽ khiến mô hình đọc to từ “{word}”, nên cách thể hiện có điều khiển riêng. Mirli đọc bảng tham số của từng họ mô hình, và các điều khiển bạn thấy là những gì mô hình đó chấp nhận. Mô hình không có điều khiển thể hiện thì không hiện gì.",
  },
  hear: {
    title: "Nghe thử một giọng",
    lede: "Phần mở đầu một bài viết trên blog của trang này, do một giọng trên Chatterbox đọc.",
  },
  stories: {
    title: "Kịch bản được lưu lại",
    lede: "Một story (câu chuyện) là danh sách các câu có thứ tự. Mỗi câu có một chỗ trong kịch bản và một vị trí trên dòng thời gian.",
    perLine:
      "Viết các câu, gán người nói cho từng câu, và lồng tiếng từng câu một. Việc tạo diễn ra theo từng câu, nên khi một lượt đọc bị lỗi (đọc sai một từ, giọng đều đều) bạn chỉ tạo lại câu đó và giữ nguyên phần còn lại.",
    timeline:
      "Các câu nằm trên dòng thời gian nhiều track. Bạn có thể di chuyển, cắt, sắp xếp lại các đoạn và tắt tiếng một làn. Khi xong, story được xuất thành một file WAV đã trộn. Xóa một story vẫn giữ âm thanh của nó trong thư viện, trừ khi bạn chọn xóa luôn.",
    fromAudio:
      "Một story cũng có thể bắt đầu từ âm thanh có sẵn: đưa vào một âm thanh trong thư viện và nó mở ra thành story, có thể tách thành các stem, mỗi stem một làn.",
  },
  cast: {
    title: "Xây dựng dàn giọng",
    lede: "Giọng nói có thư viện riêng. Chọn một giọng có sẵn hoặc nhân bản từ một đoạn âm thanh.",
    builtIn: {
      title: "Giọng có sẵn",
      body: "Nhiều họ mô hình đi kèm các giọng có tên. Lưu một giọng sẽ cho nó tên và ghi chú của riêng bạn, để bạn phân vai “người điều phối mệt mỏi” trong mọi kịch bản và luôn nhận được cùng một giọng.",
    },
    cloned: {
      title: "Giọng nhân bản",
      body: "Các mô hình hỗ trợ nhân bản nhận một đoạn tham chiếu (âm thanh có sẵn trong thư viện, hoặc file WAV bạn tải lên) và đọc văn bản mới bằng giọng đó. Trong Voice Lab, bạn nghe thử từng giọng bằng một lượt đọc mẫu trước khi dùng trong kịch bản.",
    },
    consent:
      "Hầu như không giấy phép mô hình nào ở đây yêu cầu sự cho phép của người nói trước khi bạn nhân bản giọng của họ. Việc xin sự đồng ý đó là trách nhiệm của bạn.",
  },
  tuning: {
    title: "Điều khiển cho từng mô hình",
    lede: "Bảng tham số được dựng từ những gì mỗi mô hình chấp nhận. Đổi mô hình thì các điều khiển được dựng lại.",
    definitions:
      "Mirli có sẵn định nghĩa tham số cho <num>29 họ mô hình</num>, tổng cộng <num>165 điều khiển</num>, gồm thanh trượt, ô số, công tắc, lựa chọn và ô văn bản. Chúng được lấy từ chính file tham số của audio.cpp và đối chiếu với mã nguồn của từng họ. Thiết lập cách thể hiện (“câu này nên đọc thế nào”) và thiết lập bộ lấy mẫu (“bộ lấy mẫu nên làm việc kỹ đến đâu”) được nhóm riêng.",
    unknownKeys:
      "Đây là các tùy chọn của yêu cầu, và audio.cpp lặng lẽ chấp nhận khóa lạ, nên một tham số viết sai sẽ không báo lỗi. Vì bảng được dựng từ định nghĩa thật, nó không bao giờ hiện điều khiển mà mô hình sẽ bỏ qua.",
    demo: "Bản demo cho thấy hai hành vi của ứng dụng. Một số tham số không có tác dụng cho đến khi tham số khác được bật, nên các điều khiển phụ thuộc sẽ mờ đi cho đến khi điều kiện được đặt. Chỉ những giá trị bạn thay đổi mới được gửi: nếu không đổi gì, yêu cầu không mang tùy chọn nào và mô hình dùng mặc định của nó.",
    shared:
      "Cùng một bảng này điều khiển cả hiệu ứng âm thanh và nhạc. Nó được giới thiệu ở đây vì mô hình giọng nói có nhiều thứ để tinh chỉnh nhất.",
  },
  agents: {
    title: "Agent cũng viết và lồng tiếng kịch bản được",
    lede: "Các công cụ story nằm trên cùng giao diện MCP như mọi thứ khác trong Mirli.",
    tools:
      "Một agent đã kết nối có thể đọc một câu lẻ, tạo story, thêm câu kèm người nói và cách thể hiện cho từng câu, chỉnh sửa và lồng tiếng kết quả, qua đúng các endpoint mà ứng dụng dùng. Mọi file tạo ra đều trả về kèm đường dẫn tuyệt đối, nên agent có thể chuyển lời dẫn cho ffmpeg hoặc đưa vào dự án video.",
    live: "Trang story giữ một kết nối trực tiếp, nên các câu agent viết hiện ra ngay khi được viết, không cần tải lại. Trang Agents ghi nhận mỗi lệnh gọi theo client đã thực hiện nó.",
  },
  models: {
    title: "{count} mô hình giọng nói, mỗi mô hình kèm giấy phép và trạng thái kiểm chứng",
    lede: "Giọng nói là hạng mục lớn nhất trong danh mục: {count}/{total} mô hình là chuyển văn bản thành giọng nói, chuyển đổi giọng hoặc nhân bản giọng. Giấy phép của chúng cũng khác nhau nhiều nhất.",
    verified: {
      other:
        "Mọi mô hình giọng nói trong danh mục đều phải tự bật: nó chỉ xuất hiện trong bộ chọn của ứng dụng sau khi bạn bật trên trang Models. Đã kiểm chứng đầy đủ: {count}/{total} mô hình; số còn lại lấy từ danh sách mô hình đi kèm audio.cpp và được đánh dấu chưa kiểm chứng. Trang của mỗi mô hình đều ghi rõ.",
    },
    licences:
      "Giấy phép rất khác nhau. Trong {count} mô hình: {nonCommercial} chỉ dùng phi thương mại, {conditional} cho phép sử dụng thương mại kèm điều kiện (giới hạn doanh thu, nghĩa vụ ghi công, giấy phép theo từng giọng), và {unknown} chưa xác nhận được giấy phép nên được coi là phi thương mại. Với công việc thương mại, hãy đọc mục của đúng mô hình đó trước khi tạo bất cứ thứ gì bạn định phát hành.",
    cta: "Đọc phân tích giấy phép trên /models",
  },
  close: {
    eyebrow: "Chạy thử",
    title: "Giọng nói có sẵn trong ứng dụng",
    body: "Voice Studio, story và Voice Lab là một phần của Mirli. Chúng dùng cùng máy chủ cục bộ ở <code>{address}</code> và cùng thư viện, không cần tài khoản. Trước lượt đọc đầu tiên, bạn cần một mô hình chuyển văn bản thành giọng nói. Hãy kiểm tra giấy phép trước: giấy phép giọng nói khác nhau nhiều hơn bất kỳ hạng mục nào khác trong danh mục.",
    install: "Hướng dẫn cài đặt",
    models: "Xem các mô hình",
    studio: "Studio",
  },
};

export default voices;
