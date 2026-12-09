import { lessons, type Level, type OpenTask, type Question, type Skill } from "./content";

export type Chapter = "grammar" | "words" | "strategy";
export type KnowledgeEntry = {
  id: string;
  title: string;
  chapter: Chapter;
  level: Level;
  topic: string;
  rule: string;
  signal: string;
  example: string;
  trap: string;
  words?: [
    word: string,
    ipa: string,
    type: string,
    meaning: string,
    combination: string,
    example: string,
  ][];
};

const entry = (
  id: string,
  title: string,
  chapter: Chapter,
  level: Level,
  topic: string,
  rule: string,
  signal: string,
  example: string,
  trap: string,
): KnowledgeEntry => ({ id, title, chapter, level, topic, rule, signal, example, trap });

export const strategies: Record<Skill, string> = {
  grammar: "core-strategy",
  reading: "reading-cohesion",
  listening: "listening-signals",
  writing: "writing-register",
  speaking: "speaking-development",
};

const vocabulary: KnowledgeEntry[] = [
  {
    ...entry(
      "work-words",
      "Cụm từ công việc",
      "words",
      "B1",
      "Công sở",
      "Học cả cụm để dùng đúng động từ đi kèm, thay vì dịch từng chữ.",
      "Khi đề có một danh từ đã cho, thử ráp cả cụm rồi đọc lại câu.",
      "We’ll follow up after the meeting.",
      "Không dùng “make a deadline” thay cho “meet a deadline” (hoàn thành đúng hạn).",
    ),
    words: [
      [
        "meet a deadline",
        "/miːt ə ˈdedlaɪn/",
        "collocation",
        "hoàn thành đúng hạn",
        "meet a tight deadline",
        "We met the deadline for the report.",
      ],
      [
        "workload",
        "/ˈwɜːkləʊd/",
        "n.",
        "khối lượng công việc",
        "a heavy workload",
        "She has a heavy workload this week.",
      ],
      [
        "follow up",
        "/ˌfɒləʊ ˈʌp/",
        "phrasal verb",
        "liên hệ hoặc xử lý tiếp",
        "follow up on a request",
        "I’ll follow up on your request tomorrow.",
      ],
      [
        "take a message",
        "/teɪk ə ˈmesɪdʒ/",
        "collocation",
        "ghi lại lời nhắn",
        "take a message for someone",
        "Can I take a message for her?",
      ],
    ],
  },
  {
    ...entry(
      "green-words",
      "Môi trường và thay đổi",
      "words",
      "B2",
      "Môi trường",
      "Phân biệt hành động giảm bớt, số liệu giảm và việc giảm tác động; chúng không dùng cùng cấu trúc.",
      "Sau “cut down on” dùng danh từ hoặc V-ing; sau “raise” phải có tân ngữ.",
      "The charity raised funds to reduce waste.",
      "“Rise” không nhận tân ngữ: prices rise, the shop raises prices.",
    ),
    words: [
      [
        "cut down on",
        "/ˌkʌt ˈdaʊn ɒn/",
        "phrasal verb",
        "cắt giảm việc sử dụng",
        "cut down on plastic",
        "We’re cutting down on single-use plastic.",
      ],
      [
        "carbon footprint",
        "/ˌkɑːbən ˈfʊtprɪnt/",
        "n.",
        "dấu chân carbon",
        "reduce your carbon footprint",
        "Taking the train can reduce your carbon footprint.",
      ],
      [
        "mitigate",
        "/ˈmɪtɪɡeɪt/",
        "v.",
        "giảm mức độ nghiêm trọng",
        "mitigate the impact",
        "Shade can mitigate the impact of extreme heat.",
      ],
      [
        "reusable",
        "/ˌriːˈjuːzəbəl/",
        "adj.",
        "có thể dùng lại",
        "a reusable bottle",
        "Bring a reusable bottle to the event.",
      ],
    ],
  },
  {
    ...entry(
      "argument-words",
      "Từ vựng lập luận và bằng chứng",
      "words",
      "C1",
      "Xã hội",
      "Chọn từ theo thái độ và phạm vi khẳng định: giảm nhẹ, làm trầm trọng, hay chỉ đặt nghi vấn.",
      "Đọc câu trước và sau; tín hiệu nhượng bộ có thể đảo hướng đánh giá.",
      "The findings cast doubt on the claim, but they do not disprove it.",
      "“Alleviate” và “exacerbate” trái nghĩa; “correlation” không tự chứng minh quan hệ nhân quả.",
    ),
    words: [
      [
        "alleviate",
        "/əˈliːvieɪt/",
        "v.",
        "làm giảm nhẹ",
        "alleviate pressure",
        "The grant may alleviate financial pressure.",
      ],
      [
        "exacerbate",
        "/ɪɡˈzæsəbeɪt/",
        "v.",
        "làm trầm trọng thêm",
        "exacerbate inequality",
        "The fee could exacerbate inequality.",
      ],
      [
        "cast doubt on",
        "/kɑːst ˈdaʊt ɒn/",
        "collocation",
        "đặt nghi vấn về",
        "cast doubt on a finding",
        "The survey casts doubt on the original claim.",
      ],
      [
        "trade-off",
        "/ˈtreɪd ɒf/",
        "n.",
        "sự đánh đổi",
        "a trade-off between cost and access",
        "There is a trade-off between speed and accuracy.",
      ],
    ],
  },
  {
    ...entry(
      "confusing-words",
      "Những cặp từ dễ nhầm",
      "words",
      "B1",
      "Giao tiếp",
      "Hỏi từ thuộc loại gì, ai thực hiện và hướng hành động. Affect thường là động từ; effect thường là danh từ. Borrow là nhận để dùng tạm, lend là đưa cho người khác dùng tạm. Say tập trung lời nói; tell thường có người nhận.",
      "Raise something / something rises; economic liên quan kinh tế, economical tiết kiệm.",
      "Can I borrow your pen? Could you lend me your pen?",
      "Không viết “She said me”: dùng “told me” hoặc “said to me”. “Speak English” nói về ngôn ngữ; “talk to someone” nói về cuộc trao đổi.",
    ),
    words: [
      [
        "affect / effect",
        "/əˈfekt/ · /ɪˈfekt/",
        "v. / n.",
        "ảnh hưởng / tác động",
        "affect prices / have an effect",
        "The change affected prices but had little effect on demand.",
      ],
      [
        "raise / rise",
        "/reɪz/ · /raɪz/",
        "v.",
        "nâng lên / tự tăng lên",
        "raise a fee / prices rise",
        "They raised the fee after costs rose.",
      ],
      [
        "economic / economical",
        "/ˌiːkəˈnɒmɪk/ · /ˌiːkəˈnɒmɪkəl/",
        "adj.",
        "thuộc kinh tế / tiết kiệm",
        "economic growth / economical to run",
        "The vehicle is economical to run.",
      ],
      [
        "borrow / lend",
        "/ˈbɒrəʊ/ · /lend/",
        "v.",
        "mượn / cho mượn",
        "borrow from / lend to",
        "I borrowed a book from Lan; she lent it to me.",
      ],
      [
        "say / tell / speak / talk",
        "/seɪ/ · /tel/ · /spiːk/ · /tɔːk/",
        "v.",
        "nói / kể / nói / trò chuyện",
        "say hello / tell a story / speak English / talk about",
        "We talked about what she had said.",
      ],
    ],
  },
  {
    ...entry(
      "daily-words",
      "Cụm động từ hay gặp",
      "words",
      "B2",
      "Đời sống",
      "Một cụm động từ có nghĩa riêng. Ghi lại cả giới từ và vị trí của tân ngữ.",
      "Với “switch off”, có thể dùng “switch the light off” nhưng đại từ phải ở giữa: “switch it off”.",
      "It took me a week to get the hang of it.",
      "Không bỏ giới từ trong “run out of” khi sau đó là thứ đã hết.",
    ),
    words: [
      [
        "wind down",
        "/ˌwaɪnd ˈdaʊn/",
        "phrasal verb",
        "thả lỏng dần",
        "wind down before bed",
        "I wind down with a book before bed.",
      ],
      [
        "find out",
        "/ˌfaɪnd ˈaʊt/",
        "phrasal verb",
        "khám phá hoặc biết được",
        "find out what happened",
        "Can you find out when it opens?",
      ],
      [
        "run out of",
        "/ˌrʌn ˈaʊt əv/",
        "phrasal verb",
        "dùng hết",
        "run out of time",
        "We ran out of time before the last question.",
      ],
      [
        "pick up",
        "/ˌpɪk ˈʌp/",
        "phrasal verb",
        "tiếp thu một cách tự nhiên",
        "pick up a few expressions",
        "She picked up a few phrases on the trip.",
      ],
    ],
  },
];

