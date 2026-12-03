import {
  grammar,
  listening,
  q,
  reading,
  speaking,
  writing,
  type Level,
  type OpenTask,
  type Question,
} from "./content";
import { tagQuestion, tagTask } from "./knowledge-data";
import { dialogues } from "./exam-listening";

export type Clip = { id: string; transcript: string; keywords: string[]; questions: Question[] };

function clip(id: string, transcript: string, keywords: string[], questions: Question[]): Clip {
  return {
    id,
    transcript,
    keywords,
    questions: questions.map((question) => ({ ...question, audioId: id })),
  };
}

export const listeningBank: Record<Level, Clip[]> = {
  B1: [
    clip(
      "b1-library",
      "Hi, this is a message from Oak Street Library. The book club normally meets upstairs, but today we will meet in the room next to the front desk. Please arrive at a quarter past six. We have spare copies of the book, so there is no need to buy one.",
      ["next to the front desk", "quarter past six", "spare copies"],
      [
        q(
          "Where is today’s book club meeting?",
          "Upstairs",
          "Beside the front desk",
          "Outside the library",
          1,
          "Địa điểm hôm nay là phòng cạnh quầy lễ tân, không phải tầng trên.",
          undefined,
          "Thông tin cụ thể",
        ),
        q(
          "When should members arrive?",
          "At 5:45",
          "At 6:45",
          "At 6:15",
          2,
          "“A quarter past six” là 6 giờ 15.",
          undefined,
          "Thông tin cụ thể",
        ),
        q(
          "Why don’t members need to buy the book?",
          "The library has extra copies.",
          "The meeting was cancelled.",
          "They will discuss a film.",
          0,
          "“Spare copies” là những bản sách có sẵn để dùng thêm.",
          undefined,
          "Lý do",
        ),
      ],
    ),
    clip(
      "b1-market",
      "The Saturday market used to sell mostly clothes, but now it has more food stalls. I go there mainly to buy fruit from nearby farms. You can pay by card at most stalls, though the flower seller only takes cash. I always go early because the market gets crowded after eleven.",
      ["fruit from nearby farms", "only takes cash", "crowded after eleven"],
      [
        q(
          "What does the speaker mainly buy at the market?",
          "Clothes",
          "Flowers",
          "Fruit",
          2,
          "Người nói đến chủ yếu để mua trái cây từ các trang trại gần đó.",
          undefined,
          "Ý chính",
        ),
        q(
          "What do you need to buy flowers?",
          "Cash",
          "A bank card",
          "A booking",
          0,
          "Người bán hoa chỉ nhận tiền mặt.",
          undefined,
          "Thông tin cụ thể",
        ),
        q(
          "Why does the speaker go early?",
          "The fruit is cheaper.",
          "There are fewer people.",
          "The market closes at eleven.",
          1,
          "Chợ đông sau 11 giờ, nên người nói đến sớm hơn.",
          undefined,
          "Lý do",
        ),
      ],
    ),
  ],
  B2: [
    clip(
      "b2-repair",
      "The first repair workshop was advertised as a way to save money. That brought people through the door, but it wasn't what kept them coming back. In a survey, regular visitors said they enjoyed learning alongside people they wouldn't normally meet. We're keeping repairs free, although from next month visitors will book a time slot. That should prevent the long queues that put some newcomers off.",
      ["kept them coming back", "learning alongside people", "book a time slot"],
      [
        q(
          "What kept regular visitors coming back?",
          "A chance to learn with other people",
          "A guarantee that everything would be fixed",
          "A discount on new products",
          0,
          "Tiết kiệm thu hút ban đầu; cơ hội học cùng người khác khiến họ quay lại.",
          undefined,
          "Phân biệt lý do",
        ),
        q(
          "Why will people have to book a time slot?",
          "To collect the repair fee",
          "To reduce waiting",
          "To restrict the workshop to regulars",
          1,
          "Đặt lịch được đề xuất để tránh hàng chờ dài làm người mới ngại tham gia.",
          undefined,
          "Mục đích",
        ),
        q(
          "What is the speaker’s attitude to the change?",
          "Certain it will discourage most visitors",
          "Unwilling to change the system",
          "Hopeful it will solve a practical problem",
          2,
          "“That should prevent…” cho thấy kỳ vọng có căn cứ, không phải sự chắc chắn.",
          undefined,
          "Thái độ",
        ),
      ],
    ),
    clip(
      "b2-school",
      "When the school replaced its printed newsletter with an app, most parents welcomed the instant updates. A few families, however, missed announcements because they shared a phone or rarely had mobile data. The school considered returning to paper for everyone, but decided instead to collect preferences. Families who need printed information now receive it, and time-sensitive messages are also sent by text.",
      ["instant updates", "shared a phone", "collect preferences"],
      [
        q(
          "Why did some families miss information?",
          "The school deleted old messages.",
          "They could not always access the app.",
          "Updates were sent in the wrong language.",
          1,
          "Dùng chung điện thoại hoặc ít có dữ liệu di động làm việc truy cập không ổn định.",
          undefined,
          "Thông tin và diễn giải",
        ),
        q(
          "What decision did the school ultimately make?",
          "Use different channels according to families’ needs.",
          "Send printed newsletters to everyone again.",
          "Use the app as the only channel.",
          0,
          "Nhà trường hỏi nhu cầu và giữ nhiều kênh: in cho người cần, SMS cho tin gấp.",
          undefined,
          "Quyết định cuối cùng",
        ),
        q(
          "What is the main point of the report?",
          "The new app was an outright failure.",
          "Print was more convenient for most parents.",
          "A popular change still needed adjustments for some users.",
          2,
          "Nhiều phụ huynh thích ứng dụng, nhưng nhà trường điều chỉnh để không bỏ sót các gia đình khác.",
          undefined,
          "Ý chính",
        ),
      ],
    ),
  ],
  C1: [
    clip(
      "c1-hybrid",
      "An internal survey seemed to suggest that the shift to hybrid work had improved collaboration. Before celebrating, however, we should ask who replied. The most junior staff were underrepresented, and their experience may be precisely what matters if informal mentoring is becoming rarer. I'm not proposing that we reverse the policy. I am suggesting that an average response can obscure a change concentrated in one group.",
      ["underrepresented", "informal mentoring", "obscure"],
      [
        q(
          "What does the speaker primarily question?",
          "Whether hybrid work can ever support collaboration",
          "Whether the survey reflects the experiences that matter here",
          "Whether mentoring was ever encouraged",
          1,
          "Tác giả chất vấn tính đại diện của phản hồi, đặc biệt với nhân viên mới.",
          undefined,
          "Hàm ý và lập trường",
        ),
        q(
          "Why does the speaker single out junior staff?",
          "They may depend more on support that is becoming less available.",
          "They designed the survey questions.",
          "Their responses were unusually positive.",
          0,
          "Quan hệ giữa nhân viên mới và cơ hội được hướng dẫn ngầm giải thích vì sao nhóm này quan trọng.",
          undefined,
          "Suy luận",
        ),
        q(
          "What is the speaker careful not to recommend?",
          "Examining outcomes for different groups",
          "Questioning the average result",
          "Ending the hybrid policy",
          2,
          "Người nói nói rõ không đề xuất đảo ngược chính sách.",
          undefined,
          "Giới hạn lập luận",
        ),
      ],
    ),
    clip(
      "c1-museum",
      "Free admission was meant to make the museum more accessible. Visitor numbers rose, but that doesn't necessarily tell us whether people who had felt excluded are now coming in. A rise could simply mean that existing visitors come more often. Nor would I dismiss that outcome: repeat visits have real educational value. The issue is that two desirable outcomes are being treated as though they were the same.",
      ["existing visitors", "educational value", "the same"],
      [
        q(
          "Which distinction is central to the speaker’s argument?",
          "Educational visits versus entertainment",
          "Different prices for adults and children",
          "More repeat visits versus reaching previously excluded people",
          2,
          "Người nói phân biệt tần suất ghé thăm với việc tiếp cận người trước đó chưa đến.",
          undefined,
          "Theo dõi lập luận",
        ),
        q(
          "What does “Nor would I dismiss that outcome” signal?",
          "A concession that repeat visits are worthwhile",
          "A denial that visitor numbers rose",
          "A decision to reintroduce fees",
          0,
          "Đây là nhượng bộ: lượt quay lại cũng có giá trị giáo dục.",
          undefined,
          "Sắc thái và dụng ý",
        ),
        q(
          "What evidence would address the concern most directly?",
          "A comparison of ticket designs",
          "Data on who visits and whether they visited before",
          "A longer opening schedule",
          1,
          "Cần biết nhóm nào ghé bảo tàng và họ có phải khách mới hay không.",
          undefined,
          "Suy luận",
        ),
      ],
    ),
  ],
};

