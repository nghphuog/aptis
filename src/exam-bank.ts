import { grammar, levels, listening, q, type Level, type OpenTask, type Question } from "./content";
import { dialogues } from "./exam-listening";
import { tagQuestion } from "./knowledge-data";

export const exampleMinutes = {
  grammar: 25,
  reading: 35,
  listening: 40,
  writing: 50,
  speaking: 12,
};
type Item = [string, string, string, string, number, string, string];
const extraCore: Record<Level, { grammar: Item[]; vocabulary: Item[] }> = {
  B1: {
    grammar: [
      [
        "These windows ___ every Friday.",
        "are cleaned",
        "cleaned",
        "are cleaning",
        0,
        "Cửa sổ được lau: hiện tại đơn bị động, are + V3.",
        "Bị động",
      ],
      [
        "Mina asked me where ___ from.",
        "did I come",
        "I came",
        "came I",
        1,
        "Trong câu hỏi gián tiếp, chủ ngữ đứng trước động từ.",
        "Câu gián tiếp",
      ],
      [
        "I’m used to ___ early for this job.",
        "wake up",
        "woke up",
        "waking up",
        2,
        "Sau ‘be used to’ dùng danh từ hoặc V-ing.",
        "Mẫu động từ",
      ],
      [
        "I’ll call you as soon as I ___ home.",
        "get",
        "will get",
        "got",
        0,
        "Sau ‘as soon as’ nói về tương lai, dùng hiện tại đơn.",
        "Mệnh đề thời gian",
      ],
    ],
    vocabulary: [
      [
        "I need to ___ a book from the library for my project.",
        "lend",
        "borrow",
        "return to",
        1,
        "Người nói lấy sách dùng tạm: borrow from.",
        "Chọn từ theo ngữ cảnh",
      ],
      [
        "Which phrase means ‘move to the side of the road and stop’?",
        "turn on",
        "set off",
        "pull over",
        2,
        "Trong ngữ cảnh giao thông, pull over là tấp vào lề rồi dừng.",
        "Ghép nghĩa",
      ],
      [
        "Which verb completes ‘___ a decision’?",
        "make",
        "take up",
        "do",
        0,
        "Make a decision là kết hợp từ thông dụng cho việc ra quyết định.",
        "Kết hợp từ",
      ],
      [
        "What is the closest meaning of ‘reply’ in a message?",
        "promise",
        "answer",
        "notice",
        1,
        "Reply là phản hồi, tương đương answer trong ngữ cảnh này.",
        "Từ đồng nghĩa",
      ],
    ],
  },
  B2: {
    grammar: [
      [
        "___ the cost, the project was approved.",
        "Although",
        "However",
        "Despite",
        2,
        "Despite đi với cụm danh từ ‘the cost’.",
        "Từ nối",
      ],
      [
        "The applicants ___ for interview will receive an email.",
        "selected",
        "selecting",
        "who select",
        0,
        "Selected for interview là mệnh đề quan hệ rút gọn bị động.",
        "Mệnh đề quan hệ",
      ],
      [
        "Had I known about the delay, I ___ a different route.",
        "took",
        "would have taken",
        "would take tomorrow",
        1,
        "Điều kiện trái với quá khứ: had + V3, would have + V3.",
        "Điều kiện",
      ],
      [
        "Which is the most suitable request in a formal email?",
        "Send me the form, will you?",
        "Hey, got the form?",
        "I would be grateful if you could send me the form.",
        2,
        "Mẫu ‘I would be grateful if…’ phù hợp với văn phong trang trọng.",
        "Văn phong",
      ],
    ],
    vocabulary: [
      [
        "The two sides finally ___ an agreement.",
        "reached",
        "arrived",
        "found out",
        0,
        "Reach an agreement là đạt được thỏa thuận.",
        "Kết hợp từ",
      ],
      [
        "The manager asked us to ___ the proposal until we had more evidence.",
        "look after",
        "put off discussing",
        "get away with",
        1,
        "Put off + V-ing nghĩa là hoãn hành động.",
        "Chọn từ theo ngữ cảnh",
      ],
      [
        "Which word is closest to ‘feasible’ in ‘a feasible plan’?",
        "expensive",
        "final",
        "practicable",
        2,
        "Feasible và practicable đều chỉ việc có thể thực hiện.",
        "Từ đồng nghĩa",
      ],
      [
        "We need to take these concerns into ___.",
        "account",
        "notice",
        "permission",
        0,
        "Take something into account nghĩa là tính đến điều gì.",
        "Kết hợp từ",
      ],
    ],
  },
  C1: {
    grammar: [
      [
        "Only after the audit ___ the scale of the shortfall.",
        "we understood",
        "did we understand",
        "understood we",
        1,
        "Đảo trợ động từ ở mệnh đề chính sau ‘Only after…’.",
        "Đảo ngữ",
      ],
      [
        "It was the uncertainty about funding ___ led them to postpone the work.",
        "what",
        "whose",
        "that",
        2,
        "Câu chẻ It was X that … làm nổi bật X.",
        "Câu chẻ",
      ],
      [
        "The results are promising, ___ the sample is too small for firm conclusions.",
        "whereby",
        "although",
        "despite",
        1,
        "Although nối một mệnh đề đầy đủ và diễn tả nhượng bộ; despite đi với danh từ hoặc V-ing.",
        "Từ nối",
      ],
      [
        "___ early assurances, the timetable remained uncertain.",
        "Notwithstanding",
        "However",
        "Even though",
        0,
        "Notwithstanding là giới từ trang trọng, có nghĩa ‘mặc dù’.",
        "Văn phong",
      ],
    ],
    vocabulary: [
      [
        "Which word best describes a claim supported only by personal stories?",
        "conclusive",
        "impartial",
        "anecdotal",
        2,
        "Anecdotal chỉ bằng chứng từ trải nghiệm riêng lẻ.",
        "Ghép nghĩa",
      ],
      [
        "The policy was designed to ___ the risk of disruption.",
        "mitigate",
        "provoke",
        "sustain",
        0,
        "Mitigate the risk là giảm rủi ro; provoke trái hướng.",
        "Chọn từ theo ngữ cảnh",
      ],
      [
        "The second study lends ___ to the original hypothesis.",
        "permission",
        "credence",
        "breadth",
        1,
        "Lend credence to nghĩa là làm tăng độ tin cậy.",
        "Kết hợp từ",
      ],
      [
        "Which phrase is closest to ‘tentatively endorse’?",
        "reject without discussion",
        "approve unconditionally",
        "support with reservations",
        2,
        "Tentatively hàm ý ủng hộ dè dặt, chưa cam kết chắc chắn.",
        "Từ đồng nghĩa",
      ],
    ],
  },
};

