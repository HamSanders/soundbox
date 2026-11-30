import type { Messages } from "../en";

const music: Messages["music"] = {
  seo: {
    title: "Trình tạo nhạc AI miễn phí: bài hát và nhạc không lời | Mirli",
    description:
      "Tạo nhạc không lời và bài hát có lời từ prompt văn bản. Mirli là trình tạo nhạc AI miễn phí, mã nguồn mở. Nghe {count} bản nhạc, từ amapiano, drill đến giao hưởng và chiptune, và chép đúng prompt đằng sau từng bản.",
    breadcrumb: "Âm nhạc",
    playlist: "Nhạc tạo bằng Mirli",
  },
  rail: {
    listen: "Nghe",
    learn: "Tìm hiểu",
    links: {
      featured: "Nổi bật",
      trending: "Đang thịnh hành",
      instrumental: "Không lời",
      vocal: "Có lời hát",
      "game-music": "Nhạc game",
      artists: "Thêm mẫu",
      "music-flow": "Một bản nhạc được tạo thế nào",
      craft: "Cách viết prompt",
      agents: "Cho agent",
      why: "Miễn phí và mở",
      faq: "Câu hỏi",
    },
    cta: {
      title: "Tự tạo nhạc",
      body: "Mọi prompt ở đây đều có thể chép, sửa và tạo lại.",
      action: "Mở trình tạo nhạc",
    },
  },
  player: {
    play: "Phát {title}",
    pause: "Tạm dừng {title}",
    copyPrompt: "Chép prompt",
    copyCurrent: "Chép prompt của bản nhạc này",
  },
  kind: {
    sung: "có lời",
    instrumental: "không lời",
  },
  hero: {
    eyebrow: "Miễn phí · Mã nguồn mở · {count} bản nhạc để nghe",
    title: "Trình tạo nhạc AI miễn phí",
    lede: "Mô tả một bản nhạc và Mirli sẽ tạo ra nó: một bản không lời từ prompt phong cách, hoặc trọn một bài hát hát đúng lời bạn viết. Đây là lựa chọn thay thế Suno miễn phí, mã nguồn mở, không cần tài khoản và không tính phí theo bài.",
    body: "Mọi bản nhạc trên trang này đều kèm đúng prompt đã tạo ra nó. Bấm phát, chép prompt, đổi nhạc cụ hoặc nhịp độ, và tạo bản của riêng bạn.",
    generate: "Tự tạo nhạc",
    listen: "Nghe trước",
    featured: "Nổi bật",
  },
  featured: {
    title: "Nổi bật",
    lede: "Một lát cắt của kho nhạc, từ synthwave, orchestral hybrid đến power pop có lời. Bấm phát trên ảnh bìa để nghe, hoặc mở ra để đọc prompt và lời bài hát.",
  },
  trending: {
    title: "Đang thịnh hành",
    lede: "{count} dòng nhạc đang hot, từ amapiano, melodic drill đến corridos tumbados, hyperpop và UK garage, mỗi bản dài hai mươi giây theo một thể loại bạn đã quen.",
    note: "Danh sách thể loại là ảnh chụp các xu hướng hiện tại. Không prompt nào nêu tên nghệ sĩ hay đĩa nhạc. Chúng nêu nhạc cụ, nhịp điệu và kỹ thuật sản xuất, và đó là thứ các mô hình phản hồi.",
  },
  instrumental: {
    title: "Nhạc không lời",
    lede: "{count} đoạn lặp và đoạn nhạc nền dành cho gameplay, lời thoại và phim, tạo bằng Stable Audio 3.0 Small Music. Mỗi dòng hiện prompt đằng sau nó, để bạn chép và đổi nhạc cụ, nhịp độ hay cảm xúc.",
  },
  vocal: {
    title: "Bài hát có lời",
    lede: "{count} bài hát từ ACE-Step, mô hình nhận lời bài hát và hát nó. Viết lời, mô tả phong cách, và nó sẽ trình bày. Trang của mỗi bài đều hiện đúng phần lời đã dùng.",
  },
  gameMusic: {
    title: "Nhạc game",
    lede: "{count} chủ đề, đoạn lặp và đoạn nhấn từ các trang hiệu ứng âm thanh: nhạc 8-bit và chiptune, nhạc trùm, kèn chiến thắng và hợp xướng. Mỗi bản dẫn tới trang mẫu của nó, nơi có các âm thanh khác cùng hạng mục.",
  },
  artists: {
    title: "Thêm mẫu",
    lede: "Hai mươi bản nhạc nữa, mỗi bản một phong cách. Bấm phát để nghe, hoặc chép prompt rồi thêm mô tả của bạn để tạo bản tương tự.",
    sub: "Thêm mẫu · {genre}",
    play: "{name}, bản nhạc đặc trưng",
    copy: "Chép prompt phong cách {name}",
  },
  craft: {
    title: "Cách viết prompt cho âm nhạc",
    lede: "Ba thói quen thay đổi kết quả nhiều hơn mọi thứ khác.",
    items: {
      instruments: {
        heading: "Nêu nhạc cụ và cách chơi",
        body: "“Nhạc chiến đấu hoành tráng” không cho mô hình biết phải phối gì. “Ostinato dàn dây trầm staccato, kèn đồng nhấn từng cú, trống taiko đánh vào phách mạnh” nêu từng bè và cách chơi, và bản tạo ra sẽ là một bản phối thật sự. Gọi tên các bè là điều tạo khác biệt lớn nhất giữa một bản đầu tiên đáng giữ và một bản phải tạo lại.",
      },
      tempo: {
        heading: "Đặt nhịp độ bằng BPM",
        body: "Một con số BPM tác động mạnh hơn cả “nhanh”, “dồn dập” và “mãnh liệt” cộng lại, vì mô hình không phải đoán. Hãy đặt BPM mỗi khi nhịp điệu quan trọng (165 cho nhạc đua xe, 68 cho blues chậm) và dùng tính từ cho âm sắc.",
      },
      lyrics: {
        heading: "Giữ lời bài hát đủ ngắn",
        body: "ACE-Step hát nguyên văn phần lời, và một bản dài 20 giây chỉ đủ chỗ cho vài dòng. Đưa cả một đoạn verse thì nó sẽ hát vội các âm tiết hoặc lặng lẽ bỏ phần cuối. Hãy dùng hai hoặc bốn dòng ngắn lặp lại, gắn thẻ [verse] hoặc [chorus]. Mô tả giọng hát trong prompt: ô lời bài hát chỉ được đọc như những từ để hát.",
      },
    },
  },
  agents: {
    title: "Để agent viết nhạc nền",
    mcp: "Mirli chạy một máy chủ MCP, nên coding agent có thể tạo nhạc giống hệt cách bạn làm. Nó gọi <code>soundbox.generate</code> với một prompt, thêm phần lời nếu bản nhạc cần hát, và nhận lại đường dẫn tới file WAV để đưa thẳng vào game, video hay ứng dụng.",
    api: "Mọi bản nhạc trên trang này đều được tạo qua HTTP API mà máy chủ đó dựa trên, nên những gì bạn nghe chính là những gì agent có thể tạo.",
    connect: "Kết nối agent",
    reference: "Tài liệu API và MCP",
  },
  why: {
    title: "Miễn phí, mã nguồn mở và thuộc về bạn",
    free: "Mirli miễn phí và dùng giấy phép MIT. Không tài khoản, không khóa API, không tính phí theo bài, và Mirli không đặt thêm điều khoản nào lên những gì bạn tạo ra.",
    local:
      "Các mô hình nhạc đều có trọng số mở và chạy trên máy của bạn, nên prompt và bản nhạc của bạn ở lại với bạn, và vẫn chạy khi ngắt mạng sau khi đã tải trọng số.",
    terms:
      "Mỗi bản nhạc ghi rõ mô hình đã tạo ra nó, vì điều khoản sử dụng thương mại đến từ mô hình. Các bài có lời dùng ACE-Step, giấy phép MIT. Các bản không lời dùng Stable Audio 3.0 Small Music, miễn phí cho sử dụng thương mại khi doanh thu hằng năm dưới 1 triệu USD. <terms>Đọc điều khoản của từng mô hình</terms>.",
  },
  faq: {
    title: "Câu hỏi",
    items: {
      commercial: {
        question: "Tôi có được dùng nhạc này trong game hoặc video thương mại không?",
        answer:
          "Tùy vào mô hình đã tạo ra bản nhạc; dòng nào cũng ghi tên mô hình. Các bản không lời đến từ Stable Audio 3.0 Small Music, theo Stability AI Community License: miễn phí cho sử dụng thương mại khi doanh thu hằng năm dưới 1 triệu USD, trên mức đó cần giấy phép Enterprise. Các bài có lời đến từ ACE-Step 1.5, có file LICENSE là MIT: được phép sử dụng thương mại, không có ngưỡng. Nhạc game đến từ ACE-Step 1.5 XL Turbo (đoạn hợp xướng trailer từ ACE-Step 1.5 Turbo), cùng giấy phép MIT. Bản thân Mirli dùng MIT và không áp điều khoản nào lên những gì bạn tạo ra.",
      },
      length: {
        question: "Một bản nhạc tạo ra có thể dài bao nhiêu?",
        answer:
          "Stable Audio 3.0 Small Music tạo tối đa 120 giây trong một lượt, ACE-Step tối đa 60 giây. Các bản trong kho dài khoảng 20 giây, còn nhạc game dài từ 8 đến 30 giây, vừa một đoạn lặp hoặc đoạn nhạc nền. Nếu cần dài hơn giới hạn, hãy tạo từng phần rồi ghép lại.",
      },
      vocals: {
        question: "Nên dùng mô hình nào cho nhạc có giọng hát?",
        answer:
          "ACE-Step. Stable Audio không có phần giọng hát và không hát được lời; nếu bạn yêu cầu một đoạn điệp khúc, bạn sẽ nhận được bản không lời với một giai điệu chính ở chỗ lẽ ra là giọng hát. ACE-Step nhận một ô lời riêng và hát nguyên văn, còn prompt đặt thể loại và cách phối khí.",
      },
      cloud: {
        question: "Cái này có chạy trên đám mây không?",
        answer:
          "Không. Cả hai mô hình đều chạy trên máy của bạn qua audio.cpp, một file thực thi native, từ trọng số GGUF đã lượng tử hóa. Không có Python, tài khoản, khóa API hay phí theo bài. Sau khi tải trọng số, nó chạy được cả khi ngắt mạng. Các bản nhạc trên trang này được tạo đúng theo cách đó trên một GPU máy bàn.",
      },
      durations: {
        question: "Vì sao thời lượng không khớp với yêu cầu?",
        answer:
          "Mọi bản nhạc ở đây đều yêu cầu 20 giây và nhận về từ 10.7 đến 20.0 giây. Mô hình âm thanh khuếch tán tạo theo độ dài trong không gian ẩn, chỉ tương ứng gần đúng với số giây, nên thời lượng yêu cầu chỉ là mục tiêu. Nếu cần độ dài chính xác, hãy tạo dài hơn rồi cắt bớt.",
      },
      agents: {
        question: "Agent có thể tạo những bản này thay tôi không?",
        answer:
          "Có. Mirli cung cấp một máy chủ MCP, nên coding agent có thể gọi soundbox.generate với một prompt và phần lời, rồi nhận lại đường dẫn tuyệt đối tới file WAV để đưa vào dự án. Mọi bản nhạc trên trang này đều được tạo qua HTTP API mà máy chủ đó dựa trên.",
      },
    },
  },
  related: {
    title: "Bộ sưu tập liên quan",
    lede: "Thêm nhạc game, và phần còn lại của kho.",
    links: {
      "8bit": "Nhạc nền 8-bit",
      chiptune: "Nhạc chiptune",
      sfx: "Tất cả bộ sưu tập hiệu ứng âm thanh",
      models: "Các mô hình Mirli chạy",
    },
  },
  footer:
    "Trang này không mô tả nghệ sĩ, sản phẩm phát hành hay đĩa nhạc có thật nào. Âm thanh được tạo bởi các mô hình ghi trên từng bản và mã hóa sang MP3 cho web; mỗi file đều tải về trọn vẹn. <github>Mirli trên GitHub</github>.",
};

export default music;