export const grammarBank: Record<Level, Question[]> = {
  B1: [
    q(
      "When I arrived, they ___ dinner.",
      "were having",
      "have",
      "are having",
      0,
      "Quá khứ tiếp diễn diễn tả việc đang xảy ra lúc một hành động quá khứ xen vào.",
      undefined,
      "Ngữ pháp · thì",
    ),
    q(
      "That's the café ___ we first met.",
      "who",
      "which",
      "where",
      2,
      "“Where” bổ nghĩa cho địa điểm diễn ra cuộc gặp.",
      undefined,
      "Ngữ pháp · mệnh đề quan hệ",
    ),
    q(
      "The meeting was scheduled for Tuesday, but it has been moved ___ Friday instead.",
      "by",
      "to",
      "at",
      1,
      "“Moved to Friday” chỉ ngày mới của cuộc họp.",
      undefined,
      "Ngữ pháp · giới từ",
    ),
    q(
      "Could you ___ a message for Anna?",
      "take",
      "put",
      "do",
      0,
      "“Take a message” là ghi lại lời nhắn cho người khác.",
      undefined,
      "Từ vựng · kết hợp từ",
    ),
    q(
      "Which word is closest to “delay” in “The rain may delay the match”?",
      "describe",
      "finish",
      "postpone",
      2,
      "“Delay” trong ngữ cảnh này có nghĩa là làm trận đấu diễn ra muộn hơn.",
      undefined,
      "Từ vựng · nghĩa theo ngữ cảnh",
    ),
    q(
      "I need to ___ what time the shop closes.",
      "look after",
      "find out",
      "turn up",
      1,
      "“Find out” là tìm hiểu thông tin chưa biết.",
      undefined,
      "Từ vựng · cụm động từ",
    ),
  ],
  B2: [
    q(
      "If the report had been clearer, we ___ the same problem now.",
      "won’t have",
      "wouldn’t have had",
      "wouldn’t be facing",
      2,
      "Điều kiện trong quá khứ có kết quả giả định ở hiện tại: “wouldn’t be facing … now”.",
      undefined,
      "Ngữ pháp · điều kiện hỗn hợp",
    ),
    q(
      "By the time the grant was approved, the team ___ the pilot.",
      "had already completed",
      "has already completed",
      "already completes",
      0,
      "Quá khứ hoàn thành cho việc kết thúc trước một mốc quá khứ khác.",
      undefined,
      "Ngữ pháp · thì",
    ),
    q(
      "The gallery, ___ renovation took three years, reopened in May.",
      "which",
      "whose",
      "where",
      1,
      "“Whose” nối danh từ “renovation” với đối tượng được bổ nghĩa.",
      undefined,
      "Ngữ pháp · mệnh đề quan hệ",
    ),
    q(
      "The new findings ___ doubt on the original explanation.",
      "cast",
      "raise up",
      "take",
      0,
      "“Cast doubt on” là đặt nghi vấn về độ tin cậy của một lời giải thích.",
      undefined,
      "Từ vựng · kết hợp từ",
    ),
    q(
      "To help local shops stay open, we need to ___ the disruption while repairs are underway.",
      "overlook",
      "prolong",
      "minimise",
      2,
      "“Minimise” nghĩa là giảm mức độ tác động xuống thấp nhất có thể.",
      undefined,
      "Từ vựng · nghĩa theo ngữ cảnh",
    ),
    q(
      "We are starting to ___ volunteers and may have to shorten the event.",
      "look up to",
      "run out of",
      "get away with",
      1,
      "“Run out of” nghĩa là dần hết nguồn lực cần thiết.",
      undefined,
      "Từ vựng · cụm động từ",
    ),
  ],
  C1: [
    q(
      "Rarely ___ such a clear account of how the decision was reached.",
      "we have heard",
      "we hear ever",
      "have we heard",
      2,
      "“Rarely” đứng đầu câu gây đảo trợ động từ lên trước chủ ngữ.",
      undefined,
      "Ngữ pháp · đảo ngữ",
    ),
    q(
      "___ the records been complete, the discrepancy might have been detected sooner.",
      "Had",
      "Were",
      "Should",
      0,
      "“Had the records been complete” là đảo ngữ thay cho “If the records had been complete”.",
      undefined,
      "Ngữ pháp · điều kiện đảo",
    ),
    q(
      "It was the lack of follow-up, ___ the initial error, that undermined confidence.",
      "provided that",
      "rather than",
      "inasmuch as",
      1,
      "“Rather than” tương phản nguyên nhân được nhấn mạnh với phương án bị loại.",
      undefined,
      "Ngữ pháp · cấu trúc nhấn mạnh",
    ),
    q(
      "By covering part of their rising energy bills, a small grant may ___ some of the pressure on local organisations.",
      "entrench",
      "compound",
      "alleviate",
      2,
      "“Alleviate” là giảm nhẹ áp lực; “compound” là làm trầm trọng thêm.",
      undefined,
      "Từ vựng · sắc thái",
    ),
    q(
      "The report stops ___ of recommending a complete withdrawal.",
      "short",
      "low",
      "still",
      0,
      "“Stop short of” là không đi xa đến mức thực hiện hay đề xuất hành động đó.",
      undefined,
      "Từ vựng · cụm cố định",
    ),
    q(
      "The figures should not be treated as ___: the survey deliberately excluded smaller firms.",
      "provisional",
      "representative",
      "comparable over time",
      1,
      "Loại trừ doanh nghiệp nhỏ làm số liệu không đại diện cho toàn bộ doanh nghiệp.",
      undefined,
      "Từ vựng · nghĩa theo ngữ cảnh",
    ),
  ],
};