const mockCoreSupplement: Record<Level, { grammar: Item[]; vocabulary: Item[] }> = {
  B1: {
    grammar: [
      ["We ___ this route every Monday because it is less crowded.", "take", "are taken", "were taking yesterday", 0, "Every Monday chỉ thói quen, dùng hiện tại đơn.", "Ngữ pháp"],
      ["I bought the tickets ___ Thursday, two days before the concert.", "at", "on", "since", 1, "Dùng on trước một ngày trong tuần.", "Ngữ pháp"],
    ],
    vocabulary: [
      ["After the lesson, the teacher ___ us a list of websites.", "paid", "brought up", "gave", 2, "Give someone a list nghĩa là đưa danh sách cho người đó.", "Từ theo ngữ cảnh"],
      ["The sign says the lift is out of ___. Please use the stairs.", "order", "place", "balance", 0, "Out of order nghĩa là thiết bị đang hỏng.", "Cụm từ"],
      ["You can ___ a tablet from the library for one week.", "lend", "borrow", "hire out", 1, "Borrow là mượn từ người khác. Lend là cho người khác mượn.", "Từ theo ngữ cảnh"],
    ],
  },
  B2: {
    grammar: [
      ["I ___ the form yesterday if I had known the office would close early.", "would finish", "will have finished", "would have finished", 2, "Giả định trái quá khứ: if + had + V3, would have + V3.", "Ngữ pháp"],
      ["The equipment ___ at the moment, so we cannot use it until this afternoon.", "is being tested", "tests", "has tested", 0, "At the moment và chủ thể nhận hành động yêu cầu bị động hiện tại tiếp diễn.", "Ngữ pháp"],
    ],
    vocabulary: [
      ["Please ___ an eye on the screen while I check the sound.", "set", "keep", "put", 1, "Keep an eye on là để mắt theo dõi.", "Cụm từ"],
      ["Demand for the evening class was so high that the college added a second ___ of the course at the weekend.", "reason", "criterion", "session", 2, "Session là buổi hoặc đợt học được tổ chức thêm để đáp ứng nhu cầu.", "Từ theo ngữ cảnh"],
      ["It took me a few days to ___ up with the work I missed.", "catch", "set", "run", 0, "Catch up with nghĩa là bắt kịp phần đã bỏ lỡ.", "Cụm động từ"],
    ],
  },
  C1: {
    grammar: [
      ["Little ___ that this minor error would affect every figure in the table.", "she expects", "did she expect", "she had expecting", 1, "Little ở đầu câu với nghĩa phủ định kéo theo đảo did + chủ ngữ + động từ.", "Ngữ pháp"],
      ["The procedure would have been quicker ___ the measurements been taken in advance.", "would", "were", "had", 2, "Đảo điều kiện loại 3 dùng had + chủ ngữ + quá khứ phân từ, trong câu này là had the measurements been taken.", "Ngữ pháp"],
    ],
    vocabulary: [
      ["An early error can ___ through later calculations, affecting every result in the table.", "propagate", "postpone", "prohibit", 0, "Propagate là lan truyền qua các bước tính sau.", "Từ theo ngữ cảnh"],
      ["The spokesperson was careful not to ___ endorsement of the proposal before the board had discussed it.", "deduce", "imply", "impose", 1, "Imply endorsement là ngầm cho thấy đã ủng hộ dù không nói thẳng.", "Từ theo ngữ cảnh"],
    ],
  },
};