export const knowledge: KnowledgeEntry[] = [
  entry(
    "tenses",
    "Các thì và trình tự thời gian",
    "grammar",
    "B1",
    "Thì & thể",
    "Hiện tại đơn dùng cho thói quen và trạng thái; hiện tại tiếp diễn dùng cho hành động đang diễn ra hoặc tạm thời. Have/has been + V-ing nhấn hoạt động hoặc khoảng thời gian đến hiện tại. Will be + V-ing diễn tả việc đang diễn ra tại một mốc tương lai; will have + V3 nói việc hoàn tất trước mốc đó. Had been + V-ing nhấn khoảng thời gian đến một mốc quá khứ.",
    "usually → thói quen; now → đang xảy ra; yesterday → mốc đã kết thúc; since + mốc/time period still open → hoàn thành.",
    "I’ve been studying all morning. At ten tomorrow, I’ll be sitting my exam. I think it will go well (ý kiến), but I’m thinking about taking another course (đang cân nhắc).",
    "Know, own, believe thường dùng dạng đơn khi chỉ trạng thái. Một số từ như think và have đổi cách dùng theo nghĩa. Không dùng hiện tại hoàn thành với “yesterday” khi yesterday chỉ thời điểm đã kết thúc của hành động.",
  ),
  entry(
    "conditionals",
    "Câu điều kiện và giả định",
    "grammar",
    "B2",
    "Cấu trúc câu",
    "Loại 0: if + hiện tại đơn, hiện tại đơn để nói quy luật/thói quen. Loại 1: if + hiện tại, will/can + V cho khả năng thực. Loại 2: if + quá khứ đơn, would + V cho giả định hiện tại/tương lai. Loại 3: if + had + V3, would have + V3 cho giả định quá khứ. Loại hỗn hợp có hai hướng: quá khứ → hiện tại hoặc trạng thái hiện tại → kết quả quá khứ.",
    "Xác định thời điểm của hai mệnh đề riêng; “now” ở kết quả thường chỉ giả định hiện tại.",
    "If water freezes, it expands. If I had caught the earlier train, I would be at the office now. If I were more organised, I wouldn’t have missed yesterday’s deadline.",
    "Không tự động dùng “would have” ở cả hai vế khi mệnh đề kết quả nói về hiện tại.",
  ),
  entry(
    "passive",
    "Câu bị động",
    "grammar",
    "B1",
    "Cấu trúc câu",
    "Chủ thể nhận hành động + be (chia theo thì) + V3. Thêm by để nêu tác nhân khi cần. Have + vật + V3 diễn tả việc nhờ người khác làm. Is believed to have + V3 nêu nhận định hiện tại về một việc đã xảy ra trước đó.",
    "Hỏi điều gì được làm, đã được làm hay đang được làm.",
    "The forms are checked every morning. The library was built in 1995.",
    "“The report was write” sai: phải dùng “was written”.",
  ),
  entry(
    "relative",
    "Mệnh đề quan hệ và dạng rút gọn",
    "grammar",
    "B2",
    "Cấu trúc câu",
    "Mệnh đề xác định cho biết người/vật nào và không có dấu phẩy. Trong loại này, có thể bỏ who/which/that khi chúng là tân ngữ, không bỏ khi là chủ ngữ. Mệnh đề bổ sung có dấu phẩy, giữ đại từ và không dùng that. Trong văn trang trọng, giới từ có thể đứng trước whom/which. Một số mệnh đề chủ động rút gọn thành V-ing và bị động thành V3.",
    "Có dấu phẩy trong mệnh đề bổ sung thông tin; không thay “which/who” bằng “that” trong loại này.",
    "The book (that) you lent me is excellent. My sister, who lives in Bristol, is visiting. The colleague with whom I worked now lives abroad.",
    "“The café which we met” thiếu giới từ: dùng where hoặc “which we met in”.",
  ),
  entry(
    "reported",
    "Câu gián tiếp",
    "grammar",
    "B1",
    "Cấu trúc câu",
    "Điều chỉnh đại từ và mốc thời gian theo ngữ cảnh. Thường lùi thì sau động từ tường thuật quá khứ, nhưng có thể giữ thì gốc khi thông tin vẫn đúng hoặc còn hiệu lực. Câu hỏi gián tiếp giữ trật tự chủ ngữ + động từ. Dùng deny + V-ing, hoặc deny having + V3 nếu muốn làm rõ hành động xảy ra trước lời phủ nhận.",
    "“Asked whether/if” cho câu hỏi có/không; “told + người” khi nêu người nhận.",
    "She asked where the station was. The teacher said that water freezes at 0°C.",
    "Không dùng trật tự câu hỏi trực tiếp trong “She asked where was the station”.",
  ),
  entry(
    "modals",
    "Động từ khuyết thiếu và suy đoán",
    "grammar",
    "B2",
    "Sắc thái",
    "Should + V đưa lời khuyên. Must + V có thể diễn tả suy đoán mạnh ở hiện tại. Must/might/can’t + have + V3 thể hiện mức chắc chắn khác nhau về quá khứ. Mustn’t là cấm, don’t have to là không bắt buộc. Needn’t have + V3 cho biết việc đã làm nhưng hóa ra không cần thiết. Didn’t need to chỉ việc không cần làm, tự nó không khẳng định việc đó đã xảy ra hay chưa.",
    "Tìm bằng chứng: chắc đúng (must have), có thể (might have), chắc không (can’t have).",
    "You mustn’t enter this room. You don’t have to attend the meeting. I needn’t have printed the form: a digital copy was fine.",
    "“Mustn’t have” không phải lựa chọn mặc định cho suy đoán ‘chắc hẳn không’; dùng “can’t have”.",
  ),
  entry(
    "inversion",
    "Đảo ngữ, câu chẻ và nhấn mạnh",
    "grammar",
    "C1",
    "Nhấn mạnh",
    "Sau Rarely, Not until, Only after hoặc Under no circumstances đứng đầu câu, dùng trợ động từ + chủ ngữ ở mệnh đề chính. Dùng “It was X that…” hoặc “What … is X” để làm nổi bật một thành phần.",
    "Đảo mệnh đề chính, không đảo mệnh đề phụ sau “Not until”.",
    "Not until the report appeared did we understand. What we need is more time.",
    "Với did, động từ chính trở về nguyên mẫu: “did we understand”, không phải “did we understood”.",
  ),
  entry(
    "connectors",
    "Từ nối và quan hệ giữa các ý",
    "grammar",
    "B2",
    "Liên kết",
    "Although + mệnh đề; despite + danh từ/V-ing; however dùng để chuyển hướng giữa các ý độc lập. Whereas đối chiếu, therefore chỉ hệ quả. Trước however/therefore nối hai mệnh đề độc lập, dùng dấu chấm hoặc chấm phẩy; có thể dùng dấu phẩy sau từ nối ở đầu câu. Trong nói, but và so thường tự nhiên hơn nevertheless và consequently. Insofar as nghĩa là “trong phạm vi mà”, dùng để giới hạn một nhận định.",
    "Thử xác định quan hệ: bổ sung, tương phản, nhượng bộ hay kết quả, rồi kiểm tra thành phần theo sau.",
    "Despite the delay, the session went ahead. Although it was late, everyone stayed.",
    "Không viết “despite it was late”; dùng “although it was late” hoặc “despite the delay”.",
  ),
  entry(
    "patterns",
    "Mẫu động từ, giới từ và so sánh",
    "grammar",
    "B1",
    "Cấu trúc câu",
    "Sau giới từ dùng danh từ hoặc V-ing. Decide đi với to + V; suggest đi với V-ing hoặc mệnh đề. Stop to do là dừng để làm việc khác, còn stop doing là ngừng việc đang làm. Sau yêu cầu trang trọng như “insist that”, có thể dùng động từ nguyên mẫu trong mệnh đề that.",
    "Sau “How about” thử dạng -ing. Sau “from” tìm điểm xuất phát, sau “to” tìm đích đến.",
    "I’m used to working early. How about meeting later? This route is much quicker.",
    "Không dùng “very easier”; dùng “much easier” hoặc “a little easier”.",
  ),
  entry(
    "articles-quantity",
    "Mạo từ và lượng từ",
    "grammar",
    "B1",
    "Danh từ",
    "Dùng a/an trước danh từ số ít đếm được khi nói tới một đối tượng chưa xác định. Dùng the khi người nghe biết đối tượng nào. Thường không dùng mạo từ khi nói khái quát bằng danh từ số nhiều hoặc không đếm được, với tên hầu hết quốc gia/thành phố và trước môn học. Một số tên có the, như the Netherlands và the Thames. Some dùng được với danh từ số nhiều hoặc không đếm được. Many/few đi với danh từ đếm được; much/little/a great deal of đi với danh từ không đếm được.",
    "Kiểm tra xem danh từ có thể đếm từng đơn vị hay không và đối tượng đã được nhắc đến chưa.",
    "Books can be expensive. Music helps me focus. We visited the Netherlands last year.",
    "Advice, information và equipment thường không đếm được. Dùng “a piece of advice” để nói một lời khuyên.",
  ),
  entry(
    "agreement",
    "Hòa hợp chủ ngữ và động từ",
    "grammar",
    "B1",
    "Cấu trúc câu",
    "Tìm danh từ hoặc đại từ làm trung tâm của chủ ngữ rồi chia động từ theo số của nó. One of + danh từ số nhiều có chủ ngữ chính là one. Trong văn viết trang trọng, either/neither of thường đi với động từ số ít. Với either A or B, động từ thường hòa hợp với chủ ngữ gần nhất. Danh từ tập hợp trong tiếng Anh-Anh có thể dùng số ít khi coi là một đơn vị và số nhiều khi nhấn vào từng thành viên. A number of + danh từ số nhiều đi với động từ số nhiều; the number of đi với số ít.",
    "Các cụm bắt đầu bằng of hoặc with có thể nằm giữa chủ ngữ và động từ.",
    "One of the lights is broken. A number of visitors are waiting. The number of visitors has risen.",
    "Động từ thường hòa hợp với chủ ngữ chính, dù danh từ đứng ngay trước động từ có số khác.",
  ),
  entry(
    "comparison",
    "So sánh và mức độ",
    "grammar",
    "B1",
    "So sánh",
    "Tính từ ngắn thường nhận -er, tính từ dài thường dùng more. Có thể thêm much, far, a little trước dạng so sánh hơn. Good → better → best và bad → worse → worst là bất quy tắc. Dùng as + tính từ/trạng từ gốc + as để so sánh ngang bằng. Mẫu the + so sánh hơn, the + so sánh hơn diễn tả hai mức thay đổi cùng nhau.",
    "Than báo hiệu so sánh hơn. Dùng fewer cho vật đếm được và less cho lượng không đếm được.",
    "This route is much shorter. The closer we live, the less time we spend travelling.",
    "Không dùng “more quicker”. Chọn một cách tạo so sánh trong cùng cụm.",
  ),
  entry(
    "time-place",
    "Giới từ chỉ thời gian và nơi chốn",
    "grammar",
    "B1",
    "Giới từ",
    "At đi với giờ hoặc điểm cụ thể; on đi với ngày; in đi với tháng, năm hoặc không gian bao quanh. By chỉ hạn chót, until chỉ hoạt động kéo dài tới một mốc và since chỉ thời điểm bắt đầu.",
    "Hỏi xem cụm sau chỗ trống là điểm, khoảng, hạn chót hay thời điểm bắt đầu.",
    "We meet at nine on Monday. Send the form by Friday. The office stays open until six.",
    "“Finish by six” cho phép xong trước sáu giờ. “Work until six” nói đến việc kéo dài tới sáu giờ.",
  ),
  entry(
    "verb-meaning", "Gerund và infinitive thay đổi nghĩa", "grammar", "B2", "Mẫu động từ",
    "Remember/forget doing nói về ký ức đã làm; remember/forget to do nói về việc cần làm. Try doing là thử một cách, try to do là cố gắng. Regret doing là tiếc về việc đã làm; regret to inform là công thức thông báo tin không vui. Stop doing là thôi làm, stop to do là tạm dừng để làm việc khác.",
    "Đọc mệnh đề sau và xác định thứ tự hoặc mục đích của hai hành động.",
    "I remembered locking the door. Please remember to lock it tonight. If the app freezes, try closing it first.",
    "I stopped to drink water nghĩa là dừng một việc khác để uống nước.",
  ),
  entry(
    "word-families", "Word families và sắc thái", "words", "B2", "Cấu tạo từ",
    "Học từ gốc, từ loại và cụm hay đi cùng: significance (n.), significant (adj.), significantly (adv.), insignificant (adj.). Significant có thể nghĩa là đáng kể hoặc có ý nghĩa; strong và large không thay thế nó ở mọi ngữ cảnh.",
    "Sau a/an thường cần cụm danh từ. Trước danh từ có thể là tính từ; sau tăng/giảm thường cần trạng từ để nêu mức độ.",
    "There was a significant improvement. Service quality improved significantly.",
    "Không suy ra mọi hậu tố tạo được từ đúng hoặc trạng từ có cùng sắc thái. Tra cả từ loại và ví dụ.",
  ),
  ...vocabulary,
  entry(
    "core-strategy",
    "Core: chọn cấu trúc và từ đi theo cụm",
    "strategy",
    "B1",
    "Aptis Core",
    "Đọc toàn câu trước; loại phương án sai loại từ hoặc thì, sau đó kiểm tra kết hợp từ và mức độ trang trọng.",
    "Nhìn bên trái và bên phải chỗ trống. Dấu hiệu thì có thể nằm trong một mệnh đề khác.",
    "‘do someone a favour’, nhưng ‘make a suggestion’.",
    "Mỗi phương án có thể đúng ở câu khác; kiểm tra đúng ngữ cảnh câu đang làm.",
  ),
  entry(
    "reading-cohesion",
    "Reading: sắp xếp câu và quy chiếu",
    "strategy",
    "B1",
    "Reading",
    "Chọn câu giới thiệu chủ đề trước. Ghép đại từ/cụm chỉ định với đối tượng đã xuất hiện. Dùng thứ tự thời gian và từ nối để chốt các cặp câu.",
    "‘This change’, ‘they’, ‘the trial’ cần thông tin đi trước; “initially” thường mở tiến trình.",
    "The library began a trial. The trial lasted six weeks. This period was enough to collect feedback.",
    "Đừng chỉ bám một từ giống nhau. Một từ có thể lặp lại mà câu không nối được về nghĩa.",
  ),
  entry(
    "reading-evidence",
    "Reading: tìm chi tiết và ý chính",
    "strategy",
    "B1",
    "Reading",
    "Nếu đề hỏi chi tiết, đọc để định vị tên, mốc thời gian hoặc đối tượng, rồi kiểm tra cả câu chứa thông tin. Nếu đề hỏi ý chính, tóm tắt mỗi đoạn bằng vài từ trước khi so với lựa chọn.",
    "What time, where và who thường hỏi chi tiết. Main purpose và best title yêu cầu bao quát cả bài.",
    "‘The room opens at nine, but classes start at ten.’ → mở cửa lúc chín, bắt đầu học lúc mười.",
    "Đáp án có thể dùng từ đồng nghĩa. Với câu hỏi ý chính, một chi tiết đúng vẫn có thể quá hẹp để làm tiêu đề.",
  ),
  entry(
    "reading-opinions",
    "Reading: ghép quan điểm và tiêu đề",
    "strategy",
    "B2",
    "Reading",
    "Ghi cho mỗi người một nhận định ngắn; đối chiếu quan điểm chứ không chỉ từ khóa. Ghép tiêu đề với ý bao trùm cả đoạn thay vì một ví dụ nổi bật.",
    "Chú ý “but”, “even if”, “only if” và các động từ chỉ mức chắc chắn.",
    "‘I would accept a fixed schedule if…’ means the support is conditional.",
    "Người nhắc một giải pháp chưa chắc ủng hộ nó; đọc câu có đánh giá cuối cùng.",
  ),
  entry(
    "listening-signals",
    "Listening: tín hiệu đổi ý, người nói và hàm ý",
    "strategy",
    "B2",
    "Listening",
    "Đọc câu hỏi để biết đang tìm thông tin hay thái độ. Đánh dấu ai phát biểu, ai đồng ý; chờ thông tin sửa lại trước khi chốt.",
    "but, actually, rather, after all và I take your point thường báo hiệu đổi hướng hoặc nhượng bộ.",
    "‘We planned to meet at six, but the room is only free at seven.’ → seven.",
    "Con số nghe đầu tiên có thể là lịch cũ; phương án đúng đôi khi diễn đạt lại chứ không lặp nguyên từ.",
  ),
  entry(
    "listening-inference",
    "Listening: suy luận và thái độ",
    "strategy",
    "B2",
    "Listening",
    "Tách sự việc được nhắc đến khỏi cách người nói đánh giá nó. Với hội thoại, ghi một dòng cho mỗi người rồi tìm chỗ họ đồng ý, nhượng bộ hay dè dặt. Chọn cách diễn đạt tương đương với toàn ý.",
    "Could, seems và I would be careful thường giảm mức chắc chắn. But và although có thể báo vế sau đổi hướng.",
    "‘The increase looks promising, but it’s too soon to decide.’ → the speaker is cautiously positive.",
    "Nếu lựa chọn dùng always, proves hoặc definitely, hãy kiểm tra xem người nói có chắc đến mức đó không.",
  ),
  entry(
    "writing-register",
    "Writing: thân mật và trang trọng",
    "strategy",
    "B2",
    "Writing",
    "Xác định người nhận, mục đích và số từ cho từng ô. Với email: lý do viết → ảnh hưởng → đề xuất/kết thúc. Với bạn bè: tự nhiên, trực tiếp, có thể dùng dạng rút gọn.",
    "‘Hi Sam’ hợp với bạn; ‘Dear Event Coordinator’ và ‘I would appreciate…’ hợp trong thư trang trọng.",
    "Informal: Could we meet later? Formal: Would it be possible to arrange a later session?",
    "Không đổi vài từ rồi giữ nguyên giọng điệu; email trang trọng cũng cần bố cục và lời kết phù hợp.",
  ),
  entry(
    "speaking-development",
    "Speaking: mở rộng ý và so sánh",
    "strategy",
    "B2",
    "Speaking",
    "Trả lời trực tiếp, nêu lý do rồi cho ví dụ. Với hai hình, nêu một điểm chung và so sánh theo cùng một tiêu chí; với ý kiến, thêm một giới hạn hoặc điều kiện.",
    "Dùng ‘In both pictures…’, ‘Whereas…’, ‘One reason is…’ hoặc ‘On balance…’.",
    "In both pictures people are learning, but the group can give immediate feedback.",
    "Không liệt kê tất cả đồ vật trong tranh nếu đề yêu cầu so sánh trải nghiệm hoặc nêu lựa chọn.",
  ),
  entry(
    "writing-purpose", "Writing: xin lỗi, khiếu nại và đề xuất", "strategy", "B2", "Writing",
    "Nêu lý do viết ngắn gọn, đưa một chi tiết kiểm chứng được rồi đề nghị bước tiếp theo. Khi xin lỗi, nhận trách nhiệm và nêu cách khắc phục. Khi đề xuất, nói phương án giúp ai và bằng cách nào.",
    "Cụm gợi ý: I apologise for… / I am writing regarding… / Could you please confirm…?",
    "I apologise for sending the file late. I have attached the updated version and will confirm the figures by Friday.",
    "Tránh chỉ viết I hope you can help mà không nói bạn cần người nhận làm gì.",
  ),
  entry(
    "speaking-pronunciation", "Speaking: âm cuối, trọng âm và ngắt nghỉ", "strategy", "B2", "Phát âm",
    "Phân biệt ship /ʃɪp/ và sheep /ʃiːp/. Đuôi -ed có /t/ sau âm vô thanh (worked), /d/ sau âm hữu thanh (played), /ɪd/ sau /t/ hoặc /d/ (wanted). Đánh dấu trọng âm từ và nghỉ giữa cụm ý; khi nghe, chú ý phụ âm cuối nối sang nguyên âm đầu từ sau.",
    "Nghe → ghi cụm nghe được → nhắc lại chậm → nói theo mẫu, sau đó tự nghe bản thu.",
    "PHOtograph → phoTOGraphy. Turn it off. After the meeting | I sent the revised notes.",
    "Mục tiêu là người nghe hiểu dễ. Các giọng khác nhau có thể nối âm khác nhau.",
  ),

];

