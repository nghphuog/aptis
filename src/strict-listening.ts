import type { Clip } from "./assessment-bank";
import type { Level, Question } from "./content";

type Lines = [voice: string, text: string][];
type AudioScript = { id: string; level: Level; lines: Lines };
const short = [
  [
    "bf_emma",
    "Hello, this is Ivy from Oak Lane Surgery. Your appointment was at five past two, but the dentist has to leave early. Could you come at half past one instead? Please call us if that will be difficult.",
    "When should the patient arrive?",
    ["1:30", "2:05", "2:30"],
    0,
    "Lịch mới được đưa lên 1 giờ 30.",
  ],
  [
    "am_michael",
    "The museum ticket office usually closes at seven. On Wednesdays we close an hour earlier, and today is Wednesday. Please buy any last tickets by half past five.",
    "When does the ticket office close today?",
    ["5:30", "6:00", "7:00"],
    1,
    "Ngày thứ Tư đóng cửa sớm một giờ so với 7 giờ. 5:30 là hạn mua vé.",
  ],
  [
    "af_heart",
    "Pick up the key from the flower shop next to the station. Don't go to the café this time. It closed last month and the owner left the keys with the florist.",
    "Where is the key?",
    ["At the café", "Inside the station", "At the flower shop"],
    2,
    "Chìa khóa đã được gửi ở tiệm hoa.",
  ],
  [
    "bm_george",
    "If you're bringing food to the picnic, we have plenty of fruit and sandwiches already. What we could use is something to drink. There'll be cups on the big table.",
    "What should the listener bring?",
    ["Drinks", "Sandwiches", "Cups"],
    0,
    "Người nói nhờ mang đồ uống. Cốc và đồ ăn đã có.",
  ],
  [
    "bf_isabella",
    "The red bicycles are all booked for Saturday. You can hire a blue one for the same price, or wait until Sunday if you really want a red one.",
    "What is available on Saturday?",
    ["A red bicycle", "A blue bicycle", "A free bicycle"],
    1,
    "Xe xanh còn vào thứ Bảy và giá vẫn như cũ.",
  ],
  [
    "am_fenrir",
    "I thought the printer needed a new cable. The technician checked it and found the paper tray wasn't properly closed. No parts were missing, and it's working again now.",
    "Why did the printer stop working?",
    ["The cable was broken", "There was no paper", "The tray was open"],
    2,
    "Khay giấy chưa được đóng đúng cách.",
  ],
  [
    "af_heart",
    "Your group will meet by the old clock outside Gate Three. The clock inside Gate Three looks similar, so please make sure you wait outside the building.",
    "Where should the group meet?",
    ["Outside Gate Three", "Inside Gate Three", "Outside Gate Two"],
    0,
    "Người nói nhấn mạnh chiếc đồng hồ ở bên ngoài Cổng 3.",
  ],
  [
    "bm_george",
    "We can deliver the washing machine any day this week except Thursday. The driver is free on Friday morning, but if you need an evening slot, Monday is the only option.",
    "When is an evening delivery possible?",
    ["Thursday", "Monday", "Friday"],
    1,
    "Chỉ thứ Hai có khung giao buổi tối.",
  ],
  [
    "bf_emma",
    "Hello, this is the sports centre. To reach reception, press one. To cancel a class you've booked, press two. If you're calling about membership prices, press four.",
    "Which number should someone press to cancel a class?",
    ["1", "4", "2"],
    2,
    "Nhấn 2 để hủy lớp đã đặt.",
  ],
  [
    "am_michael",
    "Your train to Bellford is now leaving from platform eight. The train on platform six is going to Brentford, so please check the name before you get on.",
    "Which platform is the train to Bellford leaving from?",
    ["8", "6", "7"],
    0,
    "Chuyến Bellford đổi sang sân ga số 8. Sân ga 6 đi Brentford.",
  ],
  [
    "bf_isabella",
    "The small concert hall can take eighty people with seats. If you are happy for everyone to stand, it can take a hundred. Since this is a lecture, I'd plan for the smaller number.",
    "How many seated guests can the hall hold?",
    ["100", "80", "18"],
    1,
    "Sức chứa có ghế là 80, đứng là 100.",
  ],
  [
    "am_fenrir",
    "I can lend you my camera but not my tripod. It belongs to the film club and I'm returning it tomorrow. The spare batteries are in the front pocket of the bag.",
    "What can't the listener borrow?",
    ["A camera", "Spare batteries", "A tripod"],
    2,
    "Chân máy thuộc câu lạc bộ và sắp phải trả.",
  ],
  [
    "af_heart",
    "Before you leave the building, please enter your name beside your locker number on the list. You don't have to return your locker key until the final evening of the course.",
    "What should attendees do before leaving today?",
    ["Write their name on a list", "Return their locker key", "Take the list to reception"],
    0,
    "Người học điền tên cạnh số tủ. Chìa khóa trả vào tối cuối khóa.",
  ],
] as const;

