import { type Level, type Question } from "./content";
import { tagQuestion } from "./knowledge-data";

type ReadingItem = [
  type: "chi tiết" | "ý chính" | "suy luận" | "quan điểm" | "liên kết",
  prompt: string,
  answer: string,
  distractor1: string,
  distractor2: string,
  explanation: string,
];
type Passage = { id: string; topic: string; text: string; items: ReadingItem[] };

const passages: Record<Level, Passage[]> = {
  B1: [
    {
      id: "bike-loan",
      topic: "Mượn xe đạp",
      text: "The Lakeside Guesthouse lends bicycles free of charge. Ask at reception the evening before you want to ride because there are only four bikes. Helmets and locks are included. Bikes must be back by six in the evening, but you can keep one overnight if you ask the manager when you book.",
      items: [
        [
          "chi tiết",
          "When should guests normally reserve a bike?",
          "The evening before they need it.",
          "Just before six on the day of the ride.",
          "After returning from the ride.",
          "Ask ... the evening before you want to ride nêu thời điểm đăng ký.",
        ],
        [
          "chi tiết",
          "What comes with every bike?",
          "A helmet and a lock.",
          "A map and a bottle of water.",
          "An overnight permit and a light.",
          "Đoạn văn cho biết mũ và khóa đã bao gồm.",
        ],
        [
          "suy luận",
          "What should a guest do if they need the bike early the next morning as well?",
          "Ask the manager when reserving it.",
          "Leave the bike outside after six.",
          "Pay to reserve a fifth bike.",
          "Muốn giữ qua đêm thì hỏi quản lý lúc đặt xe.",
        ],
      ],
    },
    {
      id: "art-room",
      topic: "Lớp vẽ cuối tuần",
      text: "Our Saturday drawing group welcomes beginners. This month we are working in the upstairs meeting room because the studio windows are being replaced. Bring a pencil and some paper. If you have never drawn before, come ten minutes early and Jo will show you how to start. Painting materials are not needed for these sessions.",
      items: [
        [
          "ý chính",
          "What is the main purpose of the notice?",
          "To tell people how to join the drawing sessions this month.",
          "To ask people to help replace the studio windows.",
          "To invite experienced painters to display their work.",
          "Thông báo nêu địa điểm, vật dụng và hướng dẫn dành cho người mới.",
        ],
        [
          "chi tiết",
          "Where is the group meeting this month?",
          "In the upstairs meeting room.",
          "In Jo’s art studio.",
          "Outside by the studio windows.",
          "Studio đang sửa cửa sổ nên nhóm chuyển lên phòng họp tầng trên.",
        ],
        [
          "chi tiết",
          "Why might a complete beginner arrive early?",
          "To get some initial help from Jo.",
          "To borrow painting equipment.",
          "To pay for a different class.",
          "Jo sẽ hướng dẫn cách bắt đầu cho người chưa từng vẽ.",
        ],
      ],
    },
    {
      id: "hotel-keys",
      topic: "Trả phòng",
      text: "Hello Dan, I have to leave at seven tomorrow, so I cannot wait for you at the hotel. The room is paid for. Please put the key card in the box by the lift when you leave. I left your blue scarf next to the kettle; the grey one is mine. We can meet at the station café at half past eight if your bus arrives on time. — Ruth",
      items: [
        [
          "chi tiết",
          "What should Dan do with the room key?",
          "Leave it in the box near the lift.",
          "Give it directly to Ruth.",
          "Take it to the station café.",
          "Ruth dặn đặt thẻ trong hộp gần thang máy.",
        ],
        [
          "chi tiết",
          "Which scarf belongs to Dan?",
          "The blue scarf.",
          "The grey scarf.",
          "Neither scarf.",
          "Ruth gọi khăn xanh là your blue scarf và giữ khăn xám cho mình.",
        ],
        [
          "suy luận",
          "What could affect the time they meet?",
          "Whether Dan’s bus is on time.",
          "Whether Ruth pays for the room.",
          "Whether the café opens at seven.",
          "Cuộc hẹn lúc 8:30 phụ thuộc vào điều kiện if your bus arrives on time.",
        ],
      ],
    },
    {
      id: "shared-kitchen",
      topic: "Bếp dùng chung",
      text: "Everyone on this floor may use the kitchen, but please label food that you put in the fridge. Unlabelled food is removed each Friday evening. The blue cupboard contains plates for everyone. Cleaning products are under the sink. If you invite more than three guests to eat, please reserve the dining table online first.",
      items: [
        [
          "chi tiết",
          "What happens to unlabelled food?",
          "It is removed on Friday evening.",
          "It is moved to the blue cupboard.",
          "It is offered to guests at the weekend.",
          "Từ unlabelled và removed nêu rõ thực phẩm không nhãn sẽ bị dọn vào tối thứ Sáu.",
        ],
        [
          "chi tiết",
          "Where are the shared plates?",
          "In the blue cupboard.",
          "In the fridge.",
          "Under the sink.",
          "Tủ màu xanh đựng đĩa dùng chung. Dưới bồn rửa là đồ vệ sinh.",
        ],
        [
          "suy luận",
          "What must you do before bringing four guests for a meal?",
          "Book the dining table online.",
          "Buy four new plates.",
          "Ask people on another floor to come.",
          "Four guests vượt ngưỡng more than three nên cần đặt bàn.",
        ],
      ],
    },
  ],
  B2: [
    {
      id: "evening-food",
      topic: "Bản tin khu dân cư",
      text: "When the station café started selling discounted meals after six, the owner expected mostly commuters to buy them. In fact, many customers were nearby shop workers finishing their shifts. The café sold nearly all its surplus, but a few meals still went to waste on rainy evenings, when fewer people walked past. From next month, staff will post the remaining options in a neighbourhood group at five so people can reserve a meal before leaving work.",
      items: [
        [
          "chi tiết",
          "Which group bought many of the discounted meals?",
          "People working in local shops.",
          "Café staff starting work.",
          "Commuters arriving before five.",
          "Many customers were nearby shop workers đối lập với nhóm khách chủ quán dự đoán.",
        ],
        [
          "suy luận",
          "Why will the café post the options in advance?",
          "To reach people before they decide where to go after work.",
          "To keep commuters from reserving any meals.",
          "To let customers decide when the café should close.",
          "Bài nêu việc báo lúc năm giờ giúp khách giữ phần trước khi tan làm, kể cả khi ít người đi ngang.",
        ],
        [
          "ý chính",
          "Which title best fits the passage?",
          "A café adapts its plan to reduce food waste.",
          "A station café raises prices during busy hours.",
          "Local shops start offering staff meals.",
          "Toàn đoạn đi từ thử bán đồ dư tới điều chỉnh cách thông báo để giảm lãng phí.",
        ],
      ],
    },
    {
      id: "library-course",
      topic: "Khóa học kỹ năng số",
      text: "The local library offered two versions of its digital skills course. Nora preferred the classroom course because she wanted immediate feedback when she made a mistake. Minh chose recorded lessons: he could replay difficult explanations between shifts. Elise completed the recorded course but missed the chance to ask other learners how they solved a problem. For the next term, the librarian plans an online discussion hour that participants in either course can attend.",
      items: [
        [
          "quan điểm",
          "Who valued getting help at the moment a problem occurred?",
          "Nora.",
          "Minh.",
          "Elise.",
          "Immediate feedback when she made a mistake khớp với cần phản hồi ngay.",
        ],
        [
          "quan điểm",
          "Who appreciated being able to watch a difficult explanation more than once?",
          "Minh.",
          "Elise.",
          "Nora.",
          "Replay difficult explanations là xem lại nội dung khó.",
        ],
        [
          "suy luận",
          "Whose unmet need is most directly addressed by the discussion hour?",
          "Elise’s wish to exchange methods with other learners.",
          "Minh’s need to replay recorded material.",
          "Nora’s need to attend a classroom course.",
          "Buổi thảo luận tạo cơ hội hỏi cách giải của người khác, điều Elise thấy thiếu.",
        ],
      ],
    },
    {
      id: "office-lockers",
      topic: "Thử nghiệm chỗ ngồi linh hoạt",
      text: "After introducing shared desks, a design firm provided a locker to anyone who asked for one. At first, most lockers were allocated to staff who came in only once a week. Employees without an assigned locker began carrying laptops and equipment home each evening. The firm has now made half the lockers available for day use. Staff who need to leave equipment overnight can still request a permanent locker by explaining why.",
      items: [
        [
          "chi tiết",
          "How are half of the lockers used under the new system?",
          "They can be used for the day.",
          "They are reserved for once-a-week staff.",
          "They can only hold company laptops.",
          "Available for day use là sử dụng theo ngày.",
        ],
        [
          "suy luận",
          "What problem prompted the change?",
          "The people with equipment to carry did not always have a locker.",
          "Staff no longer wanted to share desks.",
          "The firm wanted everyone to work from home.",
          "Người không có tủ phải mang thiết bị về, trong khi nhiều tủ được cấp cho người ít đến văn phòng.",
        ],
        [
          "liên kết",
          "What contrast does “still” introduce in the final sentence?",
          "Permanent lockers remain possible under the new arrangement.",
          "Permanent lockers have stopped being available.",
          "The new system is already being removed.",
          "Still cho biết lựa chọn tủ cố định vẫn còn dù một nửa tủ chuyển sang dùng theo ngày.",
        ],
      ],
    },
    {
      id: "river-counters",
      topic: "Đo lưu lượng người đi bộ",
      text: "A riverside path attracted more visitors after two cafés opened nearby. The council counted an average of eight hundred walkers each day in spring and considered widening the path. Volunteers pointed out that the counter recorded people walking in both directions. A short survey showed that many visitors crossed it twice on a single trip. The council will keep recording the flow of people but will use interviews to estimate the number of individual visitors.",
      items: [
        [
          "chi tiết",
          "What did the council initially consider doing?",
          "Making the path wider.",
          "Closing one of the cafés.",
          "Putting a charge on repeat visits.",
          "Khảo sát số đếm ban đầu khiến hội đồng cân nhắc widening the path.",
        ],
        [
          "suy luận",
          "Why is the counter alone unsuitable for estimating individual visitors?",
          "It may include the same person twice.",
          "It stops recording after eight hundred walkers.",
          "It counts café workers instead of walkers.",
          "Một người đi qua và quay lại được máy đếm ở cả hai hướng.",
        ],
        [
          "ý chính",
          "What is the main point of the report?",
          "The council needs a second method to interpret a footfall count.",
          "The new cafés have reduced the number of walkers.",
          "The council has proved that the path must be widened.",
          "Số lượt đi qua có ích nhưng cần phỏng vấn để ước tính người riêng lẻ.",
        ],
      ],
    },
    {
      id: "repair-events",
      topic: "Sửa đồ trong cộng đồng",
      text: "A monthly repair event began with volunteers fixing broken objects while their owners watched. The organisers wanted participants to gain skills, but the queue was slow and volunteers had little time to explain what they were doing. They introduced advance bookings for harder repairs and set aside a separate table where visitors could practise simple tasks with basic tools. The queue became shorter even though more people attended.",
      items: [
        [
          "chi tiết",
          "Which change was introduced for the more difficult repairs?",
          "People can reserve a time beforehand.",
          "Visitors must repair the objects alone.",
          "Only volunteers with their own tools may attend.",
          "Advance bookings được áp dụng cho harder repairs.",
        ],
        [
          "suy luận",
          "Why does the practice table help achieve an original aim?",
          "It lets visitors develop skills through simple tasks.",
          "It makes it unnecessary for owners to attend.",
          "It replaces complicated repairs with a demonstration.",
          "Bàn thực hành cho phép người tham gia tự làm thao tác và học kỹ năng.",
        ],
        [
          "ý chính",
          "Which summary best describes the article?",
          "The event changed its organisation to teach visitors and reduce waiting.",
          "The event lost visitors after changing its repair rules.",
          "The organisers replaced volunteers with paid technicians.",
          "Giải pháp vừa giảm hàng chờ vừa tạo khu vực thực hành riêng.",
        ],
      ],
    },
    {
      id: "calendar-trial",
      topic: "Lịch đặt phòng học",
      text: "The college changed its study-room booking rule so that any room unclaimed after ten minutes became available. Students welcomed the rule because some rooms had previously stayed empty for entire afternoons. It was less helpful to students whose buses often arrived late. The college kept the rule but added a way to hold a reservation for fifteen extra minutes by sending a message before the booking starts.",
      items: [
        [
          "chi tiết",
          "What do late students need to do to keep a room for longer?",
          "Send a message before their reservation begins.",
          "Wait ten minutes and book a different room.",
          "Ask the bus company to confirm the delay.",
          "Cần gửi tin trước khi bắt đầu lượt đặt để giữ chỗ thêm 15 phút.",
        ],
        [
          "suy luận",
          "What does the final change attempt to balance?",
          "Making empty rooms available and allowing for unexpected delays.",
          "Increasing class sizes and reducing staff hours.",
          "Replacing reservations entirely and rewarding early arrivals.",
          "Giữ quy tắc giải phóng phòng trống nhưng vẫn có cách giữ chỗ khi đến muộn.",
        ],
        [
          "liên kết",
          "What does “It” in “It was less helpful” refer to?",
          "The new rule for unclaimed rooms.",
          "The study room that stayed empty.",
          "The bus service to the college.",
          "It quay lại quy tắc mới được giới thiệu và được sinh viên hưởng ứng ở câu trước.",
        ],
      ],
    },
  ],
  C1: [
    {
      id: "cold-buildings",
      topic: "Đánh giá tiết kiệm điện",
      text: "A housing association described a fall in electricity consumption as proof that new insulation had worked. Residents agreed that several flats felt warmer, but the winter was unusually mild and some households had been away for long periods. An independent evaluator proposed comparing the association's flats with nearby buildings that had not been upgraded. Even then, the evaluator warned, changes in household routines could complicate the comparison. The association agreed to publish the data alongside the weather records and the occupancy figures.",
      items: [
        [
          "suy luận",
          "What is the evaluator’s point about the original claim?",
          "The drop cannot be confidently attributed to insulation alone.",
          "No household experienced a meaningful improvement.",
          "The insulating material made electricity meters unreliable.",
          "Mùa đông và số người ở đều có thể giải thích một phần mức tiêu thụ, nên chưa tách được nguyên nhân.",
        ],
        [
          "chi tiết",
          "What was proposed as an additional comparison?",
          "Similar buildings that did not receive the upgrade.",
          "Electricity use in a summer far in the past.",
          "Different meters inside a single upgraded flat.",
          "Nearby buildings that had not been upgraded là nhóm đối chiếu.",
        ],
        [
          "ý chính",
          "Which title best expresses the central issue?",
          "A promising result still needs a fair comparison.",
          "Residents reject a programme to make homes warmer.",
          "Renewable electricity replaces insulation in flats.",
          "Trọng tâm là kiểm tra nguyên nhân của kết quả hứa hẹn bằng dữ liệu bổ sung.",
        ],
      ],
    },
    {
      id: "quiet-hours",
      topic: "Giờ yên tĩnh tại siêu thị",
      text: "A supermarket's quieter opening hour was initially publicised mainly to customers who find bright lights and announcements overwhelming. A manager suggested judging its success by comparing sales with an ordinary hour. Staff argued that people who had previously avoided the store might simply shop more slowly, which could lower sales per minute while improving access. Short conversations with customers showed that many valued the predictability of the routine more than the exact level of noise. The shop subsequently published its quiet-hour procedures and trained staff to follow them consistently.",
      items: [
        [
          "quan điểm",
          "What is the staff's objection to using sales as the main measure?",
          "Lower sales per minute can coexist with improved access.",
          "Quiet hours necessarily make sales rise sharply.",
          "Shopping speed is impossible to observe.",
          "Nhân viên cho rằng việc mua chậm hơn có thể làm doanh số theo phút thấp dù cửa hàng dễ tiếp cận hơn.",
        ],
        [
          "chi tiết",
          "What did many customers value most?",
          "Being able to predict what the store would be like.",
          "Finding a different range of products each visit.",
          "Being asked to finish shopping quickly.",
          "Predictability of the routine quan trọng hơn mức ồn cụ thể.",
        ],
        [
          "suy luận",
          "Why did the shop publish procedures and train staff?",
          "To make the quiet-hour experience consistent.",
          "To invite customers to decide the rules on arrival.",
          "To increase the number of loud announcements.",
          "Việc công bố và đào tạo làm trải nghiệm ổn định, đáp ứng nhu cầu dự đoán trước.",
        ],
      ],
    },
    {
      id: "walking-audit",
      topic: "Kiểm tra tuyến đi bộ",
      text: "The city mapped obstacles around its schools and published a project list ranked by the number of complaints. An accessibility group pointed out that few complaints came from people who had already stopped using a dangerous crossing. Treating silence as satisfaction therefore risked directing funds to places where it was easiest to make a complaint. The city kept the complaints list but added walks with residents and interviews away from the crossings themselves. Officials said the new evidence would inform priorities rather than produce a single numerical ranking.",
      items: [
        [
          "suy luận",
          "What mistake would treating silence as satisfaction create?",
          "It would overlook people who avoid an unsafe place entirely.",
          "It would give too much weight to residents who do not walk.",
          "It would make every complaint receive equal weight.",
          "Người đã tránh điểm nguy hiểm hẳn có thể không gửi phản ánh, nên im lặng không có nghĩa hài lòng.",
        ],
        [
          "chi tiết",
          "How will the city use the extra evidence?",
          "To inform decisions about what to prioritise.",
          "To replace interviews with a numerical score.",
          "To stop recording complaints.",
          "Câu cuối nói nguồn mới góp phần xác định thứ tự ưu tiên, không quy đổi thành một bảng xếp hạng duy nhất.",
        ],
        [
          "ý chính",
          "Which conclusion is most consistent with the text?",
          "How evidence is collected can affect whose needs are visible.",
          "The most frequently used crossing is always the most dangerous.",
          "A walk with residents should take the place of public records.",
          "Bài cho thấy kênh thu thập phản ánh tác động tới nhóm nào xuất hiện trong dữ liệu.",
        ],
      ],
    },
    {
      id: "open-workshop",
      topic: "Chia sẻ dữ liệu nghiên cứu",
      text: "A university encouraged researchers to make workshop transcripts public. The policy was intended to improve transparency, but some participants had spoken candidly only because they expected their comments to stay within a small group. Removing names alone would not always protect people whose job roles were described in detail. The university decided to publish summaries of themes and give participants a separate choice about identifiable quotations. Its committee stressed that transparency was about making decisions understandable, not automatically putting every record online.",
      items: [
        [
          "suy luận",
          "Why might taking names out of a transcript be insufficient?",
          "Specific roles could still reveal who made a comment.",
          "Removing names would make the recordings impossible to hear.",
          "All statements had already been published with names.",
          "Chi tiết về vai trò có thể nhận diện người nói dù đã bỏ tên.",
        ],
        [
          "quan điểm",
          "Which position does the committee take?",
          "A process can be transparent without publishing every original record.",
          "Transparency requires complete publication in all cases.",
          "Workshop decisions should never be explained publicly.",
          "Ủy ban tách việc giải thích quyết định rõ ràng khỏi việc công bố mọi hồ sơ.",
        ],
        [
          "chi tiết",
          "What choice will participants be given?",
          "Whether they permit identifiable quotations.",
          "Whether other people may attend future workshops.",
          "Whether the university should publish its budget.",
          "Quyền chọn riêng áp dụng cho identifiable quotations.",
        ],
      ],
    },
  ],
};

export function readingPractice(level: Level): Question[] {
  return passages[level].flatMap(({ id, topic, text, items }) =>
    items.map(([kind, prompt, answer, distractor1, distractor2, explanation], index) => {
      const correct = (index + id.length) % 3;
      const choices = [distractor1, distractor2];
      choices.splice(correct, 0, answer);
      return tagQuestion(
        { prompt, choices, correct, explanation, source: text, kind: `Reading · ${kind}` },
        "reading",
        level,
        `practice-reading-${id}-${index + 1}`,
        topic,
        kind === "quan điểm" || kind === "suy luận"
          ? "reading-opinions"
          : kind === "liên kết"
            ? "reading-cohesion"
            : "reading-evidence",
      );
    }),
  );
}
