export const levels = ["B1", "B2", "C1"] as const;
export type Level = (typeof levels)[number];
export type Skill = "grammar" | "reading" | "listening" | "writing" | "speaking";
export const objectiveSkills = ["grammar", "reading", "listening"] as const;
export const productiveSkills = ["writing", "speaking"] as const;

export const skills: {
  id: Skill;
  name: string;
  description: string;
  duration: number;
  tone: string;
}[] = [
  {
    id: "grammar",
    name: "Grammar & Vocabulary",
    description: "Ngữ pháp & từ vựng",
    duration: 8,
    tone: "sage",
  },
  { id: "reading", name: "Reading", description: "Đọc hiểu", duration: 12, tone: "blue" },
  { id: "listening", name: "Listening", description: "Nghe hiểu", duration: 10, tone: "lilac" },
  { id: "writing", name: "Writing", description: "Luyện viết", duration: 15, tone: "amber" },
  { id: "speaking", name: "Speaking", description: "Luyện nói", duration: 10, tone: "rose" },
];

export interface ItemMeta {
  id: string;
  skill: Skill;
  aptisPart: string;
  level: Level;
  topicTag: string;
  subSkill: string;
  difficultyWeight: number;
  commonTrap: string;
  linkedTheoryId: string;
}

export interface Question {
  prompt: string;
  choices: string[];
  correct: number;
  explanation: string;
  source?: string;
  kind?: string;
  audioId?: string;
  order?: [string, string, string];
  meta?: ItemMeta;
}

export function q(
  prompt: string,
  a: string,
  b: string,
  c: string,
  correct: number,
  explanation: string,
  source?: string,
  kind?: string,
): Question {
  return { prompt, choices: [a, b, c], correct, explanation, source, kind };
}

interface Lesson {
  title: string;
  subject: string;
  description: string;
  warmup: string;
  words: [string, string, string][];
  point: string;
  rule: string;
  example: string;
  questions: Question[];
}