const lines: Lines[] = [
  [
    [
      "bm_george",
      "I joined the repair club after my kettle stopped working. I expected someone to fix it for me. The volunteer handed me the tools and let me work it out, with help when I got stuck. That was what made me go back.",
    ],
  ],
  [
    [
      "af_heart",
      "I wasn't sure I could attend because I work most afternoons. Then I found out the club offers one session before work, so I can be home before my shift starts. Without that option, I wouldn't be able to go.",
    ],
  ],
  [
    [
      "am_michael",
      "Nothing I own really needs fixing at the moment. I joined after moving here because I hardly knew anybody. I now have someone to say hello to on the way to work, which matters more to me than the repairs.",
    ],
  ],
  [
    [
      "bf_emma",
      "I'd watched plenty of repair videos online, but I could never tell whether a technique worked on the objects I had. At the club I can try things on the actual equipment before deciding what to do at home.",
    ],
  ],
  [
    [
      "bf_isabella",
      "I thought the school should launch a permanent after-school garden in May. I've changed my mind about that. Let's try it for one term first, so we can see who turns up.",
    ],
    [
      "am_fenrir",
      "A trial makes sense to me. I would also keep the garden open to the public at weekends. It is part of the neighbourhood, after all.",
    ],
    [
      "bf_isabella",
      "I'm not ready to open it at weekends. We have no one to supervise then. I do want us to sell the vegetables, though, to pay for tools. Otherwise the school would have to fund everything.",
    ],
    [
      "am_fenrir",
      "I'd give the first crop away. We haven't grown anything yet, so it seems too early to discuss selling it. On another point, I think we should save one bed for students who use wheelchairs.",
    ],
    [
      "bf_isabella",
      "Absolutely. Let's put a raised bed near the main path so anyone can work on it.",
    ],
  ],
  [
    [
      "bf_emma",
      "Last year our town put free water fountains in three shopping streets. For the first few months everybody talked about how many plastic bottles we must be saving. I work in a café next to one of the fountains, and that wasn't what I noticed first. People sat nearby for longer, particularly on hot afternoons. A place where people stopped only long enough to catch a bus began to feel more like somewhere you could spend time. I am pleased the town is considering other streets. But a fountain that can't be reached in a wheelchair, or that doesn't work after six, won't have the same effect. I'd rather see one more reliable installation in a busy square than six that are promised before anyone knows who will look after them. Maintenance sounds less exciting than a launch, yet it's the part that makes a public service useful.",
    ],
  ],
  [
    [
      "am_michael",
      "When I joined an online book group, the organiser asked us to finish a novel every fortnight. I expected the schedule to help me read more. Instead, I sometimes chose what to read by asking which book I could get through most quickly. I even stopped taking notes because it took too long. We eventually changed the rule. We now choose a novel every month, and in the other weeks someone brings a short story or an extract and explains why they like it. The shorter meetings are often the liveliest. Oddly enough, I now read more novels than I did when there was a rule requiring it. We didn't set ourselves that as a goal. What changed was that people had room to explore. I wouldn't throw out every deadline, but I think groups should look at what a timetable encourages before assuming that more activities mean more learning.",
    ],
  ],
];

