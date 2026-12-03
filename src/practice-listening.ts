import { type Level, type Question } from "./content";
import { tagQuestion } from "./knowledge-data";

type ListeningItem = [
  kind: "chi tiết" | "ý chính" | "thái độ" | "suy luận" | "quan điểm",
  prompt: string,
  answer: string,
  distractor1: string,
  distractor2: string,
  explanation: string,
];
type ClipScript = {
  id: string;
  level: Level;
  topic: string;
  lines: [voice: "slt" | "rms", text: string][];
  keywords: string[];
  items: ListeningItem[];
};

export const practiceAudioScripts: ClipScript[] = [
  {
    id: "b1-walking-tour",
    level: "B1",
    topic: "Tham quan thành phố",
    lines: [
      [
        "slt",
        "Hi, this is Ellie from the city walking tour. Tomorrow we will meet at the entrance to the old station, not at the museum. The tour begins at ten, but please arrive ten minutes early so I can check the list. If you bring a bag, you can leave it in a locker at the station.",
      ],
    ],
    keywords: ["old station", "arrive ten minutes early", "leave it in a locker"],
    items: [
      [
        "chi tiết",
        "Where will tomorrow’s group meet?",
        "At the entrance to the old station.",
        "At the museum ticket desk.",
        "Outside the city library.",
        "Điểm gặp là entrance to the old station. Museum được nhắc để sửa thông tin.",
      ],
      [
        "chi tiết",
        "Why should people arrive early?",
        "So Ellie can check who is there.",
        "So they can buy a ticket from the museum.",
        "So everyone can watch a short film.",
        "Check the list là kiểm tra danh sách người tham gia.",
      ],
      [
        "chi tiết",
        "What can participants put in a locker?",
        "A bag.",
        "Their walking ticket.",
        "Their lunch order.",
        "Lời nhắn nói có thể để túi trong tủ ở ga.",
      ],
    ],
  },
  {
    id: "b1-swim-lesson",
    level: "B1",
    topic: "Đổi lịch lớp bơi",
    lines: [
      ["rms", "Hello, reception. How can I help?"],
      ["slt", "Hi. I booked the swimming lesson on Tuesday evening. Can I change it to Thursday?"],
      [
        "rms",
        "Thursday is full. I can move you to Friday at six, or Saturday at nine in the morning.",
      ],
      ["slt", "Friday at six would be good. Do I need to bring a towel?"],
      ["rms", "Yes, please. We can lend you goggles, but you will need your own towel."],
    ],
    keywords: ["thursday is full", "friday at six", "your own towel"],
    items: [
      [
        "chi tiết",
        "Why can the caller not choose Thursday?",
        "There are no places left.",
        "The pool will be closed.",
        "There is no evening teacher.",
        "Thursday is full là lớp thứ Năm đã kín chỗ.",
      ],
      [
        "chi tiết",
        "When will the caller attend?",
        "Friday evening.",
        "Saturday morning.",
        "Tuesday evening.",
        "Người gọi chốt Friday at six sau khi nghe hai phương án.",
      ],
      [
        "chi tiết",
        "What does the caller need to bring?",
        "A towel.",
        "A spare pair of goggles.",
        "A registration form.",
        "Bể có thể cho mượn kính, nhưng cần tự mang khăn.",
      ],
    ],
  },
  {
    id: "b1-parcel-update",
    level: "B1",
    topic: "Nhận bưu kiện",
    lines: [
      [
        "rms",
        "Hello, this is a message for Alex about your parcel. The street is closed today because workers are fixing a pipe, so I have taken the box to the newsagent across from the train station. The shop closes at seven this evening. Show the shop assistant the message on your phone when you collect it. You do not need to pay anything at the shop.",
      ],
    ],
    keywords: ["fixing a pipe", "newsagent across from the train station", "message on your phone"],
    items: [
      [
        "chi tiết",
        "Why was the parcel taken somewhere else?",
        "The street was closed for repair work.",
        "Alex entered the wrong town.",
        "The parcel was too large to carry.",
        "Đường đóng vì thợ đang sửa ống. Câu không nêu vấn đề kích thước hay địa chỉ.",
      ],
      [
        "chi tiết",
        "Where can Alex collect the parcel?",
        "At the newsagent opposite the station.",
        "At the station ticket office.",
        "At the pipe repair company.",
        "Across from the train station nghĩa là đối diện ga.",
      ],
      [
        "chi tiết",
        "What does Alex need to show?",
        "The message on the phone.",
        "A payment collection form.",
        "A train ticket.",
        "Người giao yêu cầu đưa tin nhắn trên điện thoại, không thu tiền.",
      ],
    ],
  },
  {
    id: "b2-evening-tram",
    level: "B2",
    topic: "Thông báo giao thông",
    lines: [
      [
        "slt",
        "Good evening. Trams to the university will stop at Central Square after eight tonight while engineers repair a signal. A replacement bus will continue to the university from the stop outside the post office, two minutes from the square. Your tram ticket is valid on the bus. We expect the normal route to reopen tomorrow morning, although the first departure may be a few minutes late.",
      ],
    ],
    keywords: ["stop at central square", "outside the post office", "valid on the bus"],
    items: [
      [
        "chi tiết",
        "Where does the replacement bus leave from?",
        "Outside the post office.",
        "The university tram stop.",
        "Inside the main station car park.",
        "Xe thay thế đón ở điểm ngoài bưu điện, cách quảng trường hai phút.",
      ],
      [
        "chi tiết",
        "What is said about the fare for the replacement bus?",
        "Passengers can use their tram ticket.",
        "Passengers pay a reduced bus fare.",
        "Passengers must get a new ticket at the square.",
        "Valid on the bus cho biết vé tàu điện vẫn có giá trị.",
      ],
      [
        "suy luận",
        "What should early travellers allow for tomorrow?",
        "A possible slight delay.",
        "Another evening without a tram.",
        "A permanent change to the route.",
        "Dự kiến mở lại buổi sáng nhưng chuyến đầu có thể muộn vài phút.",
      ],
    ],
  },
  {
    id: "b2-market-stalls",
    level: "B2",
    topic: "Trao đổi về chợ phiên",
    lines: [
      [
        "slt",
        "I thought moving the food stalls indoors would encourage people to stay longer. The wind is a real problem in winter.",
      ],
      [
        "rms",
        "I agree about the weather, but the hall is smaller. If queues block the entrances, visitors may leave sooner.",
      ],
      [
        "slt",
        "What if we try it for one weekend and mark a separate route for people who only want to buy bread?",
      ],
      [
        "rms",
        "That sounds workable, as long as we count how many people use both entrances before making the change permanent.",
      ],
    ],
    keywords: [
      "the hall is smaller",
      "try it for one weekend",
      "before making the change permanent",
    ],
    items: [
      [
        "quan điểm",
        "What makes the man cautious about using the hall?",
        "Queues could get in the way of people coming in.",
        "Food might get cold faster indoors.",
        "The hall is too far from the market.",
        "Người nói nam lo hàng chờ chắn lối vào vì hội trường nhỏ hơn.",
      ],
      [
        "chi tiết",
        "What does the woman propose first?",
        "Test the move for one weekend.",
        "Move the market permanently next month.",
        "Let only bread sellers use the hall.",
        "Try it for one weekend là thử trong một cuối tuần.",
      ],
      [
        "quan điểm",
        "What do both speakers accept by the end?",
        "A trial is a reasonable next step.",
        "The whole market should move indoors immediately.",
        "No one should count visitors during the trial.",
        "Người nam chấp nhận phương án thử với điều kiện đo lượng người trước khi quyết định lâu dài.",
      ],
    ],
  },
  {
    id: "b2-workshop-feedback",
    level: "B2",
    topic: "Phản hồi sau buổi học",
    lines: [
      [
        "rms",
        "The survey made the workshop look very successful. Most participants gave it five stars. When we called a few people a week later, however, they said they had enjoyed the demonstrations but had not tried the task at work. Several were unsure which tool to use first. For the next workshop, I would keep the live demonstrations and add a short exercise that each participant completes without help.",
      ],
    ],
    keywords: ["had not tried the task at work", "which tool to use first", "without help"],
    items: [
      [
        "ý chính",
        "What did the follow-up calls reveal?",
        "Enjoying the session did not guarantee people could use the skill.",
        "People had disliked the demonstrations from the start.",
        "Participants had already trained their colleagues.",
        "Đánh giá tích cực về buổi học khác với khả năng áp dụng tại nơi làm việc.",
      ],
      [
        "chi tiết",
        "What were several participants uncertain about?",
        "Which tool to start with.",
        "How to complete the rating survey.",
        "Where the demonstrations took place.",
        "Người học không chắc nên dùng dụng cụ nào trước.",
      ],
      [
        "thái độ",
        "How does the speaker view the demonstrations?",
        "They are worth keeping alongside an independent exercise.",
        "They should be removed from future sessions.",
        "They are sufficient on their own.",
        "Speaker muốn giữ demo và thêm bài tự thực hiện.",
      ],
    ],
  },
  {
    id: "b2-team-handover",
    level: "B2",
    topic: "Bàn giao công việc",
    lines: [
      [
        "rms",
        "Our handover notes are getting quite long. I wanted to replace them with a short call at the end of every shift.",
      ],
      [
        "slt",
        "A call helps when there is a complicated problem, but some people start later. They should be able to see what was decided without asking someone to repeat it.",
      ],
      [
        "rms",
        "True. How about keeping a written record of decisions and only making a call when a problem is still open?",
      ],
      [
        "slt",
        "Yes. We could put the person responsible and the next deadline at the top of the note.",
      ],
    ],
    keywords: [
      "some people start later",
      "written record of decisions",
      "person responsible and the next deadline",
    ],
    items: [
      [
        "suy luận",
        "Why does the woman want a written record?",
        "Staff on later shifts can read the decisions independently.",
        "Every call should be turned into a full transcript.",
        "Talking to colleagues is not allowed during a shift.",
        "Người bắt đầu ca muộn vẫn xem được quyết định mà không phải hỏi lại.",
      ],
      [
        "quan điểm",
        "When do the speakers agree a call would be useful?",
        "When there is an issue that still needs a decision.",
        "At the end of every shift, regardless of need.",
        "Only after every problem has been solved.",
        "Hai người đồng ý chỉ gọi khi có vấn đề chưa giải quyết xong.",
      ],
      [
        "chi tiết",
        "What does the woman suggest putting at the top of the notes?",
        "The owner of the task and the next deadline.",
        "A list of everyone who joined the call.",
        "The dates of all previous shifts.",
        "Câu cuối liệt kê người phụ trách và hạn tiếp theo.",
      ],
    ],
  },
  {
    id: "b2-reuse-cups",
    level: "B2",
    topic: "Thử nghiệm cốc tái sử dụng",
    lines: [
      [
        "slt",
        "We expected the reusable cups to run out by noon, so we bought a second box. In practice we had plenty of cups, but people were leaving them on tables as they left. That made the staff spend time collecting them instead of serving customers. Today we will place a collection basket beside the exit and put a small sign on each table. After that we can check whether fewer cups are left behind.",
      ],
    ],
    keywords: ["leaving them on tables", "beside the exit", "fewer cups are left behind"],
    items: [
      [
        "suy luận",
        "What did the trial show about the original concern?",
        "There were enough cups; collecting them was the difficulty.",
        "The first box of cups was already empty by noon.",
        "Customers refused to use reusable cups.",
        "Người nói đối chiếu dự đoán thiếu cốc với thực tế thừa cốc nhưng khó thu lại.",
      ],
      [
        "chi tiết",
        "Where is the basket going to be put?",
        "Next to the exit.",
        "Under a staff table.",
        "Beside the first box of cups.",
        "Beside the exit là ngay cạnh lối ra.",
      ],
      [
        "ý chính",
        "How will the speaker judge the change?",
        "By seeing how many cups are left on tables.",
        "By counting all paying customers at noon.",
        "By recording how many cups they bought.",
        "Đích là xem có bớt cốc bị để lại sau khi đặt giỏ và bảng nhắc.",
      ],
    ],
  },
  {
    id: "b2-music-room",
    level: "B2",
    topic: "Đặt phòng tập nhạc",
    lines: [
      [
        "slt",
        "Ben, are you still looking for a room to practise on Sunday? The large room has become free.",
      ],
      [
        "rms",
        "We only need the large room for rehearsing together. This week the drummer is away, so we can manage in the smaller room.",
      ],
      [
        "slt",
        "The smaller one is free from eleven. A piano lesson finishes at quarter to eleven, and I need time to reset the room.",
      ],
      [
        "rms",
        "Eleven works. Please keep the larger room available for the youth choir. They are expecting almost twenty people.",
      ],
    ],
    keywords: ["the drummer is away", "free from eleven", "the youth choir"],
    items: [
      [
        "suy luận",
        "Why is Ben willing to use the smaller room?",
        "His full group will not be at this rehearsal.",
        "The large room has no working piano.",
        "His group is moving to a different building.",
        "Tay trống vắng nên nhóm không cần phòng lớn để tập cùng đủ người.",
      ],
      [
        "chi tiết",
        "When can Ben begin using the smaller room?",
        "At eleven.",
        "At quarter to eleven.",
        "At quarter past eleven.",
        "Buổi piano xong 10:45 nhưng phải đợi chuẩn bị phòng tới 11:00.",
      ],
      [
        "chi tiết",
        "Who may need the larger room?",
        "A choir of young people.",
        "A solo piano student.",
        "Ben and his drummer only.",
        "Ben đề nghị để phòng lớn cho youth choir khoảng 20 người.",
      ],
    ],
  },
  {
    id: "c1-road-pricing",
    level: "C1",
    topic: "Đánh giá chính sách đi lại",
    lines: [
      [
        "rms",
        "The first month of the road charge looked encouraging. Fewer cars entered the centre, and buses were more reliable. I am wary of claiming that the charge caused all of that change. A large employer was repairing its building during the same month, so a number of people worked remotely. We should compare the next two months and check traffic on streets just outside the charging zone. A successful policy should reduce congestion, not simply move it to another neighbourhood.",
      ],
    ],
    keywords: ["wary of claiming", "worked remotely", "outside the charging zone"],
    items: [
      [
        "thái độ",
        "What is the speaker's position on the early results?",
        "They are promising but insufficient to establish the cause.",
        "They prove the charge caused every improvement.",
        "They show that the charge has already failed.",
        "Encouraging đi kèm wary of claiming: lạc quan nhưng dè dặt về nguyên nhân.",
      ],
      [
        "chi tiết",
        "What other change may have affected central traffic?",
        "Some employees were working remotely.",
        "Bus drivers had stopped working.",
        "The city increased the number of cars allowed.",
        "Việc sửa tòa nhà khiến một số nhân viên làm từ xa.",
      ],
      [
        "suy luận",
        "Why does the speaker want to check nearby streets?",
        "To see whether congestion has moved outside the zone.",
        "To decide which streets to close permanently.",
        "To find people who could work remotely.",
        "Lo ngại chính sách chỉ chuyển ùn tắc sang một khu vực khác.",
      ],
    ],
  },
  {
    id: "c1-online-survey",
    level: "C1",
    topic: "Diễn giải khảo sát",
    lines: [
      [
        "slt",
        "The survey suggests nearly everyone supports booking appointments online. Can we recommend removing the telephone option?",
      ],
      [
        "rms",
        "I would be careful. We only placed the survey on the booking website. Someone who never uses that site had very little chance of responding.",
      ],
      [
        "slt",
        "So the answers can tell us how existing website users feel, but not whether everyone else can switch.",
      ],
      [
        "rms",
        "Exactly. We could ask some of the callers what prevents them from booking online before recommending a change.",
      ],
    ],
    keywords: [
      "only placed the survey on the booking website",
      "existing website users",
      "ask some of the callers",
    ],
    items: [
      [
        "suy luận",
        "What is the main limitation of the survey?",
        "Users who rely on the phone were unlikely to be included.",
        "It assumed everyone calling had an appointment.",
        "The website was taken down before anyone answered.",
        "Khảo sát đặt trên trang đặt lịch dễ bỏ sót người chỉ dùng điện thoại.",
      ],
      [
        "quan điểm",
        "What do the speakers agree the survey can tell them?",
        "How people who already use the website feel about online booking.",
        "How every group would respond to losing phone booking.",
        "Whether callers gave the same answers as website users.",
        "Hai người thống nhất kết quả chỉ phản ánh người đã dùng website.",
      ],
      [
        "chi tiết",
        "What does the man propose doing next?",
        "Ask callers what stops them from using the website.",
        "Stop answering booking calls immediately.",
        "Repeat the same online survey with a higher target.",
        "Đề xuất hỏi trực tiếp người gọi về rào cản trước khi đề nghị đổi.",
      ],
    ],
  },
  {
    id: "c1-repair-warranty",
    level: "C1",
    topic: "Điều kiện sửa chữa sản phẩm",
    lines: [
      [
        "slt",
        "The policy promises free repairs for two years, which looks generous on paper. The terms, however, exclude faults caused by regular changes of temperature. This would matter for customers who use the equipment outside, even though the manufacturer advertises it for that purpose. Rather than argue that the whole warranty has no value, I would ask the company to give examples of situations it covers and to make the exclusion visible before purchase.",
      ],
    ],
    keywords: [
      "regular changes of temperature",
      "advertises it for that purpose",
      "examples of situations it covers",
    ],
    items: [
      [
        "thái độ",
        "How does the speaker assess the warranty?",
        "It has value, but the practical limits need to be clearer.",
        "It should be removed because it offers no useful service.",
        "It is already clear enough for outdoor users.",
        "Người nói không phủ nhận toàn bộ giá trị, chỉ yêu cầu làm rõ điều kiện loại trừ.",
      ],
      [
        "chi tiết",
        "Which fault may fall outside the warranty?",
        "Damage caused by repeated changes of temperature.",
        "Damage identified within two years indoors.",
        "A missing part found on the day of purchase.",
        "Điều khoản loại lỗi do regular changes of temperature.",
      ],
      [
        "suy luận",
        "Why is outdoor use especially relevant?",
        "The advertised use could make the excluded condition more likely.",
        "People can buy the equipment only at an outdoor event.",
        "Outdoor users have already been warned by the warranty staff.",
        "Quảng cáo dùng ngoài trời, nơi nhiệt độ dễ thay đổi, nên người dùng có thể kỳ vọng sai về phạm vi bảo hành.",
      ],
    ],
  },
];

export const practiceListening = practiceAudioScripts.map(
  ({ id, level, topic, lines, keywords, items }) => ({
    id,
    level,
    keywords,
    transcript: lines.map(([, text]) => text).join("\n\n"),
    questions: items.map(
      ([kind, prompt, answer, distractor1, distractor2, explanation], index): Question => {
        const correct = (index + id.length) % 3;
        const choices = [distractor1, distractor2];
        choices.splice(correct, 0, answer);
        return tagQuestion(
          { prompt, choices, correct, explanation, audioId: id, kind: `Listening · ${kind}` },
          "listening",
          level,
          `practice-listening-${id}-${index + 1}`,
          topic,
          kind === "thái độ" || kind === "suy luận" || kind === "quan điểm"
            ? "listening-inference"
            : "listening-signals",
        );
      },
    ),
  }),
);