export const lessons: Lesson[] = [
  {
    title: "Work & Career",
    subject: "Công việc",
    description: "Từ vựng công sở và cách nói về thói quen làm việc.",
    warmup: "What does a good day at work look like for you?",
    words: [
      ["meet a deadline", "hoàn thành đúng hạn", "We need to meet the deadline on Friday."],
      ["workload", "khối lượng công việc", "My workload is lighter this week."],
      ["take initiative", "chủ động", "She took initiative and organized the meeting."],
    ],
    point: "Present simple & present continuous",
    rule: "Dùng hiện tại đơn cho thói quen và hiện tại tiếp diễn cho việc đang diễn ra hoặc tình huống tạm thời.",
    example: "I usually work from the office, but I’m working from home this week.",
    questions: [
      q(
        "I usually ___ the train to work, but today I’m driving.",
        "am taking",
        "take",
        "took",
        1,
        "“Usually” mô tả thói quen, nên dùng hiện tại đơn: “take”.",
      ),
      q(
        "We’re working late so we can ___ the deadline.",
        "take",
        "do",
        "meet",
        2,
        "“Meet a deadline” là cụm từ tự nhiên để nói hoàn thành đúng hạn.",
      ),
    ],
  },
  {
    title: "Green Choices",
    subject: "Môi trường",
    description: "Nói về những lựa chọn nhỏ có ích cho môi trường.",
    warmup: "What is one small thing you do to reduce waste?",
    words: [
      ["cut down on", "cắt giảm", "We’re trying to cut down on plastic."],
      ["reusable", "có thể tái sử dụng", "I carry a reusable bottle."],
      ["carbon footprint", "dấu chân carbon", "Walking can lower your carbon footprint."],
    ],
    point: "First conditional",
    rule: "If + hiện tại đơn, will + động từ nguyên mẫu nói về kết quả có thể xảy ra trong tương lai.",
    example: "If more people cycle, the city will be quieter.",
    questions: [
      q(
        "If we recycle more, we ___ less waste.",
        "produce yesterday",
        "would produced",
        "will produce",
        2,
        "Mệnh đề kết quả của câu điều kiện loại 1 dùng “will + động từ”.",
      ),
      q(
        "A cup you can use again is ___.",
        "reusable",
        "edible",
        "private",
        0,
        "“Reusable” nghĩa là có thể dùng lại.",
      ),
    ],
  },
  {
    title: "Digital Life",
    subject: "Công nghệ",
    description: "Thảo luận về màn hình, ứng dụng và thói quen số.",
    warmup: "Which app could you happily live without?",
    words: [
      ["screen time", "thời gian dùng màn hình", "I limit my screen time at night."],
      ["switch off", "tắt thiết bị", "Switch off notifications before bed."],
      ["reliable", "đáng tin cậy", "Check whether the source is reliable."],
    ],
    point: "Present perfect",
    rule: "Have/has + quá khứ phân từ cho trải nghiệm hoặc thay đổi còn liên quan đến hiện tại.",
    example: "I’ve turned off my notifications, so it’s quieter now.",
    questions: [
      q(
        "She ___ already downloaded the app.",
        "has",
        "have",
        "did",
        0,
        "“She” đi với trợ động từ “has” trong hiện tại hoàn thành.",
      ),
      q(
        "Information from a trustworthy source is ___.",
        "temporary",
        "reliable",
        "silent",
        1,
        "“Reliable” mô tả điều đáng tin cậy.",
      ),
    ],
  },
  {
    title: "Healthy Routines",
    subject: "Sức khỏe",
    description: "Đề xuất thói quen tốt cho sức khỏe và tinh thần.",
    warmup: "What helps you feel rested in the morning?",
    words: [
      ["balanced diet", "chế độ ăn cân bằng", "A balanced diet includes a variety of foods."],
      ["build a habit", "xây dựng thói quen", "Start small to build a habit."],
      ["wind down", "thả lỏng", "Reading helps me wind down."],
    ],
    point: "Giving advice",
    rule: "Should/shouldn’t + động từ nguyên mẫu để đưa lời khuyên nhẹ nhàng.",
    example: "You should take a short break if you feel tired.",
    questions: [
      q(
        "If you can’t sleep, you ___ check your phone in bed.",
        "should to",
        "shouldn’t",
        "shouldn’t to",
        1,
        "Sau “shouldn’t” dùng động từ nguyên mẫu không “to”.",
      ),
      q(
        "“Wind down” is closest in meaning to ___.",
        "hurry",
        "compete",
        "relax",
        2,
        "“Wind down” là từ từ thư giãn sau khi bận rộn.",
      ),
    ],
  },
  {
    title: "Beyond the Map",
    subject: "Du lịch",
    description: "Kể về chuyến đi và những trải nghiệm bất ngờ.",
    warmup: "Where would you go for a quiet weekend?",
    words: [
      ["get around", "di chuyển quanh một nơi", "It’s easy to get around by bus."],
      ["book in advance", "đặt trước", "Book in advance during peak season."],
      ["off the beaten track", "ít người biết đến", "We found a village off the beaten track."],
    ],
    point: "Past simple & past continuous",
    rule: "Quá khứ tiếp diễn tạo bối cảnh; quá khứ đơn diễn tả sự kiện xen vào.",
    example: "We were walking to the station when it started to rain.",
    questions: [
      q(
        "While we ___ for the bus, we met an old friend.",
        "were waiting",
        "wait",
        "are waiting",
        0,
        "Dùng “were waiting” cho hành động đang diễn ra làm bối cảnh.",
      ),
      q(
        "In summer it’s wise to ___ your room in advance.",
        "drive",
        "book",
        "find out",
        1,
        "“Book a room” nghĩa là đặt phòng.",
      ),
    ],
  },
  {
    title: "The Arts Around Us",
    subject: "Văn hóa",
    description: "Chia sẻ cảm nhận về sách, phim và nghệ thuật.",
    warmup: "Which film or book would you recommend, and why?",
    words: [
      ["thought-provoking", "gợi suy nghĩ", "The ending was thought-provoking."],
      ["set in", "lấy bối cảnh ở", "The film is set in London."],
      ["review", "bài nhận xét", "I read a review before buying the book."],
    ],
    point: "Passive voice",
    rule: "Be + quá khứ phân từ khi kết quả hoặc đối tượng quan trọng hơn người thực hiện.",
    example: "The novel was written in 1998.",
    questions: [
      q(
        "The exhibition ___ by a local artist last year.",
        "organized",
        "is organising",
        "was organised",
        2,
        "Triển lãm được tổ chức trong quá khứ: “was organised”.",
      ),
      q(
        "A film that makes you think deeply is ___.",
        "thought-provoking",
        "crowded",
        "in advance",
        0,
        "“Thought-provoking” mô tả điều gợi suy nghĩ.",
      ),
    ],
  },
  {
    title: "A Place to Belong",
    subject: "Cộng đồng",
    description: "Mô tả khu phố và những người làm nơi đó đặc biệt.",
    warmup: "Who makes your neighbourhood feel like home?",
    words: [
      ["sense of belonging", "cảm giác thuộc về", "The club gave me a sense of belonging."],
      ["volunteer", "tình nguyện", "You can volunteer at the library."],
      ["accessible", "dễ tiếp cận", "The centre is accessible by bus."],
    ],
    point: "Defining relative clauses",
    rule: "Dùng who cho người, which/that cho vật và where cho nơi chốn.",
    example: "It’s a place where neighbours meet every Sunday.",
    questions: [
      q(
        "This is the café ___ we hold our meetings.",
        "who",
        "where",
        "whose",
        1,
        "“Where” bổ nghĩa cho địa điểm “the café”.",
      ),
      q(
        "If an activity is easy to join, it is ___.",
        "remote",
        "crowded",
        "accessible",
        2,
        "“Accessible” nghĩa là có thể tiếp cận hoặc tham gia dễ dàng.",
      ),
    ],
  },
  {
    title: "Better Meetings",
    subject: "Công sở",
    description: "Điều phối cuộc họp và đề xuất bước tiếp theo.",
    warmup: "What makes a meeting worth your time?",
    words: [
      ["follow up", "liên hệ hoặc xử lý tiếp", "I’ll follow up with an email."],
      ["agenda", "chương trình họp", "Time for the last item on the agenda."],
      ["reach a consensus", "đạt đồng thuận", "We finally reached a consensus."],
    ],
    point: "Polite suggestions",
    rule: "Could + động từ nguyên mẫu hoặc How about + V-ing giúp đề xuất lịch sự.",
    example: "How about moving the meeting to Thursday?",
    questions: [
      q(
        "How about ___ the discussion until Friday?",
        "postpone",
        "to postpone",
        "postponing",
        2,
        "Sau “How about” dùng V-ing khi đề xuất hành động.",
      ),
      q(
        "After the meeting I’ll ___ with a summary.",
        "follow up",
        "give in",
        "look away",
        0,
        "“Follow up” diễn tả hành động tiếp nối.",
      ),
    ],
  },
  {
    title: "Cities in Motion",
    subject: "Đô thị",
    description: "So sánh các giải pháp giao thông ở thành phố.",
    warmup: "What would make your daily journey easier?",
    words: [
      ["commute", "đi làm hằng ngày", "I commute by train."],
      ["congestion", "tắc nghẽn", "Better buses could reduce congestion."],
      [
        "pedestrian-friendly",
        "thân thiện với người đi bộ",
        "The historic centre is pedestrian-friendly.",
      ],
    ],
    point: "Comparatives with modifiers",
    rule: "Dùng much, far, slightly hoặc a bit trước dạng so sánh hơn để chỉ mức chênh lệch.",
    example: "The tram is slightly cheaper than the bus.",
    questions: [
      q(
        "Cycling is ___ faster in heavy traffic.",
        "many",
        "much",
        "very",
        1,
        "“Much” nhấn mạnh mức độ chênh lệch trước “faster”.",
      ),
      q(
        "Traffic ___ can make a five-minute trip take an hour.",
        "routine",
        "advice",
        "congestion",
        2,
        "“Traffic congestion” là tình trạng ùn tắc giao thông.",
      ),
    ],
  },
  {
    title: "Money Mindfully",
    subject: "Tài chính",
    description: "Trao đổi về chi tiêu và các lựa chọn mua sắm.",
    warmup: "Which everyday expense gives you the most value?",
    words: [
      ["stick to a budget", "tuân thủ ngân sách", "We’re trying to stick to a budget."],
      ["afford", "có khả năng chi trả", "I can’t afford a new laptop yet."],
      ["worthwhile", "đáng công, đáng tiền", "The course was a worthwhile investment."],
    ],
    point: "Second conditional",
    rule: "If + quá khứ đơn, would + động từ nguyên mẫu để nói về giả định ở hiện tại hoặc tương lai.",
    example: "If I had more money, I would travel by train.",
    questions: [
      q(
        "If I ___ more time, I’d compare the prices.",
        "had",
        "will have",
        "have had",
        0,
        "Giả định trái với hiện tại dùng “If I had…”.",
      ),
      q(
        "I can’t ___ to eat out every night.",
        "avoid",
        "afford",
        "spend",
        1,
        "“Can’t afford to” nghĩa là không có khả năng chi trả để làm gì.",
      ),
    ],
  },
  {
    title: "Learning for Life",
    subject: "Giáo dục",
    description: "Nói về trải nghiệm học tập và phát triển kỹ năng.",
    warmup: "What would you like to learn just for fun?",
    words: [
      ["pick up", "tiếp thu", "I picked up a few phrases during the trip."],
      ["lifelong learning", "học tập suốt đời", "The library promotes lifelong learning."],
      ["get the hang of", "bắt đầu quen với", "I’m getting the hang of using the software."],
    ],
    point: "Used to & be used to",
    rule: "Used to + động từ nguyên mẫu nói về thói quen cũ; be used to + danh từ/V-ing nói về sự quen thuộc.",
    example: "I used to study late, but now I’m used to waking up early.",
    questions: [
      q(
        "I’m used to ___ English in short sessions.",
        "study",
        "studied",
        "studying",
        2,
        "“To” trong “be used to” là giới từ, theo sau bằng V-ing.",
      ),
      q(
        "I ___ some Spanish while working in Madrid.",
        "picked up",
        "put off",
        "ran out of",
        0,
        "“Pick up” là học được điều gì đó một cách tự nhiên.",
      ),
    ],
  },
  {
    title: "Stories in the News",
    subject: "Truyền thông",
    description: "Tóm tắt tin tức và đánh giá độ tin cậy của nguồn.",
    warmup: "How do you decide whether a news story is trustworthy?",
    words: [
      ["coverage", "mức độ đưa tin", "The event received local media coverage."],
      ["verify a claim", "xác minh tuyên bố", "Try to verify a claim before sharing it."],
      ["misleading", "gây hiểu lầm", "The headline was misleading."],
    ],
    point: "Reported speech",
    rule: "Trong lời tường thuật, điều chỉnh đại từ và thường lùi thì nếu động từ tường thuật ở quá khứ.",
    example: "“I am worried,” she said. → She said she was worried.",
    questions: [
      q(
        "“I’m busy,” he said. → He said he ___ busy.",
        "were",
        "was",
        "be",
        1,
        "“Am” thường lùi về “was”, đồng thời đổi “I” thành “he”.",
      ),
      q(
        "A headline that gives a false impression is ___.",
        "balanced",
        "reliable",
        "misleading",
        2,
        "“Misleading” nghĩa là khiến người đọc hiểu sai.",
      ),
    ],
  },
  {
    title: "Different Opinions",
    subject: "Xã hội",
    description: "Trình bày góc nhìn và phản biện lịch sự.",
    warmup: "When was the last time someone changed your mind?",
    words: [
      ["take into account", "cân nhắc", "We should take maintenance costs into account."],
      ["drawback", "bất lợi", "One drawback is the extra cost."],
      ["to some extent", "ở mức độ nào đó", "I agree to some extent."],
    ],
    point: "Concession & contrast",
    rule: "Although + mệnh đề; despite + danh từ/V-ing. Dùng để công nhận một ý trước khi nêu ý tương phản.",
    example: "Although the plan is expensive, it could save time in the long run.",
    questions: [
      q(
        "___ its drawbacks, the proposal has received wide support.",
        "Despite",
        "Although",
        "However",
        0,
        "“Its drawbacks” là cụm danh từ, phù hợp sau “despite”.",
      ),
      q(
        "A factor that makes a plan less attractive is a ___.",
        "benefit",
        "drawback",
        "purpose",
        1,
        "“Drawback” là một mặt hạn chế.",
      ),
    ],
  },
  {
    title: "Looking Back",
    subject: "Tổng kết",
    description: "Nhìn lại những gì đã học và chọn mục tiêu tiếp theo.",
    warmup: "Which new expression have you already used in real life?",
    words: [
      ["make progress", "tiến bộ", "Small steps help you make progress."],
      ["reflect on", "suy ngẫm về", "Take a moment to reflect on the lesson."],
      ["set a goal", "đặt mục tiêu", "Set a goal you can reach in a week."],
    ],
    point: "Present perfect vs. past simple",
    rule: "Dùng quá khứ đơn cho thời điểm đã kết thúc; hiện tại hoàn thành cho quá trình có liên hệ với hiện tại.",
    example: "I started last Monday, and I’ve made progress since then.",
    questions: [
      q(
        "I ___ three chapters yesterday.",
        "readed",
        "have read",
        "read",
        2,
        "“Yesterday” là thời gian đã kết thúc, nên dùng quá khứ đơn “read”.",
      ),
      q(
        "You can ___ a goal for the next two weeks.",
        "set",
        "make up",
        "do",
        0,
        "“Set a goal” là cách kết hợp từ để nói đặt mục tiêu.",
      ),
    ],
  },
  {
    title: "A Fairer Commute",
    subject: "Giao thông",
    description: "So sánh lựa chọn đi lại và nêu mặt đánh đổi của một chính sách.",
    warmup: "Which change would make your commute easier: a cheaper fare or a shorter journey?",
    words: [
      ["off-peak", "ngoài giờ cao điểm", "Off-peak travel is usually cheaper."],
      ["trade-off", "sự đánh đổi", "There is a trade-off between cost and convenience."],
      ["take into account", "tính đến", "The plan should take night shifts into account."],
    ],
    point: "Contrast with whereas",
    rule: "Dùng whereas + mệnh đề để đối chiếu hai lựa chọn hoặc hai thực tế song song.",
    example: "Buses are cheaper, whereas trains are usually quicker.",
    questions: [
      q(
        "Day passes are flexible, ___ monthly passes cost less per journey.",
        "in spite",
        "whereas",
        "that",
        1,
        "Whereas nối hai mệnh đề để nêu sự tương phản.",
      ),
      q(
        "A compromise between lower cost and shorter travel time is a ___.",
        "trade-off",
        "departure",
        "detour",
        0,
        "Trade-off chỉ sự đánh đổi giữa hai ưu tiên.",
      ),
    ],
  },
  {
    title: "A Useful Request",
    subject: "Email công sở",
    description: "Chuyển một lời nhờ thân mật sang email trang trọng.",
    warmup: "How would you ask a friend and a manager for the same favour?",
    words: [
      [
        "follow up on",
        "hỏi hoặc xử lý tiếp một việc",
        "I am writing to follow up on my application.",
      ],
      ["at your convenience", "khi thuận tiện", "Please call me at your convenience."],
      ["clarify", "làm rõ", "Could you clarify the deadline?"],
    ],
    point: "Polite requests and indirect questions",
    rule: "Dùng Could you tell me + chủ ngữ + động từ. Với lời nhờ trang trọng, dùng I would appreciate it if…",
    example: "Could you tell me when the meeting starts?",
    questions: [
      q(
        "Could you tell me ___?",
        "when does the event start",
        "when starts the event",
        "when the event starts",
        2,
        "Câu hỏi gián tiếp giữ trật tự chủ ngữ trước động từ.",
      ),
      q(
        "Which request best suits a formal email?",
        "Send it now!",
        "I would appreciate it if you could reply.",
        "Can you ping me?",
        1,
        "I would appreciate it if… là cách nhờ lịch sự và trang trọng.",
      ),
    ],
  },
  {
    title: "Between the Lines",
    subject: "Quan điểm",
    description: "Nhận ra người nói đã đổi ý ở đâu và phần nào họ vẫn giữ nguyên.",
    warmup: "When did you last change your mind about a plan?",
    words: [
      ["on second thought", "suy nghĩ lại thì", "On second thought, let’s take the earlier train."],
      ["reservation", "điều còn băn khoăn", "My only reservation is the cost."],
      ["stand by", "giữ vững quan điểm", "I still stand by my original decision."],
    ],
    point: "Signals of a change of mind",
    rule: "Actually, on second thought và rather có thể báo hiệu điều chỉnh. Đọc hết nhận định để biết người nói đổi toàn bộ hay chỉ một phần.",
    example:
      "I thought Friday would be best. Actually, let’s meet on Thursday, but keep the same venue.",
    questions: [
      q(
        "“Let’s start at nine. Actually, ten works better for me.” Which time does the speaker now prefer?",
        "Nine",
        "Either time",
        "Ten",
        2,
        "Actually báo người nói sửa giờ từ chín thành mười.",
      ),
      q(
        "“I have one reservation about the plan.” What does the speaker have?",
        "A concern",
        "A booking",
        "A new deadline",
        0,
        "Với ‘about the plan’, reservation là điều còn băn khoăn.",
      ),
    ],
  },
  {
    title: "Reading the Evidence",
    subject: "Nghiên cứu",
    description: "Phân biệt bằng chứng, giả thuyết và kết luận quá mạnh.",
    warmup: "What would make you trust a claim made in an online article?",
    words: [
      ["cast doubt on", "đặt nghi vấn về", "The new survey casts doubt on the claim."],
      [
        "representative",
        "có tính đại diện",
        "The participants were not representative of all customers.",
      ],
      ["tentative", "tạm thời, dè dặt", "These conclusions are tentative."],
    ],
    point: "Hedging a conclusion",
    rule: "Dùng may, might hoặc suggest để nêu khả năng khi bằng chứng chưa đủ cho kết luận chắc chắn.",
    example: "The results suggest that the change may help, but they do not prove it.",
    questions: [
      q(
        "Which phrase best fits limited evidence?",
        "The findings prove beyond doubt that…",
        "The findings suggest that…",
        "It is impossible that…",
        1,
        "Suggest cho thấy dấu hiệu chứ không khẳng định chắc chắn.",
      ),
      q(
        "A survey includes only regular visitors. Its sample may not be ___ of all residents.",
        "identical",
        "tentative",
        "representative",
        2,
        "Representative of nghĩa là phản ánh đúng nhóm rộng hơn.",
      ),
    ],
  },
  {
    title: "When Plans Change",
    subject: "Giả định",
    description: "Nói về việc đã bỏ lỡ và hệ quả của một quyết định khác.",
    warmup: "Think of a plan you changed at the last minute. What happened?",
    words: [
      ["put off", "hoãn lại", "We put off the meeting until Friday."],
      ["make arrangements", "thu xếp", "We made arrangements for a different room."],
      ["short notice", "thông báo sát giờ", "Thank you for helping at such short notice."],
    ],
    point: "Third conditional",
    rule: "Dùng If + had + V3, would have + V3 để nói một khả năng trái với điều đã xảy ra trong quá khứ.",
    example: "If we had left earlier, we would have caught the bus.",
    questions: [
      q(
        "If I had received the notice, I ___ the room earlier.",
        "would book",
        "will have booked",
        "would have booked",
        2,
        "Would have + V3 chỉ kết quả giả định trong quá khứ.",
      ),
      q(
        "We decided to ___ the workshop until next week.",
        "put off",
        "pick up",
        "get around",
        0,
        "Put off an event là dời sự kiện sang lúc khác.",
      ),
    ],
  },
  {
    title: "Make It Stand Out",
    subject: "Nhấn mạnh",
    description: "Nhấn vào ý then chốt khi trình bày một nhận định phức tạp.",
    warmup: "What matters most when you choose where to work or study?",
    words: [
      ["decisive factor", "yếu tố quyết định", "Time was the decisive factor."],
      ["overlook", "bỏ sót", "The survey overlooks people who work at night."],
      ["shed light on", "làm sáng tỏ", "The interview shed light on a problem."],
    ],
    point: "Cleft sentences",
    rule: "Dùng It was X that… để nhấn mạnh X; dùng What matters is X để nêu trọng tâm đánh giá.",
    example: "It was the lack of feedback that made the course difficult.",
    questions: [
      q(
        "It was the shorter journey ___ convinced us to move.",
        "what",
        "whose",
        "that",
        2,
        "Câu chẻ It was X that… làm nổi bật lý do.",
      ),
      q(
        "___ matters most is whether new members feel welcome.",
        "What",
        "It",
        "That",
        0,
        "What matters most là mệnh đề đóng vai trò chủ ngữ.",
      ),
    ],
  },
  {
    title: "Build an Argument",
    subject: "Luyện tổng hợp",
    description: "Nêu ý kiến có lý do, công nhận phản biện và đưa kết luận có điều kiện.",
    warmup: "Should public study spaces stay open later? Think of one reason on each side.",
    words: [
      ["give due weight to", "cân nhắc đúng mức", "We should give due weight to local concerns."],
      ["provided that", "với điều kiện là", "The plan could work provided that funding is stable."],
      ["on balance", "xét tổng thể", "On balance, the benefits outweigh the costs."],
    ],
    point: "Concession and a qualified conclusion",
    rule: "Thừa nhận ý đối lập với although hoặc admittedly, rồi đặt điều kiện rõ ràng cho kết luận với provided that.",
    example:
      "Although longer hours would cost more, the plan could work provided that extra staff are available.",
    questions: [
      q(
        "The trial should continue ___ its costs can be covered.",
        "no matter",
        "provided that",
        "although of",
        1,
        "Provided that đặt điều kiện để tiếp tục thử nghiệm.",
      ),
      q(
        "Which phrase signals an overall judgement after weighing both sides?",
        "For instance",
        "At first",
        "On balance",
        2,
        "On balance báo kết luận sau khi cân nhắc hai phía.",
      ),
    ],
  },
];