const sequences = ["A → B → C", "A → C → B", "B → A → C", "B → C → A", "C → A → B", "C → B → A"];

function orderQuestion(
  prompt: string,
  order: NonNullable<Question["order"]>,
  correct: number,
  explanation: string,
  kind: string,
): Question {
  return {
    prompt,
    order,
    choices: sequences,
    correct,
    explanation,
    kind,
    source: order.map((line, index) => `${"ABC"[index]}. ${line}`).join("\n"),
  };
}

export const readingBank: Record<Level, Question[]> = {
  B1: [
    q(
      "Can a beginner attend the session?",
      "Yes, if they book a place.",
      "No, only club members can attend.",
      "Yes, but they must bring a bicycle.",
      0,
      "“No experience necessary” và “reserve a place” cho biết người mới được dự khi đăng ký.",
      "Free cycle safety session. No experience necessary. Please reserve a place online. Bikes and helmets are provided.",
      "Hoàn thành ý câu",
    ),
    orderQuestion(
      "Put the instructions for preparing jars in order.",
      [
        "After that, dry them with a clean towel.",
        "First, wash the jars with hot water.",
        "Finally, put the labels on the dry jars.",
      ],
      2,
      "“First”, “After that” và “Finally” xác định trình tự.",
      "Liên kết văn bản",
    ),
    q(
      "Who prefers an activity that can be done at home?",
      "Mai",
      "Ben",
      "Lina",
      2,
      "Lina muốn học bằng video ngay trong căn hộ của mình.",
      "Mai: I want to work outside in the community garden.\nBen: I learn best when I meet the teacher in person.\nLina: A video lesson I can follow in my flat would suit me.",
      "Ghép quan điểm",
    ),
    q(
      "Which heading fits the paragraph best?",
      "Giving a building a new purpose",
      "Finding a larger space for trains",
      "Taking the train to school",
      0,
      "Đoạn mô tả việc chuyển nhà ga cũ thành không gian dùng chung.",
      "The village station closed many years ago. Last autumn the council repaired the building instead of pulling it down. Today it houses a small room for meetings and a desk where residents can borrow books.",
      "Ghép tiêu đề đoạn văn",
    ),
    q(
      "Why did workshop attendance improve?",
      "The materials became free.",
      "People could attend after work.",
      "The workshop moved to a larger building.",
      1,
      "Thời điểm mới phù hợp với người làm việc trong ngày.",
      "The workshop was free from the start, but few people could come while it ran in the afternoon. Moving it to the evening allowed more residents to take part without leaving work early.",
      "Đọc chi tiết",
    ),
    q(
      "What does the notice say about late arrivals?",
      "They must buy another ticket.",
      "They can enter straight away.",
      "They will wait for a break in the performance.",
      2,
      "“During the interval” nghĩa là trong giờ giải lao.",
      "Doors close at 7 p.m. Late arrivals may take their seats during the interval.",
      "Đọc thông báo",
    ),
  ],
  B2: [
    q(
      "What may happen if the sign-up list is too short?",
      "The venue will be changed.",
      "The course may not run.",
      "Participants will pay more.",
      1,
      "“Subject to minimum enrolment” nghĩa là cần đủ người đăng ký để mở lớp.",
      "The course is subject to minimum enrolment; fees will be refunded if it does not go ahead.",
      "Hiểu thông tin hàm ẩn",
    ),
    orderQuestion(
      "Put the sentences about the battery collection trial in order.",
      [
        "This led staff to support a permanent collection point.",
        "The scheme began as a trial in one office.",
        "During the trial, many more batteries were returned than expected.",
      ],
      3,
      "Thử nghiệm mở đầu; “during the trial” cung cấp kết quả; “this” chỉ kết quả khiến nhân viên ủng hộ.",
      "Liên kết văn bản",
    ),
    q(
      "Who values feedback more than choice of schedule?",
      "Hana",
      "Theo",
      "Rita",
      0,
      "Hana chấp nhận lịch cố định để được góp ý chi tiết.",
      "Hana: I'd accept a fixed timetable if it meant getting detailed comments on my work.\nTheo: I need to choose when I study, even if I only get an answer key.\nRita: I want a course that I can attend with my colleague.",
      "Ghép quan điểm",
    ),
    q(
      "Which heading best captures the paragraph?",
      "A growing demand for cheaper tools",
      "Making access less intimidating",
      "Why experienced makers prefer privacy",
      1,
      "Giới thiệu công cụ và giờ làm việc có người hỗ trợ giúp người mới bớt ngại.",
      "At first, the tool library explained borrowing rules but left users to learn the equipment themselves. New members often returned without borrowing anything. The library now offers introductions to basic tools and runs drop-in hours when experienced volunteers can answer questions.",
      "Ghép tiêu đề đoạn văn",
    ),
    q(
      "What can be inferred about the afternoon sessions?",
      "They attracted people who would not otherwise have attended.",
      "They were introduced because morning attendance had fallen.",
      "They reached the same group as the morning sessions.",
      0,
      "Các buổi sáng vẫn kín chỗ, nhưng một số người chăm sóc gia đình không thể đi buổi sớm. Buổi chiều mở rộng nhóm người có thể tham dự.",
      "When the community centre first offered free computer classes, the morning sessions filled up within days. Staff were pleased with the turnout and initially considered adding another morning class. However, feedback collected at the library suggested that regular carers rarely had time before lunch. Many said they would like to attend but could not arrange cover in the morning.\n\nRather than offer an identical timetable, the centre decided to test one afternoon session for six weeks. It covered the same material and used the same booking system. At the end of the trial, staff compared the booking lists and found little overlap between the two groups. Many of the afternoon attendees also mentioned caring responsibilities when asked why they had selected that time. Both sessions will continue next term.",
      "Suy luận từ chi tiết",
    ),
    q(
      "What is the reviewer’s reservation?",
      "The guide ignores neighbourhoods outside the centre.",
      "The route maps lack useful detail.",
      "Some recommendations may not suit visitors with limited mobility.",
      2,
      "Người đánh giá khen bản đồ nhưng lưu ý tuyến đi bộ có bậc hoặc dốc.",
      "The route maps are exceptionally clear and cover several less-visited areas. My one reservation is that two of the recommended walks involve steps and steep slopes, which the guide barely mentions.",
      "Nhận diện lập trường",
    ),
  ],
  C1: [
    q(
      "What does the committee’s statement imply?",
      "It questions the timetable as well as the proposal itself.",
      "It has already rejected the underlying idea.",
      "It is not yet prepared to commit to implementation.",
      2,
      "Không bác bỏ ý tưởng, nhưng xem mốc thời gian là “premature”.",
      "The committee stopped short of rejecting the principle, but considered it premature to name a date for implementation.",
      "Hiểu hàm ý",
    ),
    orderQuestion(
      "Put the sentences about the proposed scheme in order to preserve the argument.",
      [
        "That concession does not, however, settle the question of who pays.",
        "Supporters argue that the scheme would make the district quieter.",
        "Even its critics acknowledge that this outcome is plausible.",
      ],
      3,
      "“This outcome” nối với lợi ích nêu ở B, sau đó “that concession” nối với sự thừa nhận ở C.",
      "Liên kết lập luận",
    ),
    q(
      "Who argues that wider participation does not guarantee wider influence?",
      "Eli",
      "Nadia",
      "Ivo",
      1,
      "Nadia phân biệt cơ hội phát biểu với khả năng ảnh hưởng đến quyết định.",
      "Eli: A larger turnout makes estimates of public opinion more precise.\nNadia: Giving more people the floor matters little if their proposals never reach the agenda.\nIvo: It is easier to follow a process that has published its rules in advance.",
      "Ghép quan điểm",
    ),
    q(
      "Which heading best captures the distinction made in the paragraph?",
      "Why people rarely follow new rules",
      "Unexpected support for inspections",
      "Compliance on paper and change in practice",
      2,
      "Đoạn đối chiếu hồ sơ tuân thủ và thay đổi thực tế, không phủ nhận giá trị của hồ sơ.",
      "Inspections established that every provider had drawn up a complaints procedure. What they did not establish was whether a dissatisfied customer could actually use one. Several procedures were buried in documents that users seldom received. A record of compliance was therefore informative, but not in itself evidence of improved access.",
      "Tổng hợp và ghép tiêu đề",
    ),
    q(
      "What inference about the pilot is best supported?",
      "The outcome may depend on how participants were selected.",
      "The pilot proves that the method is ineffective.",
      "Participants were chosen at random.",
      0,
      "Những khu phố tham gia tự nguyện, sau nhiều năm vận động, và có sẵn mạng lưới hỗ trợ. Điều đó hạn chế việc khái quát kết quả cho cả thành phố.",
      "After the council trialled a shared cargo-bike scheme, survey respondents in the three participating neighbourhoods reported making fewer short car trips. The evaluation attracted attention as the first local attempt to track changes in travel behaviour rather than simply count bookings. On that basis alone, expanding the trial seems worth considering.\n\nThere is, however, a difficulty with treating the findings as a forecast for the whole city. Each participating neighbourhood had volunteered after years of campaigning for the scheme. Local groups were already available to show residents how to use the bikes and resolve practical problems. That support may account for part of the change attributed to the bikes themselves. The programme may perform differently in places where such groups are inactive or absent.\n\nThe pilot consequently tells us more about what is possible than about what is typical. A second phase would be more informative if it included communities with differing levels of interest and accounted for the cost of providing support where no local network exists.",
      "Đánh giá bằng chứng ở văn bản dài",
    ),
    q(
      "What is the author’s stance on the proposed indicator?",
      "It should replace the existing measures.",
      "It can contribute, but only with additional evidence.",
      "It is irrelevant under all circumstances.",
      1,
      "Tác giả chấp nhận dùng chỉ số nếu kết hợp số liệu bổ sung.",
      "The proposed indicator is attractive because it is cheap to collect. That recommendation is defensible insofar as it supplements rather than displaces information about outcomes that take longer to observe.",
      "Sắc thái lập trường",
    ),
  ],
};

