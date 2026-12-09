type Stage<Item> = { name: string; items: readonly Item[] };
type Pair = readonly [english: string, vietnamese: string];
type Sentence = { hint: string; pieces: string[] };
export type RelaxChoice = { prompt: string; options: string[]; explanation: string };

export const gardenStages: Stage<Pair>[] = [
  {
    name: "Thói quen mỗi ngày",
    items: [
      ["wind down", "thả lỏng sau một ngày"],
      ["set a goal", "đặt mục tiêu"],
      ["get some rest", "nghỉ ngơi một chút"],
      ["stick to a routine", "duy trì nếp sinh hoạt"],
    ],
  },
  {
    name: "Một ngày làm việc",
    items: [
      ["meet a deadline", "hoàn thành đúng hạn"],
      ["take initiative", "chủ động"],
      ["take into account", "cân nhắc"],
      ["hand in a report", "nộp báo cáo"],
    ],
  },
  {
    name: "Góc học tập",
    items: [
      ["take notes", "ghi chép"],
      ["look up a word", "tra nghĩa một từ"],
      ["go over an answer", "xem lại câu trả lời"],
      ["catch up on lessons", "học bù các bài đã lỡ"],
    ],
  },
  {
    name: "Đi xa một chút",
    items: [
      ["book in advance", "đặt trước"],
      ["get around", "đi lại trong khu vực"],
      ["check in", "làm thủ tục nhận phòng"],
      ["miss a connection", "lỡ chuyến nối tiếp"],
    ],
  },
  {
    name: "Gặp gỡ bạn bè",
    items: [
      ["make plans", "lên kế hoạch"],
      ["keep in touch", "giữ liên lạc"],
      ["drop by", "ghé qua một lát"],
      ["turn down an invitation", "từ chối lời mời"],
    ],
  },
  {
    name: "Sống xanh",
    items: [
      ["cut down on", "cắt giảm"],
      ["sort waste", "phân loại rác"],
      ["save energy", "tiết kiệm năng lượng"],
      ["refill a bottle", "châm đầy chai để dùng lại"],
    ],
  },
];

const sentence = (hint: string, pieces: string): Sentence => ({ hint, pieces: pieces.split("|") });

export const puzzleStages: Stage<Sentence>[] = [
  {
    name: "Nhịp học chậm",
    items: [
      sentence(
        "Những bước nhỏ giúp bạn tiến bộ mỗi ngày.",
        "Small steps|help you|make progress|every day.",
      ),
      sentence(
        "Tôi thường đọc sách để thư giãn trước khi ngủ.",
        "I usually|read a book|to wind down|before bed.",
      ),
      sentence("Nếu mệt, hãy thử nghỉ một lát.", "If you|feel tired,|try taking|a short break."),
      sentence(
        "Tôi thích học ở nơi có ánh sáng tự nhiên.",
        "I prefer|to study|somewhere with|natural light.",
      ),
    ],
  },
  {
    name: "Cùng làm việc",
    items: [
      sentence(
        "Chúng ta có thể kịp hạn nếu làm việc cùng nhau.",
        "We can|meet the deadline|if we|work together.",
      ),
      sentence(
        "Bạn có thể kiểm tra tệp trước khi gửi không?",
        "Could you|check the file|before you|send it?",
      ),
      sentence(
        "Cuộc họp bị hoãn vì phòng đã có người đặt.",
        "The meeting|was postponed|because the room|had already been booked.",
      ),
      sentence(
        "Cho tôi biết nếu bạn cần thêm thông tin.",
        "Let me|know if|you need|any more information.",
      ),
    ],
  },
  {
    name: "Chuyến đi cuối tuần",
    items: [
      sentence(
        "Chúng tôi sẽ bắt tàu sớm để tránh đông người.",
        "We will|take an early train|to avoid|the crowds.",
      ),
      sentence(
        "Tôi muốn biết xe buýt cuối cùng rời đi lúc nào.",
        "I would|like to know|when the last bus|leaves.",
      ),
      sentence(
        "Nếu biết tuyến đường, chúng tôi đã đi bộ.",
        "If we had|known the route,|we would|have walked.",
      ),
      sentence(
        "Khách sạn gần ga hơn chúng tôi nghĩ.",
        "The hotel|was closer to|the station|than we expected.",
      ),
    ],
  },
  {
    name: "Nhắn tin với bạn",
    items: [
      sentence(
        "Bạn có muốn đi uống cà phê sau giờ làm không?",
        "Would you|like to get coffee|with me|after work?",
      ),
      sentence("Tôi có thể ghé qua trên đường về nhà.", "I can|drop by|on my way|home."),
      sentence(
        "Đã lâu rồi kể từ lần cuối chúng ta nói chuyện.",
        "It has been|a long time|since we|last talked.",
      ),
      sentence("Tôi sẽ nhắn bạn ngay khi đến nơi.", "I will|text you|as soon as|I arrive."),
    ],
  },
  {
    name: "Bảo vệ môi trường",
    items: [
      sentence(
        "Chúng ta nên mang theo cốc để giảm rác.",
        "We should|bring our own cups|in order to|reduce waste.",
      ),
      sentence(
        "Tái sử dụng đồ đạc thường rẻ hơn mua mới.",
        "Reusing things|is often|cheaper than|buying new ones.",
      ),
      sentence(
        "Hội đồng thành phố dự định trồng thêm cây.",
        "The city council|is planning|to plant|more trees.",
      ),
      sentence(
        "Dù trời mưa, mọi người vẫn đến dọn công viên.",
        "Although it|was raining,|people still came|to clean the park.",
      ),
    ],
  },
  {
    name: "Nối ý cho rõ",
    items: [
      sentence(
        "Nhìn chung, lợi ích lớn hơn bất lợi.",
        "On the whole,|the benefits|outweigh|the drawbacks.",
      ),
      sentence(
        "Điều quan trọng nhất là mọi người có cơ hội tham gia.",
        "What matters|most is that|everyone has|a chance to join in.",
      ),
      sentence(
        "Kế hoạch khả thi miễn là chúng ta có đủ tình nguyện viên.",
        "The plan|is feasible|as long as|we have enough volunteers.",
      ),
      sentence(
        "Cửa hàng vừa giảm chi phí vừa cải thiện dịch vụ.",
        "The shop|reduced its costs|while also|improving its service.",
      ),
    ],
  },
];