export const grammar: Record<Level, Question[]> = {
  B1: [
    q(
      "I ___ for this company since 2021.",
      "work",
      "have worked",
      "worked",
      1,
      "“Since 2021” chỉ mốc bắt đầu của việc còn tiếp tục: dùng hiện tại hoàn thành.",
    ),
    q(
      "If it rains tomorrow, we ___ at home.",
      "will stay",
      "would stay",
      "stayed",
      0,
      "Đây là khả năng có thật trong tương lai: If + hiện tại đơn, will + động từ.",
    ),
    q(
      "Which word is closest to “assist”?",
      "avoid",
      "wait",
      "help",
      2,
      "“Assist” là cách nói trang trọng hơn của “help”.",
      undefined,
      "Từ đồng nghĩa",
    ),
    q(
      "Can you ___ me a favour?",
      "do",
      "make",
      "take",
      0,
      "Cụm tự nhiên là “do someone a favour”.",
      undefined,
      "Collocation",
    ),
  ],
  B2: [
    q(
      "If I had seen your email earlier, I ___ straight away.",
      "would reply",
      "would have replied",
      "will have replied",
      1,
      "Câu điều kiện loại 3: If + past perfect, would have + past participle.",
    ),
    q(
      "Her umbrella is still here. She ___ forgotten it.",
      "must have",
      "should",
      "can’t have",
      0,
      "“Must have + past participle” suy đoán khá chắc chắn về quá khứ.",
    ),
    q(
      "The report ___ last week is already out of date.",
      "publishing",
      "which publishes",
      "published",
      2,
      "“Published last week” là dạng rút gọn bị động của “which was published last week”.",
    ),
    q(
      "The study aims to ___ light on how people learn.",
      "cast",
      "put",
      "make",
      0,
      "“Cast light on” nghĩa là làm sáng tỏ; cũng có thể dùng “shed light on”.",
      undefined,
      "Collocation",
    ),
  ],
  C1: [
    q(
      "Not until the results were published ___ the full extent of the problem.",
      "we understood",
      "did we understand",
      "had we understand",
      1,
      "Cụm phủ định đầu câu dẫn đến đảo trợ động từ: “did we understand”.",
    ),
    q(
      "___ I find most persuasive is the long-term evidence.",
      "It",
      "That",
      "What",
      2,
      "Câu chẻ với “What” làm nổi bật điều người nói thấy thuyết phục nhất.",
    ),
    q(
      "By charging the same fee regardless of income, the policy could inadvertently ___ the very inequality it seeks to address.",
      "exacerbate",
      "alleviate",
      "disperse",
      0,
      "“Exacerbate” là làm trầm trọng thêm; “alleviate” là giảm nhẹ.",
      undefined,
      "Sắc thái từ vựng",
    ),
    q(
      "The results should be interpreted ___ the preliminary nature of the study.",
      "at the expense of",
      "in light of",
      "on behalf of",
      1,
      "“In light of” nghĩa là cân nhắc đến một thông tin liên quan.",
      undefined,
      "Collocation",
    ),
  ],
};