function interleave<T>(groups: T[][]) {
  return Array.from({ length: Math.max(...groups.map((group) => group.length)) }, (_, index) =>
    groups.flatMap((group) => (group[index] === undefined ? [] : [group[index]])),
  ).flat();
}

export function coreMock(target: Level) {
  const ordered = [target, ...levels.filter((level) => level !== target)];
  const parts = (["grammar", "vocabulary"] as const).flatMap((section) =>
    interleave(
      ordered.map((level) => {
        const aptisPart = section === "grammar" ? "Core · Grammar" : "Core · Vocabulary";
        const isGrammar = section === "grammar";
        const source = [
          ...grammar[level].filter((question) => (isGrammar ? !question.kind : !!question.kind)),
          ...[...extraCore[level][section], ...mockCoreSupplement[level][section]].map(([prompt, a, b, c, correct, why, kind]) =>
            q(prompt, a, b, c, correct, why, undefined, kind),
          ),
        ];
        return source.map((question, index) => {
          const tagged = tagQuestion(
            question,
            "grammar",
            level,
            `mock-${section}-${level}-${index + 1}`,
            "Core Aptis",
          );
          return { ...tagged, meta: { ...tagged.meta!, aptisPart } };
        });
      }),
    ).slice(0, 25),
  );
  return parts;
}