const choice = (prompt: string, explanation: string, ...options: string[]): RelaxChoice => ({
  prompt,
  explanation,
  options,
});

export const phraseStages: Stage<RelaxChoice>[] = [
  {
    name: "Khởi động",
    items: [
      choice(
        "She decided to ___ a short break.",
        "Take a break là nghỉ giải lao.",
        "take",
        "make",
        "give",
      ),
      choice(
        "We need to ___ the most of our time.",
        "Make the most of là tận dụng tối đa.",
        "make",
        "take",
        "get",
      ),
      choice(
        "I like to ___ down with a book in the evening.",
        "Wind down là thư giãn dần trước khi nghỉ.",
        "wind",
        "bring",
        "put",
      ),
      choice(
        "Could you ___ an eye on my bag?",
        "Keep an eye on là trông coi, để mắt đến.",
        "keep",
        "do",
        "make",
      ),
    ],
  },
  {
    name: "Trong công việc",
    items: [
      choice(
        "The team managed to ___ the deadline.",
        "Meet a deadline là hoàn thành trong thời hạn.",
        "meet",
        "reach to",
        "do",
      ),
      choice(
        "Please ___ me know if anything changes.",
        "Let me know là hãy báo cho tôi biết.",
        "let",
        "allow",
        "leave",
      ),
      choice(
        "We should ___ responsibility for the mistake.",
        "Take responsibility for là chịu trách nhiệm về.",
        "take",
        "put",
        "get",
      ),
      choice(
        "The new approach should ___ a difference.",
        "Make a difference là tạo ra thay đổi có ý nghĩa.",
        "make",
        "get",
        "bring",
      ),
    ],
  },
  {
    name: "Đi lại và sắp xếp",
    items: [
      choice(
        "Our flight was ___ off because of the storm.",
        "Call off là hủy một việc đã định.",
        "called",
        "made",
        "turned",
      ),
      choice(
        "We ___ out of time before the museum closed.",
        "Run out of time là hết thời gian.",
        "ran",
        "came",
        "set",
      ),
      choice(
        "What time do we ___ out of the hotel?",
        "Check out of a hotel là làm thủ tục trả phòng.",
        "check",
        "look",
        "take",
      ),
      choice(
        "Let's ___ up a meeting for next Friday.",
        "Set up a meeting là sắp xếp một cuộc họp.",
        "set",
        "make",
        "get",
      ),
    ],
  },
  {
    name: "Nối cụm tự nhiên",
    items: [
      choice(
        "We ought to ___ the cost into account.",
        "Take something into account là cân nhắc yếu tố đó.",
        "take",
        "make",
        "keep",
      ),
      choice(
        "Several residents ___ concerns about the noise at the meeting yesterday.",
        "Raise concerns là nêu mối lo ngại.",
        "raised",
        "lifted",
        "grew",
      ),
      choice(
        "The course was more demanding than I had expected, but I soon ___ used to it.",
        "Get used to là dần làm quen với điều gì.",
        "got",
        "made",
        "took",
      ),
      choice(
        "___ spite of the delay, everyone arrived before noon.",
        "In spite of đi với danh từ hoặc cụm danh từ.",
        "In",
        "At",
        "On",
      ),
    ],
  },
];