const byId = new Map(knowledge.map((item) => [item.id, item]));
export const getKnowledge = (id: string) => byId.get(id);
export const dailyTheory = [
  "tenses",
  "conditionals",
  "tenses",
  "modals",
  "tenses",
  "passive",
  "relative",
  "patterns",
  "patterns",
  "conditionals",
  "patterns",
  "reported",
  "connectors",
  "tenses",
  "connectors",
  "writing-register",
  "listening-signals",
  "argument-words",
  "conditionals",
  "inversion",
  "speaking-development",
];

export function questionTheory(question: Question, skill?: Skill) {
  if (question.meta && getKnowledge(question.meta.linkedTheoryId))
    return question.meta.linkedTheoryId;
  const daily = lessons.findIndex((item) =>
    item.questions.some((q) => q.prompt === question.prompt),
  );
  const cue = `${question.kind ?? ""} ${question.explanation}`.toLocaleLowerCase("vi");
  if (skill === "listening" || question.audioId) return "listening-signals";
  if (
    /ghép|opinion|heading|tiêu đề|lập trường|suy luận/.test(cue) &&
    (skill === "reading" || question.source)
  )
    return "reading-opinions";
  if (
    skill === "reading" ||
    question.source ||
    /cohesion|sentence comprehension|liên kết văn bản/.test(cue)
  )
    return "reading-cohesion";
  if (/collocation|cụm tự nhiên|kết hợp từ|cụm từ tự nhiên/.test(cue)) {
    if (daily === 1 || /plastic|carbon/.test(cue)) return "green-words";
    if (/cast|doubt|alleviate|exacerbate/.test(cue)) return "argument-words";
    return "work-words";
  }
  if (/phrasal|cụm động từ/.test(cue)) return "daily-words";
  if (daily >= 0) return dailyTheory[daily];
  if (/đảo|câu chẻ|nhấn mạnh/.test(cue)) return "inversion";
  if (/điều kiện|giả định/.test(cue)) return "conditionals";
  if (/quan hệ|which was/.test(cue)) return "relative";
  if (/bị động/.test(cue)) return "passive";
  if (/suy đoán|must have|should/.test(cue)) return "modals";
  if (/tường thuật/.test(cue)) return "reported";
  if (/đếm được|mạo từ|lượng từ/.test(cue)) return "articles-quantity";
  if (/chủ ngữ.*số (ít|nhiều)|hòa hợp/.test(cue)) return "agreement";
  if (/so sánh|fewer/.test(cue)) return "comparison";
  if (/hạn chót|giới từ.*thời gian/.test(cue)) return "time-place";
  if (/hoàn thành|tiếp diễn|quá khứ|trợ động từ/.test(cue)) return "tenses";
  if (/although|despite|therefore/.test(cue)) return "connectors";
  if (/sắc thái|nghĩa theo ngữ cảnh/.test(cue)) return "argument-words";
  return "core-strategy";
}