export const article = [
  "For years the council used the number of books borrowed to decide whether a neighbourhood library was busy. The figure was easy to collect and simple to explain in a budget meeting. Yet a branch manager noticed that the reading room was full on mornings when very few books left the building. Some visitors were filling in forms, others were revising for exams, and a few came for somewhere warm and quiet. These uses did not appear in the borrowing data, although the service would have been less useful without them.",
  "The council decided to investigate rather than replace one headline number with another. At three branches it counted visits at different times of day and asked a short question near the exit: what had brought the person in? To reach people who rarely filled in forms, staff offered paper slips, brief interviews and a version in several languages. Collecting the information took longer than checking loans. It also made clear how much an apparently neutral method could depend on who had the time, confidence or language skills to respond. Staff kept a separate record of the times when interviews were offered. That helped the team notice when a branch seemed to attract only one kind of visitor simply because the survey had not taken place during its evening sessions.",
  "One finding surprised the team. A weekday study room appeared underused around midday, so the council had considered moving a popular children's session into it. Interviews revealed that the room filled up immediately after nearby schools closed. The busiest period lasted less than an hour, but it mattered greatly to pupils who had no quiet desk at home. The comparison showed why averages can be misleading: the same number of visits spread over a day would have suggested a very different need for space.",
  "The project also exposed a difficult trade-off. Extending evening hours would help workers on ordinary schedules, but this would require trained staff at times when the bus service to some branches was poor. Volunteers offered to keep the rooms open, yet the branch manager pointed out that visitors often came for help with confidential documents. A volunteer could give directions or welcome someone without necessarily being able to handle those requests. The team had to distinguish keeping a door open from providing the service people actually expected.",
  "Rather than make every branch deliver identical activities, the team recommended a common baseline and room for local choices. Each branch would provide borrowing, study space and a way to ask for assistance. On top of that, managers could respond to their neighbourhood: a smaller branch near a college might prioritise quiet desks, while another might run classes on using public services online. A flexible model would only be fair, the team argued, if people could see what every branch guaranteed and how local decisions were made.",
  "The council recognised that its findings were not a promise of immediate improvement. The consultation took place in winter, when demand for warm indoor space might be higher. It also took place during an exam period. Instead of announcing that the experiment had proved what every branch needed, the council published its limitations and scheduled checks for summer. It invited community groups to point out which voices were still missing, especially among people who did not currently use a library and therefore had no reason to answer a survey at the door.",
  "A year later, the council still published borrowing figures, but it no longer treated them as a ranking of branches. It reported visits, availability of study space and the kinds of assistance people requested, with short explanations where local patterns differed. The aim was not to make an impressive dashboard. It was to make funding decisions intelligible: residents could see why a quiet-looking branch remained open, or why a busy one needed changes despite already attracting many people. The most useful outcome was a better conversation about what libraries were for.",
];

const headings = [
  "Making funding decisions easier to understand",
  "A peak hidden by the daily average",
  "When access requires more than an open door",
  "What borrowing figures failed to show",
  "The case for replacing all paid staff",
  "Testing what a pilot cannot yet prove",
  "Gathering evidence beyond loan records",
  "A common baseline with room for local needs",
  "Why all branches need the same opening hours",
];
const headingKeys = [3, 6, 1, 2, 7, 5, 0];
const headingExplanations = [
  "Đoạn mở đầu đối chiếu số lượt mượn với các cách dùng không được ghi nhận.",
  "Trọng tâm là cách lấy dữ liệu đa dạng hơn và giảm thiên lệch người trả lời.",
  "Mức trung bình che mất một giờ cao điểm có ý nghĩa đối với học sinh.",
  "Đoạn phân biệt việc mở cửa với khả năng hỗ trợ chuyên môn, bảo mật.",
  "Giải pháp gồm tiện ích tối thiểu chung và lựa chọn thích ứng từng khu vực.",
  "Tác giả nêu giới hạn theo mùa và lịch thi, rồi đề nghị kiểm tra tiếp.",
  "Kết luận nhấn vào việc giải thích quyết định ngân sách cho người dân.",
];

const voices =
  "A · Amira: I do not mind a fixed timetable, provided the course offers feedback from an experienced tutor.\nB · Ben: I would rather work at my own pace, even if there is no feedback. I need to plan around changing shifts.\nC · Cam: I joined because I wanted to meet people with similar goals. Finishing the syllabus is less important to me than staying motivated together.\nD · Diya: I am most concerned about how much the course costs. I would pay a little extra only if I could keep using the materials afterwards.";