export const writingBank: Record<Level, OpenTask> = {
  B1: {
    title: "Community club discussion",
    limit: "30–40 từ mỗi ý",
    prompt:
      "You are joining a community club’s online discussion. Write a short reply to each question: 1) What activity do you enjoy in your neighbourhood? 2) When is a good time for the club to meet? 3) How could the club help new members feel welcome?",
    guide: "Trả lời từng ý, thêm một lý do hoặc ví dụ cho mỗi câu. Giữ giọng điệu thân thiện.",
    phrases: [
      "I often go to…",
      "Saturday mornings would suit me because…",
      "We could pair each new member with…",
    ],
    sample:
      "1. I often go to the Saturday market because it gives me a chance to see my neighbours. I usually buy some food there and have coffee with a friend afterwards.\n\n2. Saturday mornings would suit me because I normally finish work quite late during the week. If we met at ten, people could still have the rest of the day free.\n\n3. We could pair each new member with someone who already knows the club. They could explain what happens at a meeting and introduce the new person to a few others.",
  },
  B2: {
    title: "Write informally and formally",
    limit: "40–50 từ + 120–150 từ",
    prompt:
      "Your volunteer group has moved its spring event from Saturday to a weekday morning. Write an informal message to a friend in the group explaining how you feel and what you plan to do. Then write a formal email to the organiser explaining the impact and suggesting two practical alternatives.",
    guide:
      "Tách rõ hai phần. Tin nhắn dùng giọng tự nhiên; email trình bày hệ quả và hai phương án cụ thể, lịch sự.",
    phrases: ["I was hoping to…", "I am writing regarding…", "An alternative would be to…"],
    sample:
      "Hi Jo! Have you seen the new date? I was really looking forward to helping, so I’m disappointed that it’s now on a workday. I’m going to ask if we can run an evening session too. Would you be able to help then?\n\nDear Event Coordinator,\nI am writing regarding the decision to move the spring event to a weekday morning. I understand that it may have been difficult to find a suitable weekend venue. However, several volunteers will be at work at the new time, and some visitors may also find it harder to attend.\n\nOne option would be to hold a shorter session on a weekday evening. This would allow volunteers to arrive after work without requiring the venue for the whole day. Alternatively, we could retain the original Saturday date and use the smaller meeting room, with visitors booking different arrival times. This would limit crowding while keeping the event accessible.\n\nI would be happy to ask the other volunteers which option they could support.\n\nKind regards,\nMai",
  },
  C1: {
    title: "An article for a community magazine",
    limit: "180–220 từ",
    prompt:
      "Write an article for a community magazine on whether people should have a right to disconnect from work messages outside working hours. Consider a benefit, a credible counterargument and how the policy could work for people in different roles.",
    guide:
      "Đặt tiêu đề và mở bài cuốn hút; xây dựng lập luận cân bằng, phân biệt ngoại lệ thực sự với thói quen phản hồi ngoài giờ.",
    phrases: [
      "What counts as urgent?",
      "That reservation is not without merit.",
      "A workable compromise would…",
    ],
    sample:
      "When can we switch off?\n\nFor many employees, a message that takes thirty seconds to read is harder to ignore than a task that takes an hour. When every message feels urgent, the working day can continue long after the laptop closes. A right to disconnect would help establish that time off is genuinely time off.\n\nCritics point out that a blanket ban could make life harder for teams whose members work different hours. An employee who starts early, for instance, should not have to postpone an email until every colleague is online. That reservation is not without merit, but the crucial difference is between sending a message and expecting an immediate reply.\n\nA workable compromise would establish response windows and a separate route for genuine emergencies. In teams that need evening cover, a published rota could make it clear who is responsible and ensure that this work is recognised. In other roles, scheduled delivery and clear written guidance may be enough.\n\nA right to disconnect need not make work less flexible. It can protect flexibility by removing the assumption that everyone is available all the time. The real test is whether employees can leave a message unread without worrying that doing so will count against them.",
  },
};