const question = (
  prompt: string,
  choices: readonly string[],
  correct: number,
  explanation: string,
): Question => ({ prompt, choices: [...choices], correct, explanation });
const matching = [
  "The meetings fit around their job.",
  "They can try a repair technique on real equipment.",
  "They wanted to meet people in their new area.",
  "A volunteer encouraged them to do the repair themselves.",
  "They can buy tools below the usual price.",
  "They wanted somewhere to donate old appliances.",
];
const options = ["The woman", "The man", "Both speakers"];
const audioScript = (number: number, level: Level, recording: Lines): AudioScript => ({
  id: `exam01-listening-${String(number).padStart(2, "0")}`,
  level,
  lines: recording,
});

export const strictAudioScripts = [
  ...short.map(([voice, script], i) => audioScript(i + 1, "B1", [[voice, script]])),
  ...lines.map((recording, i) => audioScript(i + 14, i < 5 ? "B2" : "C1", recording)),
];

const listeningClips = [
  ...short.map((entry) => [question(entry[2], entry[3], entry[4], entry[5])]),
  ...[3, 0, 2, 1].map((correct, index) => [
    question(
      `Speaker ${index + 1}`,
      matching,
      correct,
      [
        "Tình nguyện viên đưa dụng cụ và để người này tự sửa.",
        "Có buổi họp trước giờ làm nên người này mới tham gia được.",
        "Người này mới chuyển đến và muốn làm quen với hàng xóm.",
        "Câu lạc bộ cho thử kỹ thuật trên thiết bị thực tế.",
      ][index],
    ),
  ]),
  [
    question(
      "Start with a trial before making the garden permanent.",
      options,
      2,
      "Người nữ đề xuất thử một học kỳ, người nam đồng ý.",
    ),
    question(
      "Let the public use the garden at weekends.",
      options,
      1,
      "Người nam muốn mở cuối tuần, người nữ lo không có người giám sát.",
    ),
    question(
      "Sell the vegetables to pay for tools.",
      options,
      0,
      "Người nữ đề xuất bán rau để mua dụng cụ; người nam muốn tặng lứa đầu.",
    ),
    question(
      "Set aside an accessible growing area for some students.",
      options,
      2,
      "Cả hai đồng ý để một luống nâng gần đường chính.",
    ),
  ],
  [
    question(
      "What did the speaker notice first?",
      [
        "How many bottles people saved",
        "How long people stayed in the area",
        "How often the fountains stopped working",
      ],
      1,
      "Người nói thấy mọi người nán lại lâu hơn trước.",
    ),
    question(
      "What matters most to the speaker about expansion?",
      [
        "Installing new fountains on all shopping streets",
        "Announcing an ambitious plan quickly",
        "Making sure each fountain remains usable",
      ],
      2,
      "Người nói ưu tiên khả năng tiếp cận và bảo trì đáng tin cậy.",
    ),
  ],
  [
    question(
      "What unexpected effect did the original rule have?",
      [
        "The speaker chose books mainly for speed.",
        "The group met more frequently.",
        "Members took more detailed notes.",
      ],
      0,
      "Lịch dày khiến người nói chọn sách đọc nhanh và thôi ghi chú.",
    ),
    question(
      "What is the speaker's main point about schedules?",
      [
        "Deadlines should be removed from all groups.",
        "Group leaders should consider the habits that a schedule creates.",
        "Longer books should be the first priority.",
      ],
      1,
      "Đoạn kết nhấn vào hành vi lịch trình khuyến khích, thay vì số hoạt động.",
    ),
  ],
];

export const strictListeningClips: Clip[] = strictAudioScripts.map(({ id, lines }, i) => ({
  id,
  transcript: lines.map(([, text]) => text).join("\n\n"),
  keywords: [],
  questions: listeningClips[i].map((entry) => ({ ...entry, audioId: id })),
}));
