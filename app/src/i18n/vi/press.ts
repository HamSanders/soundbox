import type { Messages } from "../en";

const press: Messages["press"] = {
  seo: {
    title: "Bộ tài liệu báo chí | Mirli",
    description:
      "Các đoạn mô tả để trích dẫn, bảng thông tin và video, ảnh chụp màn hình, logo tải về được, dành cho ai viết về Mirli, ứng dụng miễn phí tạo hiệu ứng âm thanh, nhạc và giọng nói ngay trên máy tính của bạn.",
    imageAlt: "Bộ tài liệu báo chí Mirli",
  },
  hero: {
    eyebrow: "Bộ tài liệu báo chí",
    title: "Mirli, cho ai viết bài hoặc quay video về nó",
    lede: "Mọi thứ trên trang này đều được dùng miễn phí khi đưa tin về Mirli, và rất cảm ơn nếu bạn ghi nguồn. Các con số lấy từ README, danh mục mô hình và các lượt chạy đo trên một máy, và mỗi file bên dưới đều tải trực tiếp được.",
    videos: "Video",
    contact: "Liên hệ",
  },
  describe: {
    title: "Trong một câu",
    body: "Hãy trích nguyên văn một trong hai đoạn này. Mirli là một từ, viết hoa chữ M. Trước đây nó có tên là Soundbox, và kho GitHub vẫn mang tên đó.",
    copy: "Chép",
    line: {
      label: "Một câu",
      copyLabel: "Chép đoạn một câu",
      text: "Mirli là ứng dụng miễn phí, mã nguồn mở, tạo hiệu ứng âm thanh, nhạc và giọng nói ngay trên máy tính của bạn từ các mô hình AI trọng số mở, không cần tài khoản và không tải lên bất cứ thứ gì.",
    },
    paragraph: {
      label: "Một đoạn",
      copyLabel: "Chép đoạn văn",
      text: "Mirli là ứng dụng miễn phí, giấy phép MIT, cho Windows và macOS, tạo hiệu ứng âm thanh, nhạc, bài hát có lời và giọng nói ngay trên máy tính của bạn. Nó chạy các mô hình trọng số mở qua audio.cpp, một runtime C++, nên không phải cài Python. Không có gì được tải lên và không cần tài khoản. Bốn mô hình đã được kiểm chứng đầy đủ và bật sẵn; thêm {optIn} mô hình khác, phần lớn là chuyển văn bản thành giọng nói, có thể bật lên, và mỗi mô hình đều hiện giấy phép trước khi tải. Trên RTX 5080, một hiệu ứng âm thanh dài năm giây mất 1.3 giây khi mô hình đã được nạp. Các đoạn âm thanh có thể sắp xếp trên dòng thời gian nhiều track, và máy chủ MCP tích hợp cho phép các coding agent như Claude Code và Cursor tạo âm thanh và lưu vào dự án.",
    },
  },
  facts: {
    title: "Bảng thông tin",
    items: {
      price: { term: "Giá", detail: "Miễn phí, không thuê bao, không tín dụng, không tài khoản." },
      licence: {
        term: "Giấy phép",
        detail:
          "Bản thân Mirli dùng MIT. Trọng số của mỗi mô hình có giấy phép riêng, hiện ra trước khi tải, và giấy phép đó quyết định bạn được làm gì với sản phẩm.",
      },
      runsOn: {
        term: "Chạy trên",
        detail:
          "Máy tính của chính bạn. GPU NVIDIA dùng CUDA và Apple silicon dùng Metal. Không có GPU được hỗ trợ thì chạy trên CPU, khi đó mỗi đoạn mất vài phút thay vì vài giây. Chạy offline được sau khi đã tải trọng số.",
      },
      runtime: {
        term: "Runtime",
        detail:
          "Mọi mô hình chạy qua <link>audio.cpp</link>, một runtime C++ native, nên không cần Python hay CUDA toolkit.",
      },
      models: {
        term: "Mô hình",
        detail:
          "{verified} mô hình đã kiểm chứng đầy đủ và bật sẵn: Stable Audio 3.0 SFX, Stable Audio 3.0 Small Music, ACE-Step 1.5 Turbo và MiniMax Music 3. Thêm {optIn} mô hình khác có thể bật lên, trong đó 45 mô hình chuyển văn bản thành giọng nói.",
      },
      makes: {
        term: "Tạo được",
        detail:
          "Hiệu ứng âm thanh và âm nền, nhạc không lời, bài hát từ lời viết sẵn, giọng nói, giọng nhân bản, chuyển đổi giọng và tách stem.",
      },
      install: {
        term: "Cài đặt",
        detail:
          "Bộ cài cho Windows 10 và 11 (x64) và macOS (Apple silicon và Intel). Linux x64 dạng AppImage hoặc .deb, và Docker cho máy chủ không màn hình.",
      },
      agents: {
        term: "Cho agent",
        detail:
          "Một máy chủ MCP với {tools} công cụ cho Claude Code, Cursor và mọi MCP client khác, ba kỹ năng agent (gồm cả một lượt làm âm thanh trọn vẹn cho game), cùng một HTTP API cục bộ.",
      },
      data: {
        term: "Dữ liệu",
        detail:
          "Âm thanh được lưu thành file WAV trong ~/.soundbox, và thư viện là một file SQLite bên cạnh. Không có gì được gửi đi đâu.",
      },
    },
  },
  timings: {
    title: "Một lượt tạo mất bao lâu",
    body: "Đo trên RTX 5080 (16 GB) với audio.cpp 0.9.2. “Nóng” nghĩa là mô hình đã được nạp sẵn. GPU yếu hơn sẽ chậm hơn, và chỉ dùng CPU thì cùng đoạn đó mất vài phút.",
    request: "Yêu cầu",
    model: "Mô hình",
    time: "Thời gian",
    rows: {
      sfx: { what: "Hiệu ứng âm thanh 5 s", time: "1.3 s khi nóng, 11.8 s khi nguội" },
      instrumental: { what: "Nhạc không lời 10 s", time: "8.0 s" },
      song: { what: "Bài hát có lời 15 s", time: "15 s khi nóng, 151 s lần nạp đầu" },
      orchestral: { what: "Bản giao hưởng 15 s", time: "42 s" },
    },
  },
  videos: {
    title: "Video",
    body: "Dùng nguyên bản hoặc cắt ngắn khi đưa tin về Mirli, và rất cảm ơn nếu bạn ghi nguồn. Mỗi video là MP4 H.264 dưới 10 MB, X nhận nguyên như vậy. Trong loạt phim “Thổi hồn vào ___ của bạn” (“Bring your ___ to life”), mọi âm thanh đều được tạo trong Mirli từ prompt hiện trên màn hình.",
    vertical: "Dọc",
    poster: "Ảnh bìa",
    note: "Các phim giới thiệu, bên trong và agent kết thúc bằng địa chỉ cũ của dự án, <old>{old}</old>, nay chuyển hướng tới <new>{new}</new>. Phim “bên trong” được dựng ở bản {version}, nên nhãn phiên bản trong đó cũ hơn bản phát hành hiện tại.",
    items: {
      vibe: {
        title: "Giới thiệu trong 30 giây",
        goodFor: "Mirli tạo ra gì và dành cho ai, dựng trên một bài hát được tạo bằng chính nó.",
      },
      tech: {
        title: "Bên trong",
        goodFor:
          "audio.cpp thay cho bộ cài Python, đổi mô hình, và thời gian tạo đo thực tế. Hợp với khán giả kỹ thuật.",
      },
      agents: {
        title: "Agent và MCP",
        goodFor:
          "Một agent yêu cầu tiếng cửa đóng sầm qua MCP và nhận lại đường dẫn tới file WAV. Hợp khi đưa tin về công cụ lập trình AI.",
      },
      games: {
        title: "Thổi hồn vào game của bạn",
        goodFor: "Claude Code tạo sáu âm thanh và gắn chúng vào một game Godot nhỏ.",
      },
      models3d: {
        title: "Thổi hồn vào mô hình 3D của bạn",
        goodFor: "Một sinh vật Blender im lặng thức dậy, ríu rít và gầm lên.",
      },
      playlist: {
        title: "Thổi hồn vào playlist của bạn",
        goodFor:
          "Sáu bản nhạc từ ba mô hình lấp đầy một playlist trống. Hai trong số đó là bài hát có lời.",
      },
      hauntedHouse: {
        title: "Thổi hồn vào ngôi nhà ma của bạn",
        goodFor: "Một ngôi nhà ma im lặng có thêm bảy hiệu ứng âm thanh và một bản nhạc nền, cho Halloween.",
      },
      gamesVertical: {
        title: "Thổi hồn vào game của bạn (dọc)",
        goodFor: "Cùng phim đó, dựng cho Shorts, Reels và TikTok.",
      },
      playlistVertical: {
        title: "Thổi hồn vào playlist của bạn (dọc)",
        goodFor: "Cùng phim đó, dựng cho Shorts, Reels và TikTok.",
      },
    },
  },
  stills: {
    title: "Ảnh chụp màn hình và GIF",
    body: "Chụp từ ứng dụng đang chạy ở giao diện tối. Bấm vào ảnh để xem file kích thước đầy đủ.",
    gifs: "GIF",
    items: {
      studio: {
        alt: "Studio của Mirli: một kịch bản phân vai cho ba giọng phía trên dòng thời gian, với lời dẫn, hội thoại, nhạc nền, âm nền và hiệu ứng âm thanh trên năm làn",
        caption: "Studio, với một kịch bản phân vai cho ba giọng phía trên dòng thời gian.",
      },
      sfx: {
        alt: "Trang SFX: khung soạn prompt bên cạnh mười hiệu ứng âm thanh kèm huy hiệu giấy phép, mô hình và độ dài",
        caption: "Trang hiệu ứng âm thanh. Mỗi bản đều giữ prompt, mô hình và seed.",
      },
      music: {
        alt: "Trang Music: biểu mẫu yêu cầu với mô hình, giấy phép, công tắc lời bài hát, phong cách và nhịp độ bên cạnh bảy bản nhạc đã tạo, một bản đang trong trình phát",
        caption: "Trang nhạc nhận prompt phong cách hoặc lời bài hát.",
      },
      models: {
        alt: "Trang Models: các gói Fast, Balanced, Quality và Max, mỗi gói nêu một mô hình cho hiệu ứng âm thanh, nhạc và giọng nói kèm dung lượng",
        caption: "Mỗi gói mô hình cài một mô hình cho hiệu ứng âm thanh, nhạc và giọng nói.",
      },
      agents: {
        alt: "Trang Agents: số lệnh gọi trong ngày, các lệnh kết nối để sao chép và các MCP client đã kết nối",
        caption: "Trang agent liệt kê từng MCP client đã kết nối và những gì nó đã gọi.",
      },
      library: {
        alt: "Thư viện của Mirli: nhạc, hiệu ứng âm thanh và giọng nói trong một danh sách kèm huy hiệu giấy phép, mô hình và độ dài, phía trên trình phát",
        caption: "Hiệu ứng âm thanh, nhạc và giọng nói trong một thư viện.",
      },
      voiceLab: {
        alt: "Voice Lab: các giọng đã lưu dạng thẻ và dạng bảng, nhân bản từ một đoạn âm thanh hoặc có sẵn trong mô hình, kèm số lượt đọc của từng giọng",
        caption: "Các giọng đã lưu và nhân bản trong Voice Lab.",
      },
      threeModels: {
        alt: "Cùng một prompt và seed được tạo bởi Stable Audio 3.0 Small Music, MiniMax Music 3 và ACE-Step 1.5 Turbo, kèm thời gian tạo đo trên RTX 5080",
        caption: "Cùng một prompt trên ba mô hình nhạc, kèm thời gian tạo.",
      },
      timings: {
        alt: "Thời gian tạo của các mô hình đã kiểm chứng của Mirli, đo trên RTX 5080",
        caption: "Thời gian tạo đo trên RTX 5080.",
      },
      swapModels: {
        alt: "Đổi mô hình đằng sau một prompt trong Mirli",
        caption: "Đổi mô hình đằng sau một prompt.",
      },
      noPython: {
        alt: "Bộ cài Python thường thấy cho một mô hình bị gạch bỏ, thay bằng một file thực thi audio.cpp native",
        caption: "Một file thực thi native thay cho cả bộ cài Python.",
      },
    },
  },
  brand: {
    title: "Biểu tượng, màu sắc và kiểu chữ",
    body: "Biểu tượng là chữ M vẽ bằng một nét bút liền, bắt đầu như một sóng âm, trên một ô bo góc. Hãy dùng ô nào hợp với nền của bạn, và vui lòng đừng đổi màu hay vẽ lại.",
    png: "PNG, 1024 px",
    marks: {
      dusk: { label: "Ô Dusk", alt: "Biểu tượng Mirli, ô Dusk" },
      paper: { label: "Ô Paper", alt: "Biểu tượng Mirli, ô Paper" },
    },
    colours: "Màu sắc",
    colourUses: {
      dusk: "Nền của giao diện tối: một màu xám tối ấm, không bao giờ là đen tuyền.",
      paper: "Nền của giao diện sáng, và màu chữ trên nền Dusk.",
      ink: "Chữ trên nền Paper, biểu tượng và nút bấm.",
      chalk: "Nhãn và chữ phụ trên nền Dusk.",
      beak: "Nơi âm thanh đang diễn ra: đầu phát, một mô hình đang chạy. Một chấm hoặc một đường mảnh, không bao giờ dùng cho chữ.",
    },
    type: "Kiểu chữ",
    typeBody:
      "<display>Big Shoulders Display</display>, một kiểu chữ poster dạng hẹp, chỉ dùng cho biểu tượng, logo chữ và tiêu đề trang; <inter>Inter</inter> cho giao diện và mọi thứ cần đọc lâu; và <courier>Courier Prime</courier> cho nhãn và dòng nhật ký dưới mỗi âm thanh. Cả ba đều miễn phí theo SIL Open Font License.",
  },
  links: {
    title: "Liên kết",
    items: {
      source: "Mã nguồn trên GitHub",
      release: "Tải bản phát hành mới nhất",
      docs: "Tài liệu",
      sfx: "Mẫu hiệu ứng âm thanh",
      music: "Mẫu nhạc",
      models: "Mô hình và giấy phép",
      mcp: "Máy chủ MCP",
    },
  },
  contact: {
    title: "Liên hệ",
    email:
      "Anthony Saviano là người sáng lập Mirli. Để phỏng vấn, hỏi về bài đánh giá hoặc cần file ở định dạng khác, hãy gửi email tới <mail>{email}</mail>. Nhà đầu tư và đối tác có thể viết tới <invest>{investorEmail}</invest>.",
    issue:
      "Để phỏng vấn, hỏi về bài đánh giá hoặc cần file ở định dạng khác, hãy <issue>mở một issue trên GitHub</issue>.",
  },
};

export default press;