export const speakingBank: Record<Level, OpenTask> = {
  B1: {
    title: "A change in your routine",
    limit: "45–60 giây",
    prompt:
      "Tell us about a change you made to your daily routine. What did you do before? What do you do now? How has the change helped you?",
    guide: "Trả lời cả ba ý, đặt các sự kiện theo thứ tự và làm rõ kết quả.",
    phrases: ["I used to…", "These days I…", "As a result…"],
    sample:
      "I used to check my phone as soon as I woke up. Last month I decided to leave it outside my bedroom overnight. These days I get up, make some tea and read for ten minutes before I look at any messages. At first it felt strange because I wanted to know what was happening, but now I find it much easier to concentrate in the morning. It’s a small change, and I think that makes it easier to keep doing.",
  },
  B2: {
    title: "Compare ways to learn a practical skill",
    limit: "60–90 giây",
    prompt:
      "Compare learning a practical skill from online videos with learning it alongside an experienced person. Explain a benefit of each approach and say which you would choose to learn to repair a bicycle.",
    guide:
      "So sánh theo tiêu chí, chẳng hạn chi phí, phản hồi và an toàn; giải thích lựa chọn thay vì chỉ nêu sở thích.",
    phrases: [
      "One advantage of learning in person is…",
      "By contrast…",
      "For a task that involves safety…",
    ],
    sample:
      "Online videos are useful because you can pause and replay each step, and you can fit them around your schedule. Working alongside an experienced person is less flexible, but they can spot a mistake before it becomes a problem. For repairing a bicycle, I’d start with a short video so I knew the names of the parts. Then I’d ask someone to supervise the first time I worked on the brakes. A repair might look correct without being safe, so in that case I’d value immediate feedback more than convenience.",
  },
  C1: {
    title: "Evaluate a public policy",
    limit: "90–120 giây",
    prompt:
      "A city proposes charging drivers to enter its centre during busy hours. Discuss a likely benefit and an unintended consequence. Say what evidence would lead you to support the policy and suggest one safeguard.",
    guide:
      "Nêu quan hệ nhân quả, phân biệt hiệu quả với công bằng và đặt điều kiện kiểm chứng cho kết luận.",
    phrases: [
      "The proposal rests on the assumption that…",
      "A potential distributional effect is…",
      "I would support it provided that…",
    ],
    sample:
      "The proposal rests on the assumption that, if driving becomes more expensive at peak times, enough people will choose a different route, time or mode of travel. That could make journeys more predictable and reduce exposure to pollution. The benefit, however, might come at a cost to people whose hours and routes are not flexible. A hospital worker starting before the first bus, for example, has fewer alternatives than someone who can work from home. Before supporting the policy, I’d want a pilot that records changes in congestion as well as how costs fall across different workers and neighbourhoods. In particular, a drop in traffic in the centre should not simply mean that it moves to nearby residential streets. I’d also earmark part of the revenue for earlier public transport, rather than assume that a discount alone solves the access problem.",
  },
};