const b1Reading =
  "On Saturdays, a small repair café opens in the town library. People bring broken lamps, toys and clothes. Volunteers help repair the items and show their owners how to use simple tools. There is no charge, but visitors can leave a donation for supplies. The café was started to reduce waste, and it has also become a popular place to meet neighbours.";
const b2Reading =
  "A company recently offered employees the option of working a four-day week without cutting pay. To make this possible, teams reduced the number of meetings and set clearer priorities. After six months, most employees reported feeling less stressed, and overall productivity remained stable. However, staff in customer-facing roles found it difficult to keep up at busy times. The company is therefore testing staggered days off rather than making the same schedule mandatory for everyone.";
const c1Reading =
  "Urban tree-planting schemes are often presented as an unqualified environmental good. Yet their benefits depend less on the total number of saplings planted than on where, how and by whom they are maintained. In neighbourhoods where residents face housing insecurity, increases in property values can displace the very communities targeted by a greening initiative. Nor does an impressive planting target necessarily translate into cooler streets if trees cannot survive their first summers. These shortcomings do not invalidate urban greening, but they suggest that planting metrics are a poor substitute for long-term ecological and social outcomes.";

export const reading: Record<Level, Question[]> = {
  B1: [
    q(
      "“The bus leaves at ten past nine.” When should you be at the stop?",
      "By 9:10",
      "After 9:30",
      "At 10:09",
      0,
      "“Ten past nine” là 9 giờ 10.",
      undefined,
      "Sentence comprehension",
    ),
    q(
      "Put the actions in order: A. She paid for the book. B. She left the shop. C. She chose a book.",
      "A → B → C",
      "C → A → B",
      "B → C → A",
      1,
      "Trình tự hợp lý là chọn sách, thanh toán rồi rời cửa hàng.",
      undefined,
      "Text cohesion",
    ),
    q(
      "Who enjoys learning from others?",
      "Nora",
      "Minh",
      "Leo",
      1,
      "Minh nói rằng mình thích khi mọi người dạy nhau.",
      "Nora: I prefer a quiet place to read.\nMinh: I enjoy it when people teach each other.\nLeo: I want to finish as quickly as possible.",
      "Opinion matching",
    ),
    q(
      "Why was the café originally started?",
      "To raise money for the library",
      "To sell toys and lamps",
      "To stop people throwing things away",
      2,
      "Đoạn văn nói quán được mở để “reduce waste”.",
      b1Reading,
      "Long text comprehension",
    ),
  ],
  B2: [
    q(
      "“The workshop is fully booked, but you can register your interest.” What can you do?",
      "Attend without registering",
      "Join a list for possible future places",
      "Book a guaranteed place",
      1,
      "“Register your interest” không đảm bảo có chỗ.",
      undefined,
      "Sentence comprehension",
    ),
    q(
      "Put the sentences in order: A. This change saved several hours a week. B. Initially, the team met every morning. C. They later switched to a weekly update.",
      "C → B → A",
      "A → C → B",
      "B → C → A",
      2,
      "“Initially” mở đầu, “later” tiếp nối và “this change” nói về việc chuyển sang cập nhật hằng tuần.",
      undefined,
      "Text cohesion",
    ),
    q(
      "Who supports flexible work but is concerned about teamwork?",
      "Amira",
      "Sam",
      "Jules",
      0,
      "Amira ủng hộ tính linh hoạt nhưng lo ít dịp trao đổi trực tiếp.",
      "Amira: I value flexibility, though we may lose spontaneous conversations.\nSam: My team collaborates better online than in person.\nJules: Everyone should work the same hours.",
      "Opinion matching",
    ),
    q(
      "Why is the company testing staggered days off?",
      "Because pay was reduced",
      "Because some teams struggled during busy periods",
      "Because productivity declined across all teams",
      1,
      "Các vị trí phục vụ khách hàng gặp khó vào giờ cao điểm, nên công ty thử xếp ngày nghỉ lệch nhau.",
      b2Reading,
      "Long text comprehension",
    ),
  ],
  C1: [
    q(
      "“The decision was motivated less by cost than by public opposition.” What was the main driver?",
      "Public opposition",
      "Financial savings",
      "Technical constraints",
      0,
      "Cấu trúc “less by X than by Y” cho thấy Y quan trọng hơn X.",
      undefined,
      "Sentence comprehension",
    ),
    q(
      "Put the sentences in order: A. Nevertheless, these gains may be short-lived. B. Consequently, long-term monitoring is needed. C. The initial data suggest an improvement.",
      "A → C → B",
      "C → A → B",
      "B → C → A",
      1,
      "Dữ liệu dẫn đến nhận xét về lợi ích; “nevertheless” và “consequently” kết nối tương phản rồi hệ quả.",
      undefined,
      "Text cohesion",
    ),
    q(
      "Who stresses that the benefits may be distributed unevenly?",
      "Dina",
      "Hugo",
      "Ren",
      2,
      "Ren nêu rõ lợi ích có thể rơi vào tay chủ nhà thay vì người thuê.",
      "Dina: The gains depend on rigorous measurement.\nHugo: We should prioritise implementation over debate.\nRen: Higher values may reward owners while tenants face rising rents.",
      "Opinion matching",
    ),
    q(
      "Which claim best summarises the author’s argument?",
      "Greening projects should be abandoned.",
      "The number of trees planted reliably predicts social benefits.",
      "Greening should be judged by long-term effects rather than planting totals.",
      2,
      "Tác giả không bác bỏ việc trồng cây; lập luận là số cây không phản ánh đầy đủ tác động dài hạn.",
      c1Reading,
      "Long text comprehension",
    ),
  ],
};