export function readingMock() {
  const choices = ["Amira", "Ben", "Cam", "Diya"];
  const opinion = [
    [
      "Who places most value on learning in a group?",
      2,
      "Cam đặt động lực cùng nhau trên việc hoàn thành giáo trình.",
    ],
    [
      "Who accepts a fixed schedule in exchange for feedback?",
      0,
      "Amira chấp nhận lịch cố định nếu được người dạy góp ý.",
    ],
    [
      "Who would give up feedback to have more control over study time?",
      1,
      "Ben ưu tiên tự điều chỉnh nhịp học vì ca làm thay đổi.",
    ],
    [
      "Who might pay more if they could retain access to materials?",
      3,
      "Diya chỉ cân nhắc trả thêm nếu dùng được tài liệu về sau.",
    ],
  ] as const;
  const group = (part: string, level: Level, items: Question[]) =>
    items.map((question, index) => {
      const tagged = tagQuestion(
        question,
        "reading",
        level,
        `mock-reading-${part}-${index + 1}`,
        "Cộng đồng & học tập",
      );
      return { ...tagged, meta: { ...tagged.meta!, aptisPart: `Reading · Part ${part}` } };
    });
  return [
    ...group("1", "B1", [
      q(
        "The library is ___ to all residents, including people without a membership card.",
        "open",
        "closed",
        "private",
        0,
        "‘Open to’ nghĩa là có thể sử dụng hoặc tham gia.",
        undefined,
        "Hiểu câu",
      ),
      q(
        "We moved the class to the evening ___ more people could attend.",
        "although",
        "so that",
        "unless",
        1,
        "‘So that’ giới thiệu mục đích việc chuyển giờ.",
        undefined,
        "Hiểu câu",
      ),
      q(
        "The study room is on the second ___, next to the stairs.",
        "street",
        "door",
        "floor",
        2,
        "‘Second floor’ là tầng thứ hai của tòa nhà.",
        undefined,
        "Hiểu câu",
      ),
    ]),
    ...group("2", "B2", [
      {
        prompt: "Put the instructions for reserving the meeting room in order.",
        order: [
          "Once you receive a confirmation, share the room number with the other attendees.",
          "First, open the booking calendar and choose an available time.",
          "Then enter the meeting title and submit the request.",
        ],
        choices: ["A → B → C", "A → C → B", "B → A → C", "B → C → A", "C → A → B", "C → B → A"],
        correct: 3,
        explanation: "Chọn giờ, gửi yêu cầu, rồi chia sẻ số phòng sau khi nhận xác nhận.",
        kind: "Liên kết văn bản",
      },
      {
        prompt: "Arrange the report about a community kitchen.",
        order: [
          "The team advertised the trial locally after they found a suitable kitchen.",
          "Within a month of that announcement, twenty people had signed up.",
          "The organisers first looked for a room with equipment and enough space.",
        ],
        choices: ["A → B → C", "A → C → B", "B → A → C", "B → C → A", "C → A → B", "C → B → A"],
        correct: 4,
        explanation: "Tìm phòng trước. Sau khi tìm được phòng mới thông báo, rồi có người đăng ký.",
        kind: "Liên kết văn bản",
      },
    ]),
    ...group(
      "3",
      "B2",
      opinion.map(([prompt, correct, explanation]) => ({
        prompt,
        correct,
        explanation,
        choices,
        source: voices,
        kind: "Ghép quan điểm",
      })),
    ),
    ...group(
      "4",
      "C1",
      article.map((text, index) => ({
        prompt: `Choose the best heading for paragraph ${index + 1}. Use each heading at most once.`,
        choices: headings,
        correct: headingKeys[index],
        explanation: headingExplanations[index],
        source: `Paragraph ${index + 1}\n\n${text}`,
        kind: "Văn bản dài · Ghép tiêu đề",
      })),
    ),
  ];
}

export function listeningMock() {
  const solo = (level: Level) =>
    listening[level].questions.map((question, index) =>
      tagQuestion(
        { ...question, audioId: level },
        "listening",
        level,
        `mock-listening-${level}-${index + 1}`,
        "Thông tin và ý chính",
      ),
    );
  return [
    ...solo("B1"),
    ...solo("B2"),
    ...dialogues.flatMap((item, part) =>
      item.questions.map((question, index) =>
        tagQuestion(
          question,
          "listening",
          part === 0 ? "B2" : "C1",
          `mock-listening-${part + 1}-${index + 1}`,
          "Công sở & dịch vụ",
        ),
      ),
    ),
    ...solo("C1"),
  ];
}