export function practiceQuestions(skill: "grammar" | "reading" | "listening", level: Level) {
  const existing =
    skill === "grammar"
      ? grammar[level]
      : skill === "reading"
        ? reading[level]
        : listening[level].questions.map((question) => ({ ...question, audioId: level }));
  return [
    ...existing.map((question, index) =>
      tagQuestion(question, skill, level, `${skill}-${level}-original-${index + 1}`),
    ),
    ...taggedAssessmentGroup(skill, level),
  ];
}

export function taggedAssessmentGroup(skill: "grammar" | "reading" | "listening", level: Level) {
  const group =
    skill === "grammar"
      ? grammarBank[level]
      : skill === "reading"
        ? readingBank[level]
        : listeningBank[level].flatMap((item) => item.questions);
  return group.map((question, index) =>
    tagQuestion(question, skill, level, `${skill}-${level}-bank-${index + 1}`),
  );
}

export function practiceTasks(skill: "writing" | "speaking", level: Level) {
  const tasks =
    skill === "writing"
      ? [...writing[level], writingBank[level]]
      : [...speaking[level], speakingBank[level]];
  return tasks.map((task, index) =>
    tagTask(
      task,
      skill,
      level,
      `${skill}-${level}-${index + 1}`,
      `${skill === "writing" ? "Writing" : "Speaking"} · Đề mẫu`,
    ),
  );
}

export const audioBank = Object.fromEntries([
  ...Object.entries(listening),
  ...Object.values(listeningBank)
    .flat()
    .map((item) => [item.id, item] as const),
  ...dialogues.map((item) => [item.id, item] as const),
]) as Record<string, Pick<Clip, "transcript" | "keywords">>;