const hints: Record<string, string> = {
  tenses: "Đánh dấu mốc thời gian trước. Việc đang kéo dài, đã kết thúc hay đã xong trước một mốc khác?",
  conditionals: "Xét riêng thời điểm ở điều kiện và kết quả. Hai vế có thể nói về hai thời điểm khác nhau.",
  relative: "Tìm danh từ mà mệnh đề bổ nghĩa, rồi xem chỗ trống làm chủ ngữ, chỉ nơi chốn hay chỉ sở hữu.",
  passive: "Hỏi ai thực hiện và ai nhận hành động, sau đó đối chiếu với thì của câu.",
  modals: "Xác định mức chắc chắn, mức cần thiết và thời điểm mà người nói đang xét.",
  "articles-quantity": "Danh từ phía sau đếm được không? Kiểm tra số ít, số nhiều rồi mới chọn lượng từ.",
  agreement: "Tìm phần chính của chủ ngữ. Cụm đứng sát động từ có thể chỉ bổ nghĩa cho chủ ngữ.",
  inversion: "Xem cụm đầu câu có sắc thái phủ định hoặc giới hạn không. Xác định đâu là mệnh đề chính.",
  connectors: "Các ý đang đối lập, giải thích nguyên nhân hay nêu kết quả? Kiểm tra cấu trúc phía sau từ nối.",
  "reading-evidence": "Gạch từ khóa trong câu hỏi. Quay lại đoạn văn tìm cách diễn đạt tương đương và kiểm tra toàn bộ câu liên quan.",
  "reading-cohesion": "Tìm câu giới thiệu chủ đề. Đối chiếu đại từ và từ nối với thông tin đã xuất hiện trước đó.",
  "reading-opinions": "Tìm chỗ người viết đánh giá điều vừa được nhắc đến. Tách ý kiến cuối cùng khỏi ví dụ hay ý đã bị bác bỏ.",
  "work-words": "Xác định hành động trong câu và từ nào thường đi cùng danh từ ở ngay sau chỗ trống.",
  "daily-words": "Đọc cả cụm động từ và giới từ đi kèm, rồi thử nghĩa đó trong tình huống của câu.",
  "green-words": "Xác định câu nói về việc giảm, xử lý hay dùng lại thứ gì và kiểm tra cụm từ tương ứng.",
  "argument-words": "Xem người viết muốn củng cố, phản bác hay giới hạn nhận định, sau đó so các lựa chọn về sắc thái.",
  "listening-signals": "Đọc câu hỏi trước khi nghe lại. Nếu có hai địa điểm hoặc hai thời điểm, hãy nghe xem người nói giữ lựa chọn nào.",
  "listening-inference": "Tóm tắt thái độ mỗi người bằng vài từ. Chú ý chỗ họ nhượng bộ, đổi ý hoặc giới hạn mức chắc chắn.",
};