export const listening: Record<
  Level,
  { transcript: string; keywords: string[]; questions: Question[] }
> = {
  B1: {
    transcript:
      "Hello, this is a message for everyone joining the photography walk on Saturday. We will meet at half past nine outside the main entrance to the park. Please bring a bottle of water and a light jacket. You do not need a special camera; a phone is fine. If it rains heavily, we will meet at the library instead. Check your email on Saturday morning for a final update.",
    keywords: ["half past nine", "main entrance", "library"],
    questions: [
      q(
        "What time does the group meet?",
        "8:30",
        "9:30",
        "10:30",
        1,
        "“Half past nine” nghĩa là 9:30.",
      ),
      q(
        "What should visitors bring?",
        "A special camera",
        "An umbrella and lunch",
        "Water and a light jacket",
        2,
        "Người nói yêu cầu mang một chai nước và áo khoác nhẹ.",
      ),
      q(
        "Where will they meet if it rains heavily?",
        "At the library",
        "At the train station",
        "At the café",
        0,
        "“Instead” đánh dấu địa điểm thay thế: thư viện.",
      ),
    ],
  },
  B2: {
    transcript:
      "When we introduced flexible hours, we assumed most employees would start later. In fact, many began earlier so they could collect their children or avoid the evening rush. The greatest challenge was not productivity but communication: people sometimes had to wait until the next day for a reply. We now ask teams to agree on a two-hour window when everyone is available. It took a few weeks to settle in, but the arrangement has worked well so far.",
    keywords: ["began earlier", "communication", "two-hour window"],
    questions: [
      q(
        "What surprised the speaker about flexible hours?",
        "Many staff began earlier.",
        "Most staff worked longer hours.",
        "Nobody changed their schedule.",
        0,
        "Người nói dự kiến nhân viên bắt đầu muộn, nhưng nhiều người lại bắt đầu sớm.",
      ),
      q(
        "What caused the biggest challenge?",
        "Productivity",
        "Childcare",
        "Communication",
        2,
        "Đoạn “not productivity but communication” xác định vấn đề chính.",
      ),
      q(
        "What change helped teams coordinate?",
        "A shared two-hour period",
        "A new office location",
        "A shorter working week",
        0,
        "Nhóm thống nhất một khoảng hai giờ mà tất cả đều có mặt.",
      ),
    ],
  },
  C1: {
    transcript:
      "It is tempting to judge public libraries by the number of books borrowed, especially when budgets come under pressure. Yet borrowing figures overlook people who use the library to apply for jobs, find a quiet place to study, or simply connect with others. This does not mean figures are irrelevant. Rather, local authorities need to combine them with qualitative evidence before deciding which branches to fund. Otherwise, they risk closing the libraries whose contribution is hardest to quantify.",
    keywords: ["overlook", "qualitative evidence", "hardest to quantify"],
    questions: [
      q(
        "What criticism does the speaker make of borrowing figures?",
        "They are too costly to collect.",
        "They miss important uses of libraries.",
        "They favour small branches.",
        1,
        "Lượt mượn không phản ánh các hoạt động như tìm việc, học tập hoặc kết nối.",
      ),
      q(
        "What does the speaker recommend?",
        "Ignoring numerical data altogether",
        "Keeping every branch open",
        "Combining figures with qualitative evidence",
        2,
        "“Rather” dẫn vào phương án kết hợp số liệu và bằng chứng định tính.",
      ),
      q(
        "What might happen if authorities rely on numbers alone?",
        "They may close useful branches whose value is hard to measure.",
        "They may lend books for longer.",
        "They may spend more on computers.",
        0,
        "Câu cuối nêu nguy cơ đóng nhầm thư viện có đóng góp khó định lượng.",
      ),
    ],
  },
};

