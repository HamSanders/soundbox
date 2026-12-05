import type { Messages } from "../en";

const mcp: Messages["mcp"] = {
  seo: {
    title: "Máy chủ MCP để tạo âm thanh cục bộ | Mirli",
    description:
      "Kết nối Claude Code, Claude Desktop, Cursor hay bất kỳ MCP client nào với Mirli chỉ bằng một dòng. Hiệu ứng âm thanh, nhạc và giọng nói được tạo trên GPU của bạn và trả về dưới dạng đường dẫn file tuyệt đối. Không khóa API, không tài khoản, không tính phí theo lượt tạo.",
    imageAlt: "Lệnh duy nhất để kết nối Claude Code với máy chủ MCP của Mirli",
  },
  hero: {
    eyebrow: "Máy chủ MCP",
    title: "Trao cho agent của bạn một phòng thu",
    lede: "Hiệu ứng âm thanh, nhạc và giọng nói, được tạo ngay trên máy của bạn và trả về dưới dạng đường dẫn file mà agent dùng được ngay. Một dòng là kết nối được Claude, Cursor, VS Code, Codex hay bất kỳ MCP client nào.",
    facts: {
      noKey: "Không khóa API, không tài khoản",
      free: "Tạo bao nhiêu cũng miễn phí",
      gpu: "Chạy trên GPU của bạn",
      paths: "Trả về đường dẫn file",
    },
    download: "Tải Mirli",
    reference: "Tài liệu công cụ",
    running:
      "Mirli phải đang chạy: máy chủ nằm trong ứng dụng, ở <code>127.0.0.1:17494</code>. Không có gì rời khỏi máy của bạn.",
  },
  setup: {
    title: "Thiết lập client",
    intro:
      "Hãy cài và mở Mirli trước (<install>hướng dẫn cài đặt</install> có phần tải trọng số mô hình). Không có tiến trình nền riêng: ứng dụng đang chạy thì máy chủ đang chạy. Sau đó chọn client của bạn. Mỗi mục đều đã được đối chiếu với tài liệu MCP của chính nhà cung cấp, liên kết ở cuối mỗi mục.",
    then: "Sau đó yêu cầu một âm thanh bằng ngôn ngữ thông thường, ví dụ: “{prompt}”",
  },
  path: {
    title: "Thứ trả về là một đường dẫn",
    body: "Mọi kết quả từ <code>soundbox.generate</code> đều mang đường dẫn tuyệt đối tới một file WAV trên ổ đĩa của bạn. Agent không phải giải mã base64, không có URL ký số hết hạn, và không có id phải đổi lấy dữ liệu bằng lệnh gọi thứ hai. Bước tiếp theo của nó chỉ là thao tác shell thông thường:",
    copy: "Chép ví dụ ffmpeg",
    why: "Cách này hoạt động vì agent và Mirli chạy trên cùng một máy và dùng chung hệ thống file.",
  },
  example: {
    title: "Một ví dụ cụ thể",
    intro: "Một lượt hội thoại, một lệnh gọi công cụ, tạo ra một file, đúng như hiện trong khung chat của agent.",
    hear: "Nghe một tiếng cửa tương tự",
    caption:
      "Bước thứ hai chỉ là lệnh sao chép shell thông thường, vì bước đầu đã trả về một đường dẫn trên cùng ổ đĩa. Lời thoại trong chat được viết cho minh họa này; lệnh gọi và dạng kết quả là thật.",
    longer: "Muốn xem một phiên dài hơn, hãy xem <post>Claude Code làm sáu âm thanh cho một game Godot</post>, có cả các lệnh gọi thật, một đoạn jingle bị hỏng và lần làm lại.",
  },
  skills: {
    title: "Kỹ năng",
    body: "Mirli còn đi kèm ba kỹ năng agent. Một cái làm từng hiệu ứng âm thanh, một cái viết và lồng tiếng cho cảnh và câu chuyện, còn một cái làm trọn một lượt âm thanh: đọc mã của game, xác định mọi âm thanh cần có, tạo ra rồi gắn vào. Cài từ trang Agents của ứng dụng, hoặc bằng <code>soundbox skills install</code>, và Claude Code sẽ dùng được. Cursor và Codex dùng chung các kỹ năng này. <docs>Kỹ năng hoạt động thế nào</docs>.",
  },
  tools: {
    title: "Các công cụ agent nhận được",
    intro:
      "Tổng cộng {tools} công cụ, chia thành {groups} nhóm. Tham số, giá trị mặc định và dạng trả về có trong <reference>tài liệu công cụ</reference>.",
    slow: "chậm",
    destructive: "xóa dữ liệu",
    groups: {
      sounds: {
        title: "Âm thanh",
        intro:
          "Tạo hiệu ứng âm thanh và tìm lại nó. Mọi kết quả dạng âm thanh đều mang đường dẫn tuyệt đối tới file WAV trên máy này, nên từ đó agent có thể dùng các công cụ file thông thường.",
      },
      voices: {
        title: "Giọng nói",
        intro:
          "Lời nói đi theo một đường riêng: soundbox.generate sẽ không đọc chúng. speak dùng để đọc một lần. Những gì bạn muốn giữ và chỉnh sửa thì hãy đặt trong một story.",
      },
      stories: {
        title: "Story",
        intro:
          "Story là một kịch bản được lưu lại. Mỗi câu có một vị trí trên thời gian, có thể đọc lại riêng lẻ, và vẫn còn sau khi cuộc hội thoại tạo ra nó kết thúc.",
      },
      arrangement: {
        title: "Sắp xếp",
        intro:
          "Dòng thời gian bên dưới một story: đoạn âm thanh nằm trên làn nào, to bao nhiêu, và studio hiển thị gì khi bạn mở nó.",
      },
      studio: {
        title: "Studio đang mở",
        intro:
          "Studio đúng như người dùng đang thấy: đầu phát, vùng chọn, các bảng. Mọi chỉnh sửa đi qua điều khiển của chính studio, nên từng thao tác đều nằm trong lịch sử hoàn tác của họ. Cần một studio đang mở trong ứng dụng.",
      },
      audiobooks: {
        title: "Sách nói",
        intro:
          "Một cuốn sách gồm các chương, và mỗi chương là một câu chuyện. Nhập bản thảo, chỉnh lại văn bản và các chương, phân vai, sửa cách phát âm, lồng tiếng, thêm nhạc nền, rồi master và xuất file, tất cả từ một agent. Sách đã xóa sẽ vào thùng rác.",
      },
    },
  },
  models: {
    title: "Các mô hình nó dùng được",
    intro:
      "Mirli chạy các mô hình trọng số mở trên máy và không tự huấn luyện mô hình nào. Giấy phép của từng mô hình hiện ra trước khi bạn tải. Sản phẩm là của bạn, và điều khoản của mô hình quy định bạn được làm gì với nó. <code>list_models</code> báo cùng thông tin đó qua <code>commercial_use</code>, để agent kiểm tra trước khi tạo.",
    licence: {
      yes: "Thương mại OK",
      conditional: "Thương mại (có điều kiện)",
      no: "Phi thương mại",
      unknown: "Chưa xác nhận giấy phép",
    },
  },
  faq: {
    title: "Câu hỏi",
    setup: "Thiết lập client",
    reference: "Đọc tài liệu công cụ",
    items: {
      what: {
        question: "MCP là gì?",
        answer:
          "Model Context Protocol là một tiêu chuẩn mở để cung cấp cho AI agent các công cụ nó có thể gọi. Mirli chạy một máy chủ MCP ngay trong tiến trình của mình, nên agent kết nối với nó có thể tạo hiệu ứng âm thanh, nhạc và giọng nói, rồi sắp xếp chúng, mà bạn không phải rời cuộc hội thoại đang dở.",
      },
      clients: {
        question: "Những client nào dùng được?",
        answer:
          "Bất cứ thứ gì nói được MCP. Claude Code, Codex, Devin và opencode nhận URL bằng một lệnh duy nhất; Cursor, VS Code, Zed, Cline, Goose, LM Studio, Continue và Antigravity nhận nó trong file cấu hình, và Cursor, VS Code, Goose và LM Studio còn có liên kết cài đặt một cú nhấp. Claude Desktop chỉ chạy máy chủ stdio từ file cấu hình, nên nó kết nối qua cầu nối mcp-remote. Phần thiết lập trên trang này có các bước chính xác cho từng client.",
      },
      key: {
        question: "Tôi có cần khóa API không?",
        answer:
          "Không. Không có khóa và không có tài khoản, vì không có xác thực và không có đám mây: máy chủ lắng nghe ở 127.0.0.1 và agent chạy trên cùng máy. Qua HTTP thì phía agent không phải cài gì.",
      },
      cost: {
        question: "Mỗi lượt tạo tốn bao nhiêu?",
        answer:
          "Không tốn gì. Việc tạo chạy trên GPU của bạn từ các mô hình trọng số mở bạn đã tải, nên không có phí theo giây và không có gói thuê bao để dùng mô hình. Bản thân Mirli dùng giấy phép MIT.",
      },
      time: {
        question: "Một lượt tạo mất bao lâu?",
        answer:
          "Từ vài giây đến một phút, tùy mô hình và độ dài đoạn âm thanh. Lệnh gọi công cụ chờ cho đến khi âm thanh được ghi xuống đĩa, nên agent nhận được file hoàn chỉnh và không phải hỏi trạng thái theo job id.",
      },
      commercial: {
        question: "Tôi có được dùng sản phẩm cho mục đích thương mại không?",
        answer:
          "Tùy vào mô hình. Giấy phép của từng mô hình được ghi trên trang của nó, và công cụ list_models báo commercial_use là yes, no hoặc conditional, nên agent làm việc cho dự án thương mại có thể kiểm tra trước khi tạo.",
      },
      leaves: {
        question: "Có gì rời khỏi máy của tôi không?",
        answer:
          "Không. Trọng số nằm trên ổ đĩa của bạn, quá trình suy luận chạy trên máy của bạn, và file WAV được ghi vào hệ thống file của bạn.",
      },
      ownAgent: {
        question: "Tôi có dùng được với agent tự viết không?",
        answer:
          "Được. Bất kỳ MCP client nào cũng kết nối được qua HTTP với cùng URL; không có gì trong máy chủ là riêng cho Claude. Nếu không muốn dùng MCP, hãy gọi HTTP API mà chính máy chủ cục bộ đó cung cấp.",
      },
      open: {
        question: "Tôi có phải để ứng dụng mở không?",
        answer:
          "Có. Máy chủ MCP chạy bên trong tiến trình chính của Mirli, nên không có tiến trình nền riêng nào phải khởi động. Ứng dụng đang chạy thì công cụ dùng được. Nếu không, công cụ trả về lỗi kèm hướng xử lý; chúng không tự mở bản thứ hai để tranh GPU.",
      },
    },
  },
  clients: {
    picker: "MCP client",
    formerlyTitle: "{name} (trước đây là {formerly})",
    serverUrl: "URL máy chủ",
    copyUrl: "Chép URL máy chủ MCP",
    fullSetup: "Thiết lập {name} đầy đủ",
    needsNode: "Cần Node.js cho cầu nối stdio",
    formerly: "trước đây là {formerly}",
    http: "kết nối trực tiếp qua HTTP",
    bridge: "kết nối qua cầu nối stdio",
    configLives: "File cấu hình nằm ở đâu",
    checkWorked: "Kiểm tra đã chạy chưa",
    clientList: "Danh sách MCP client",
    vendorDocs: "Tài liệu MCP của {name}",
  },
};

export default mcp;