type Field = NonNullable<OpenTask["fields"]>[number];
const field = (prompt: string, min: number, max: number): Field => ({ prompt, min, max });
export const mockWriting: OpenTask[] = [
  {
    title: "Part 1 · Join the community club",
    limit: "1–5 từ mỗi ô",
    prompt: "You are joining a community club. Complete the form with words or short phrases.",
    fields: [
      field("Where do you live?", 1, 5),
      field("What do you do?", 1, 5),
      field("Which activity do you enjoy?", 1, 5),
      field("When are you free?", 1, 5),
      field("How did you hear about us?", 1, 5),
    ],
    guide: "Trả lời trực tiếp bằng từ hoặc cụm từ ngắn, không cần câu đầy đủ.",
    phrases: ["On Saturday mornings", "From a friend"],
    sample:
      "1. In central Hanoi.\n2. A university student.\n3. Photography.\n4. On Saturday mornings.\n5. From a friend.",
  },
  {
    title: "Part 2 · Tell the club about yourself",
    limit: "20–30 từ",
    prompt:
      "You have joined the community club. Introduce yourself and explain why you want to take part.",
    fields: [field("Your introduction", 20, 30)],
    guide: "Dùng hai câu liên kết: giới thiệu ngắn, rồi nêu lý do.",
    phrases: ["I recently moved to…", "I’d like to…"],
    sample:
      "I recently moved to the area and would like to meet my neighbours. I enjoy taking photos and hope to learn more about the local community.",
  },
  {
    title: "Part 3 · Join the club discussion",
    limit: "30–40 từ mỗi ô",
    prompt: "Members of the community club are discussing activities for the next month. Respond to all three posts in the group chat.",
    fields: [
      field("Inez: Which activity would you like the club to organise?", 30, 40),
      field("Lucas: What can we do to include people who work on Saturdays?", 30, 40),
      field("Ava: What is a simple way to welcome someone who comes alone?", 30, 40),
    ],
    guide: "Trả lời đúng câu hỏi của từng thành viên. Gắn đề xuất với lý do hoặc ví dụ cụ thể. Dùng giọng hội thoại lịch sự.",
    phrases: ["It would be great to…", "We could offer…", "One simple idea is to…"],
    sample: "I would like the club to organise a short walk with a local historian. I pass several old buildings on my way to work, and it would be interesting to hear how they were used.\n\nWe could offer a weekday evening activity as well as the Saturday session. The two sessions do not have to be identical, but both should give people a chance to meet other members and suggest future events.\n\nOne simple idea is to have a volunteer wait at the entrance. They could introduce anyone arriving alone to a small group, then explain the first activity so the new person knows how to join in.",
  },
  {
    title: "Part 4 · Respond to a change of venue",
    limit: "40–50 / 120–150 từ",
    prompt: "The community club planned an outdoor exhibition for next Saturday. The organiser has announced that it will move to a smaller central hall. Write a message to a club friend and a formal email to the organiser. Explain one effect of the change and suggest a practical response.",
    fields: [
      field("Informal email · To a club friend", 40, 50),
      field("Formal email · To the exhibition organiser", 120, 150),
    ],
    guide: "Cả hai thư cần nói rõ ảnh hưởng và đề xuất. Tin bạn bè có thể nhắc việc hai người sẽ làm. Email trang trọng nêu phương án và yêu cầu người tổ chức phản hồi.",
    phrases: ["Have you heard about…?", "I am writing regarding…", "Could you please confirm…?"],
    sample: "Hi Sam, did you see that the exhibition has moved indoors? Our display might be too wide for the smaller hall. Shall we bring just the folding board and show the extra photos on a tablet? We can meet early to check how much space we have.\n\nDear Exhibition Organiser,\nI am writing regarding the change of venue for next Saturday's community exhibition. I understand that the central hall will protect visitors and equipment from the weather. My group planned a display with two freestanding boards, however, and we may not have room to set them up safely.\nCould you please confirm the width of each display area before Friday? If space is limited, we can bring one board and make the remaining photographs available on a tablet. It might also help to give exhibitors a short setup slot in advance so that we do not all arrive at the entrance at once.\nThank you for your help. Please let me know if you would like a sketch of our revised display.\nYours faithfully,\nTaylor Nguyen",
  },
];