export function questionHint(question: Question) {
  return hints[questionTheory(question)] ??
    "Đọc trọn câu. Kiểm tra cấu trúc quanh chỗ trống và nghĩa của cả câu trước khi chọn.";
}

export function tagQuestion(
  question: Question,
  skill: Skill,
  level: Level,
  id: string,
  topic = "Tiếng Anh thực hành",
  theory?: string,
): Question {
  const linkedTheoryId = theory ?? questionTheory(question, skill);
  return {
    ...question,
    meta: {
      id,
      skill,
      aptisPart: question.kind ?? (skill === "grammar" ? "Core · Grammar" : "Luyện kỹ năng"),
      level,
      topicTag: topic,
      subSkill:
        (theory && skill === "grammar" ? getKnowledge(theory)?.title : question.kind) ??
        getKnowledge(linkedTheoryId)?.title ?? "Luyện kỹ năng",
      difficultyWeight: level === "B1" ? 1 : level === "B2" ? 2 : 3,
      commonTrap: getKnowledge(linkedTheoryId)?.trap ?? "",
      linkedTheoryId,
    },
  };
}

export function tagTask(
  task: OpenTask,
  skill: "writing" | "speaking",
  level: Level,
  id: string,
  aptisPart: string,
): OpenTask {
  const linkedTheoryId = strategies[skill];
  return {
    ...task,
    meta: {
      id,
      skill,
      level,
      aptisPart,
      topicTag: "Giao tiếp thực hành",
      subSkill: task.title,
      difficultyWeight: level === "B1" ? 1 : level === "B2" ? 2 : 3,
      commonTrap: getKnowledge(linkedTheoryId)?.trap ?? "",
      linkedTheoryId,
    },
  };
}