export interface OpenTask {
  title: string;
  prompt: string;
  limit: string;
  guide: string;
  phrases: string[];
  sample: string;
  fields?: { prompt: string; min: number; max: number }[];
  images?: { path: string; alt: string }[];
  meta?: ItemMeta;
}

export const writing: Record<Level, OpenTask[]> = {
  B1: [
    {
      title: "A message to a friend",
      prompt:
        "Your friend wants to join your English club. Write a message telling them when the club meets, what people do, and why you like it.",
      limit: "30–50 từ",
      guide: "Chào hỏi → thời gian → hoạt động → lý do cá nhân.",
      phrases: ["We usually meet on…", "My favourite part is…"],
      sample:
        "Hi Mia! We meet at six every Thursday at the library. We usually play word games and chat in pairs. I like it because nobody minds if I make a mistake. Would you like to come with me next week?",
    },
    {
      title: "An email to the organiser",
      prompt:
        "You cannot attend a club meeting. Write to the organiser, explain why, and ask about the next meeting.",
      limit: "50–80 từ",
      guide: "Mục đích → lý do → câu hỏi → lời kết.",
      phrases: ["I’m writing to let you know…", "Could you tell me…?"],
      sample:
        "Dear Alex, I’m writing to let you know that I can’t attend the meeting on Friday because I have an appointment. I’m sorry to miss the discussion. Could you tell me when the next meeting will take place and whether I need to bring anything? Thank you for your help. Best wishes, Sam",
    },
  ],
  B2: [
    {
      title: "An email about a change",
      prompt:
        "Your language club will move its weekly meeting online. Write an email to the organiser explaining your concerns and suggesting a practical compromise.",
      limit: "100–130 từ",
      guide: "Nêu bối cảnh → công nhận lợi ích → nêu vấn đề → đề xuất và kết thư.",
      phrases: [
        "While I appreciate…",
        "One practical alternative would be…",
        "I’d be happy to discuss…",
      ],
      sample:
        "Dear Ms Lee,\nI understand that the club plans to move its weekly meetings online. While I appreciate that this will make attendance easier for some members, I am concerned that beginners may find it harder to take part in discussions on screen.\nOne practical alternative would be to alternate between online and face-to-face meetings. This would preserve the flexibility of remote sessions while allowing members to get to know one another in person. We could review attendance after a month to see whether the arrangement works.\nThank you for considering this suggestion. I’d be happy to discuss it at our next meeting.\nBest wishes,\nSam",
    },
    {
      title: "A balanced argument",
      prompt:
        "Should companies give all staff the option to work four days a week? Present benefits and drawbacks, then give your opinion.",
      limit: "100–150 từ",
      guide: "Mở bài → lợi ích → hạn chế → kết luận có điều kiện.",
      phrases: ["A significant benefit is…", "On the other hand…", "Provided that…"],
      sample:
        "A four-day week could benefit both employees and employers. Staff may have more time to rest or care for relatives, and fewer meetings could encourage teams to use their working hours more efficiently. On the other hand, customer-facing teams may find it difficult to maintain the same level of service. The pressure to complete the same amount of work in less time might also increase stress for some employees. In my view, companies should offer a shorter week where it is practical, provided that they test the arrangement and consult employees before making it permanent.",
    },
  ],
  C1: [
    {
      title: "A reasoned recommendation",
      prompt:
        "Your city wants to evaluate libraries solely by the number of books borrowed. Write a recommendation explaining why this measure is incomplete and proposing alternatives.",
      limit: "140–190 từ",
      guide:
        "Xác định vấn đề → thừa nhận giá trị của số liệu → đối chiếu tác động khó đo → đề xuất tiêu chí.",
      phrases: [
        "Although this metric captures…",
        "A more nuanced approach would…",
        "To safeguard equitable access…",
      ],
      sample:
        "Borrowing figures provide a useful snapshot of how widely library collections are used. However, relying on them alone would obscure several services that are especially valuable to residents with few alternatives. People may use a library to apply for jobs, access the internet or work in a quiet environment without borrowing a single book. This does not make circulation figures irrelevant, but it does limit the inferences that can reasonably be drawn from them.\nA more nuanced approach would combine usage statistics with surveys and interviews. Visitor counts, demand for study spaces and participation in community programmes could complement existing data. Surveys should be offered in several formats to avoid excluding residents who are less comfortable online. Finally, any proposed closure should be assessed in light of the distance and cost of reaching the next branch. Taken together, these measures would make funding decisions both more transparent and more equitable.",
    },
  ],
};