const picture = {
  path: "images/bloom-desk.webp",
  alt: "Sách mở và tách xanh trên bàn cạnh cửa sổ.",
};
const groupPicture = {
  path: "images/group-study.svg",
  alt: "Ba người cùng học quanh bàn ở thư viện.",
};
export const mockSpeaking: OpenTask[] = [
  {
    title: "Part 1 · Talk about yourself",
    limit: "30 giây mỗi câu",
    prompt:
      "1. What do you usually do at weekends?\n2. Where do you like to study?\n3. Tell me about a hobby you enjoy.",
    guide: "Trả lời trực tiếp từng câu. Mở rộng bằng một chi tiết và một lý do.",
    phrases: ["At weekends, I usually…", "I especially enjoy…"],
    sample:
      "At weekends I usually visit my sister and we cook together. I like studying at the library because it's quieter than my flat. My favourite hobby is taking photos; I often walk around the city to find new places to photograph.",
  },
  {
    title: "Part 2 · Describe one picture",
    limit: "45 giây mỗi câu",
    images: [picture],
    prompt:
      "1. Describe what you can see in the picture.\n2. Tell me about a place where you like to read.\n3. Why might some people prefer to read a printed book rather than use a screen?",
    guide: "Từ mô tả tổng quan đến chi tiết; với câu 2 và 3, đưa ví dụ hoặc lý do.",
    phrases: ["In the foreground…", "Some people might prefer…"],
    sample:
      "The picture shows a quiet desk beside a window. There is an open book and a green cup in the foreground. I like to read on the balcony because I can sit outside without being in a busy place. Some readers prefer print because it lets them concentrate without receiving notifications, although a screen can be easier to carry.",
  },
  {
    title: "Part 3 · Compare two places to study",
    limit: "45 giây mỗi câu",
    images: [picture, groupPicture],
    prompt:
      "1. Compare the two pictures.\n2. What are the advantages of each study setting?\n3. Which setting would you choose to prepare for a difficult exam, and why?",
    guide: "So sánh cùng tiêu chí: mức tập trung, phản hồi và tính linh hoạt.",
    phrases: ["Both settings could work for…", "In contrast…", "For an exam, I would…"],
    sample:
      "Both pictures show places where people can learn, but the first is set up for quiet work, while the second encourages discussion. Studying alone makes it easier to set your own pace; a group can help you spot gaps in your understanding. For an exam I would combine them: learn the material on my own, then meet friends to test each other.",
  },
  {
    title: "Part 4 · Access to study spaces",
    limit: "1 phút chuẩn bị · 2 phút nói",
    prompt:
      "1. Describe a time when a shared place helped you learn.\n2. What difficulties can people face when looking for a place to study?\n3. What should a city do to make study areas more accessible?",
    guide:
      "Lập dàn ý cho cả ba câu trong thời gian chuẩn bị. Nói liền mạch: trải nghiệm → vấn đề → đề xuất có lý do.",
    phrases: [
      "What made a difference was…",
      "Access is not only a question of…",
      "One priority should be…",
    ],
    sample:
      "When I was preparing for a presentation at college, my flat was too noisy to practise. A friend suggested a small study room at the library. We booked it for an hour and took turns listening to one another. What made a difference was a simple rule we agreed on: each person would ask one question before offering any advice. By the third attempt, I no longer relied on my notes.\n\nAccess is not only a question of how many seats a city provides. A student on an evening shift may be free only after nine, when the nearest library is closed. Someone else might need step-free access, or a place where they can rehearse aloud. A single quiet room with the same opening hours everywhere would still leave quite a few people out. The challenge is to offer choices without expecting every site to provide everything.\n\nOne priority should be to keep a few branches near public transport open later, with both quiet desks and bookable rooms. I would keep some desks available without a booking, too. Otherwise the best spaces could go to people who have reliable internet and know their schedules weeks ahead. Finally, I would ask visitors and non-visitors what still gets in their way. Counting bookings alone would tell us how many spaces are used, but it would not explain who cannot use them.",
  },
];