export const dialogueStages: Stage<RelaxChoice>[] = [
  {
    name: "Quán cà phê",
    items: [
      choice(
        "Barista: Would you like your coffee for here or to go?",
        "To go nghĩa là mang đi.",
        "To go, please.",
        "Yes, I am.",
        "No, it won't.",
      ),
      choice(
        "Barista: I'm afraid we've run out of oat milk.",
        "Chọn phương án thay thế bằng cách hỏi lịch sự.",
        "Could I have it with soy milk instead?",
        "I think the bill is wrong.",
        "It took twenty minutes.",
      ),
      choice(
        "Friend: Shall we split the bill?",
        "Split the bill nghĩa là chia tiền.",
        "Sure, let's pay half each.",
        "No, I haven't seen her.",
        "It's on the menu.",
      ),
      choice(
        "Server: Is everything all right with your order?",
        "Nêu rõ yêu cầu khi món được mang nhầm.",
        "I ordered tea, but I think this is coffee.",
        "We should leave earlier tomorrow.",
        "The last bus is at six.",
      ),
    ],
  },
  {
    name: "Hỏi đường",
    items: [
      choice(
        "Traveller: Excuse me, which platform does the train leave from?",
        "From platform four trả lời trực tiếp câu hỏi về sân ga.",
        "From platform four.",
        "It takes an hour to get there.",
        "About two kilos.",
      ),
      choice(
        "Traveller: Is the library within walking distance?",
        "A short walk cho biết có thể đi bộ tới nơi.",
        "Yes, it's a ten-minute walk.",
        "It closes at six.",
        "I'm returning this book.",
      ),
      choice(
        "Driver: I'm sorry, this bus doesn't go to the museum.",
        "Hỏi chuyến xe thay thế để tới đích.",
        "Which bus should I take, then?",
        "Would you like a receipt?",
        "I saw it yesterday.",
      ),
      choice(
        "Receptionist: Your room isn't ready yet.",
        "Hỏi có thể gửi hành lý trong lúc chờ không.",
        "Could I leave my bags here in the meantime?",
        "I don't take milk in my coffee.",
        "The lift stops on every floor.",
      ),
    ],
  },
  {
    name: "Giao tiếp nơi làm việc",
    items: [
      choice(
        "Colleague: Could you send me the latest version of the report?",
        "Xác nhận thời điểm bạn có thể gửi tệp.",
        "Of course. I'll send it this afternoon.",
        "Yes, I saw it last year.",
        "No, I'm not reporting an accident.",
      ),
      choice(
        "Manager: Could we move our meeting to Thursday?",
        "Xác nhận lịch mới một cách rõ ràng.",
        "Thursday works. Is ten o'clock still okay?",
        "We finished the budget last week.",
        "The document is two pages long.",
      ),
      choice(
        "Colleague: I'm not sure I follow your last point.",
        "Đề nghị giải thích lại khi người nghe chưa hiểu.",
        "Let me put it another way.",
        "My train was delayed.",
        "Thank you for printing it.",
      ),
      choice(
        "Client: Can you get this done by tomorrow?",
        "Nêu rõ điều kiện và thời hạn bạn có thể cam kết.",
        "I can send a draft tomorrow and the final version on Friday.",
        "It is tomorrow already in some places.",
        "Yesterday was fairly busy.",
      ),
    ],
  },
  {
    name: "Trao đổi ý kiến",
    items: [
      choice(
        "Friend: I think everyone should work from home every day.",
        "Công nhận một phần trước khi nêu điểm khác biệt.",
        "I see your point, though some jobs need face-to-face contact.",
        "Yes, I have worked here since April.",
        "My home is near a bus stop.",
      ),
      choice(
        "Speaker: Could you give me an example of what you mean?",
        "Đưa ví dụ cụ thể sẽ trả lời đúng yêu cầu.",
        "For instance, a shared calendar could prevent double bookings.",
        "I wouldn't mind closing the window.",
        "It was exactly ten o'clock.",
      ),
      choice(
        "Colleague: I'm worried we won't get many volunteers.",
        "Đề xuất giải pháp trực tiếp cho nỗi lo thiếu người.",
        "We could offer shorter shifts to make it easier to help.",
        "We went there last spring.",
        "The room has four windows.",
      ),
      choice(
        "Friend: Why do you think the event went well?",
        "Nêu lý do rõ ràng bằng because.",
        "Because the organisers gave everyone a clear role.",
        "I don't know what time it will start.",
        "Yes, it was at the community hall.",
      ),
    ],
  },
];