export const speaking: Record<Level, OpenTask[]> = {
  B1: [
    {
      title: "Talk about yourself",
      prompt:
        "What do you like to do after work or school? Where do you usually do it, and why do you enjoy it?",
      limit: "30–45 giây",
      guide: "Trả lời trực tiếp → ví dụ → lý do.",
      phrases: ["I usually…", "It helps me…"],
      sample:
        "After work I usually go for a short walk. There’s a park near my flat, so I go there most evenings. It helps me relax, and I sometimes meet a friend on the way.",
    },
    {
      title: "Describe the picture",
      prompt:
        "Describe the desk and the scene outside the window. What atmosphere does the picture create?",
      limit: "45 giây",
      guide: "Ý chung → vị trí các vật → cảm nhận.",
      phrases: ["In the foreground…", "It looks as if…"],
      sample:
        "In the foreground there is an open book on a wooden desk. A green cup is next to it. Through the window I can see hills and sunlight. The room looks quiet and warm, like a good place to read.",
    },
  ],
  B2: [
    {
      title: "Compare two ways of learning",
      prompt:
        "Compare studying alone at home with joining a class. Which would you choose for a new skill, and why?",
      limit: "60 giây",
      guide: "Điểm chung → khác biệt → lựa chọn cá nhân có ví dụ.",
      phrases: ["Whereas…", "The main trade-off is…", "In my experience…"],
      sample:
        "Both approaches can work well, but they offer different kinds of support. Studying at home gives you more flexibility, whereas a class gives you a chance to ask questions and learn from mistakes with other people. I’d choose a class to learn a new language because it would encourage me to speak regularly. For a skill such as photo editing, however, I might prefer working alone at my own pace.",
    },
    {
      title: "Give your opinion",
      prompt:
        "Some people think all office employees should be allowed to work remotely. To what extent do you agree?",
      limit: "60–90 giây",
      guide: "Quan điểm → lợi ích → ngoại lệ → kết luận.",
      phrases: ["On balance…", "That said…", "It depends partly on…"],
      sample:
        "On balance, I support remote work when the role allows it. People can save commuting time, and some find it easier to focus at home. That said, it depends partly on how the team communicates. A new employee may learn faster if they can spend time with colleagues in person. I’d offer a flexible mix rather than impose the same rule on everyone.",
    },
  ],
  C1: [
    {
      title: "Discuss a complex issue",
      prompt:
        "Urban greening can improve quality of life but may also contribute to rising rents. How should city leaders reconcile these outcomes?",
      limit: "90–120 giây",
      guide: "Định vị xung đột → nhìn từ nhiều phía → giải pháp có điều kiện → tổng hợp.",
      phrases: [
        "A distinction needs to be drawn between…",
        "One unintended consequence is…",
        "Rather than treating these goals as incompatible…",
      ],
      sample:
        "A distinction needs to be drawn between improving a place and improving life for the people who already live there. More trees can make summer streets cooler, but one unintended consequence is that rising rents may push some residents out. Rather than treating these goals as incompatible, councils could involve tenants early and pair investment with affordable housing measures. They could also monitor who actually benefits over time. Success should mean that the neighbourhood is healthier and that its existing residents can still afford to enjoy it.",
    },
  ],
};

export const wordPairs = [
  ["meet a deadline", "hoàn thành đúng hạn"],
  ["cut down on", "cắt giảm"],
  ["wind down", "thả lỏng"],
  ["take initiative", "chủ động"],
  ["take into account", "cân nhắc"],
  ["set a goal", "đặt mục tiêu"],
];

export const puzzles = [
  {
    answer: ["Small steps", "help you", "make progress", "every day."],
    hint: "Những bước nhỏ giúp bạn tiến bộ mỗi ngày.",
  },
  {
    answer: ["We can", "meet the deadline", "if we", "work together."],
    hint: "Chúng ta có thể hoàn thành đúng hạn nếu làm việc cùng nhau.",
  },
  {
    answer: ["I usually", "read a book", "to wind down", "before bed."],
    hint: "Tôi thường đọc sách để thư giãn trước khi đi ngủ.",
  },
];
