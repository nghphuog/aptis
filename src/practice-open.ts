import type { Level, OpenTask } from "./content";

export const extraWriting: Record<Level, OpenTask[]> = {
  B1: [
    {
      title: "Suggest a route for the walking group",
      prompt:
        "You joined a Saturday walking group. In 30–50 words, suggest a place to walk, explain why it is suitable, and say what people should bring.",
      limit: "30–50 từ",
      guide:
        "Viết ba ý theo thứ tự: địa điểm, lý do và đồ cần mang. Dùng một lý do cụ thể như đường bằng hoặc gần điểm xe buýt.",
      phrases: ["We could meet at…", "It would suit beginners because…", "Please bring…"],
      sample:
        "We could walk around Birch Lake on Saturday. The path is flat, so it would suit beginners, and the entrance is close to a bus stop. Please bring some water and a light jacket because it can be windy by the lake.",
    },
    {
      title: "Join the repair club",
      prompt: "You are joining a repair club. Answer each of its three questions in 20–30 words.",
      limit: "20–30 từ mỗi ô",
      fields: [
        { prompt: "What object would you like to learn to repair?", min: 20, max: 30 },
        { prompt: "What is one skill you could share with the group?", min: 20, max: 30 },
        { prompt: "When are you available and why?", min: 20, max: 30 },
      ],
      guide:
        "Trả lời trực tiếp ở đầu mỗi ô rồi thêm một chi tiết hoặc lý do. Mỗi câu trả lời cần hiểu được khi đọc riêng.",
      phrases: ["I would like to learn…", "I can show people how to…", "I am usually free on…"],
      sample:
        "I would like to repair my old desk lamp because it is the right size for my room. The switch sometimes stops working.\n\nI can show people how to sew on a button. I learned from my grandmother and often fix loose buttons on my clothes.\n\nI am usually free on Wednesday evenings because I finish work earlier that day. I can arrive at the centre by half past six.",
    },
  ],
  B2: [
    {
      title: "Two emails about the library timetable",
      prompt:
        "Your library will close earlier on weekdays. Write a short message to a friend and a formal email to the manager. Explain the practical effect on you and suggest a solution in each.",
      limit: "40–50 / 120–150 từ",
      fields: [
        { prompt: "Write to a friend who studies with you.", min: 40, max: 50 },
        { prompt: "Write to the library manager.", min: 120, max: 150 },
      ],
      guide:
        "Cùng một sự việc nhưng đổi người đọc. Tin bạn bè nên có kế hoạch cụ thể. Email quản lý nêu nhu cầu, giải pháp và cách thử khả thi.",
      phrases: ["That makes it tricky to…", "I am writing about…", "Would the library consider…"],
      sample:
        "Hi Mai, have you seen the new library hours? I finish work at six, so I won't be able to revise there on Tuesdays. Shall we try the college café instead this week? I am going to ask if the library can stay open late once a week.\n\nDear Library Manager,\nI am writing about the decision to close the library earlier on weekdays. I understand that the change may reduce staffing costs. However, I work until six and rely on the library for a quiet place to prepare for my exams. Several other members of my study group are in the same situation.\nWould the library consider staying open until eight on one evening each week? Tuesday is already popular with evening students and would be a useful starting point. The arrangement could be trialled for four weeks. Staff could record visitor numbers during the extra hours before making a longer term decision.\nThank you for considering this suggestion. I would be happy to share it with other members and collect feedback.\nYours faithfully,\nAlex",
    },
    {
      title: "Three responses for a local travel forum",
      prompt:
        "A community forum is collecting suggestions about local journeys. Write 30–40 words for each answer. Give concrete examples from a place you know or can imagine.",
      limit: "30–40 từ mỗi ô",
      fields: [
        { prompt: "What makes a local journey difficult?", min: 30, max: 40 },
        { prompt: "Which recent improvement has helped, and why?", min: 30, max: 40 },
        { prompt: "What should the council try next?", min: 30, max: 40 },
      ],
      guide:
        "Mỗi phản hồi cần nêu ý chính, ví dụ cụ thể và ảnh hưởng. Có thể dùng giả định có điều kiện khi đề xuất.",
      phrases: [
        "One difficulty is…",
        "This has made it easier to…",
        "A useful first step would be…",
      ],
      sample:
        "Getting to the station is difficult after seven because buses run only once an hour. Last week I missed the last connection and waited outside for forty minutes, even though my train arrived on time.\n\nA new crossing near the market has helped children and older residents. The lights give people longer to cross, so families no longer have to wait for a gap in traffic at the busiest corner.\n\nThe council could try an extra evening bus on Fridays for a month. It should ask passengers which train they are meeting, because otherwise the new service might arrive a few minutes too late to help.",
    },
    {
      title: "Explain a change to a volunteer team",
      prompt:
        "You organise a volunteer team. An event must move from a park to a smaller hall. Write an email explaining the reason, what will change for volunteers, and what they should do before Friday.",
      limit: "100–130 từ",
      guide:
        "Nêu quyết định và lý do trước. Dùng đoạn riêng cho việc đổi lịch hoặc nhiệm vụ, rồi chốt một hành động với hạn chót.",
      phrases: [
        "The event will now take place…",
        "Because space is limited…",
        "Please confirm by…",
      ],
      sample:
        "Dear volunteers,\n\nSaturday's book exchange will now take place in the town hall because heavy rain is expected. The event will still open at ten, but we need two shorter shifts because there is less room behind the tables. If you normally help at the entrance, please arrive twenty minutes before your shift to learn the revised route.\n\nBy Friday at noon, reply to this email with your preferred shift and say whether you can help carry boxes into the hall. Please wait for a confirmation before changing your plans. I will send the final list and a map on Friday afternoon.\n\nThank you for your flexibility,\nElla",
    },
  ],
  C1: [
    {
      title: "Make the case for a quieter high street",
      prompt:
        "Write a 160–190 word article for a local publication. Discuss a trial that would keep delivery vehicles out of a busy shopping street after ten in the morning. Weigh one benefit against one practical drawback and recommend a way to evaluate the trial.",
      limit: "160–190 từ",
      guide:
        "Trình bày vấn đề và điều kiện cụ thể. Phân biệt người được lợi với nhóm phải đổi thói quen. Đề xuất cách đo cả tác động trực tiếp lẫn tác động chuyển sang nơi khác.",
      phrases: [
        "The strongest argument for the trial is…",
        "One group would bear a disproportionate share of the cost…",
        "A credible evaluation would track…",
      ],
      sample:
        "A quieter high street after ten could make a real difference to the people who use it on foot. At present, shoppers often step into the road to pass delivery vehicles, while cyclists have to negotiate narrow gaps. Restricting deliveries would make the route easier to navigate and could encourage people to stay longer.\n\nThe difficulty is that the costs would fall unevenly. A large chain can often reschedule its deliveries without much trouble, whereas a small bakery may depend on a supplier who serves several towns in one trip. If that supplier cannot reach the street before ten, the bakery may have to pay more or carry stock from a nearby road.\n\nThe council should therefore run a limited trial with a clearly marked loading point on a side street. It should record pedestrian delays and traffic on nearby roads, as well as asking independent shops how their delivery costs changed. A quieter central street is a gain only if the trial does not simply move the practical problems somewhere less visible.",
    },
    {
      title: "Recommend how to compare two training programmes",
      prompt:
        "Write a 140–170 word recommendation for a manager. Two teams attended different training programmes. One gave higher satisfaction scores, while the other solved more work problems a month later. Explain how you would compare the results and recommend a next step.",
      limit: "140–170 từ",
      guide:
        "Tách mức hài lòng và khả năng áp dụng. Nêu ít nhất hai yếu tố gây nhiễu và đề xuất cách thử công bằng theo mục tiêu.",
      phrases: [
        "These measures answer different questions.",
        "A fair comparison would take account of…",
        "I would recommend a small pilot in which…",
      ],
      sample:
        "The two results answer different questions. Satisfaction tells us whether people found the training clear and engaging, whereas performance a month later gives some evidence about transfer to work. Before selecting a provider, I would check whether the teams began with similar skills and had the same opportunities to use what they learned. A team handling more unfamiliar cases may appear less successful even if it made greater progress.\n\nI suggest a small pilot in which both providers work with staff who have comparable experience. Participants should complete a short task before training and a similar, unfamiliar task four weeks later. We should also ask staff to report situations where the training was useful. If a programme improves performance but receives low satisfaction ratings, we can investigate whether the problem is the teaching pace or the administration. This would support a more defensible decision than ranking providers by either original result alone.",
    },
  ],
};

export const extraSpeaking: Record<Level, OpenTask[]> = {
  B1: [
    {
      title: "A useful thing you learned at home",
      prompt:
        "Talk about a practical skill you learned at home. Say who helped you, what was difficult at first, and where you use the skill now.",
      limit: "45–60 giây",
      guide:
        "Kể theo trình tự. Nêu một trở ngại trước khi nói cách bạn vượt qua và lợi ích hiện tại.",
      phrases: ["I first learned to…", "The hardest part was…", "These days I use it when…"],
      sample:
        "I learned to make vegetable soup at home. My father showed me how to chop onions and cook the vegetables in the right order. At first I made the pieces different sizes, so some were still hard when the others were ready. I started cutting them a little smaller and checking them with a fork. Now I use this skill on Sundays to make lunch for the next day. It saves me time and I can use vegetables that are already in the fridge.",
    },
    {
      title: "A journey you would repeat",
      prompt:
        "Describe a day trip you enjoyed. Explain how you got there, mention something unexpected, and say whether you would recommend it.",
      limit: "45–60 giây",
      guide:
        "Tóm tắt địa điểm và phương tiện trong hai câu đầu. Phần chính kể một chi tiết bất ngờ và lý do muốn giới thiệu.",
      phrases: ["I went there by…", "To my surprise…", "I would recommend it to…"],
      sample:
        "Last autumn I went to a small town by train with a friend. We planned to visit a museum, but it was closed that day. Instead we walked along the river and found a little café with a garden. The owner showed us a short walking route that was not on our map. It turned out to be the best part of the day. I would recommend the trip to people who like walking, especially if they have time to explore without a fixed plan.",
    },
  ],
  B2: [
    {
      title: "Repairing a bicycle alone or with others",
      prompt:
        "Compare the two situations in the pictures. How might people learn differently in each setting? Which would you choose when trying a repair for the first time, and why?",
      limit: "60–90 giây",
      images: [
        {
          path: "images/bike-repair-speaking.webp",
          alt: "Hai cảnh sửa xe đạp. Bên trái, hai người cùng làm trong xưởng. Bên phải, một người tự sửa xe trên lối đi trong công viên.",
        },
      ],
      guide:
        "Một điểm chung, một khác biệt liên quan đến sự hỗ trợ, rồi lựa chọn và lý do. Dùng may hoặc might nếu bạn suy đoán từ hình.",
      phrases: [
        "Both situations involve…",
        "Whereas the person on the right…",
        "If it were my first attempt, I would…",
      ],
      sample:
        "Both situations involve trying to repair a bicycle, but the people have different kinds of support. In the workshop, two people can discuss what has gone wrong and show each other how to use the tools. The person outdoors has to work out the problem alone, perhaps with only a few tools. That can build confidence if the repair is simple, but it can be frustrating if you do not know what to check first. If it were my first attempt, I would choose the workshop. Someone could correct my technique while I was learning, and I would be more comfortable trying a similar repair on my own later.",
    },
    {
      title: "Learning through instructions or demonstration",
      prompt:
        "Describe a time you had to learn a new procedure. Compare following written instructions with watching someone demonstrate it. What combination would you recommend to a new colleague?",
      limit: "60–90 giây",
      guide:
        "Nêu trải nghiệm trong vài câu. So sánh hai cách theo cùng tiêu chí như tốc độ học hoặc khả năng xem lại. Kết lại bằng phương án áp dụng.",
      phrases: [
        "What helped me most was…",
        "Written notes are useful when…",
        "I would combine them by…",
      ],
      sample:
        "When I joined a new team, I had to learn how to use its booking system. Watching a colleague complete one booking showed me where to begin and which warnings mattered. Written instructions were more useful the following week because I could check steps without interrupting someone. I would combine the two. First, show a new colleague one complete example and let them ask questions. Then give them a checklist and a different case to try on their own. That lets them practise deciding what to do while still having a reliable reference.",
    },
    {
      title: "A place to study after work",
      prompt:
        "Would you rather study after work in a quiet library or at home? Compare the two places, give an example from your own experience, and explain when you might choose differently.",
      limit: "60–90 giây",
      guide:
        "So sánh theo hai tiêu chí nhất quán, chẳng hạn mức tập trung và thời gian di chuyển. Nêu một ngoại lệ có điều kiện.",
      phrases: [
        "The biggest difference for me is…",
        "For instance…",
        "I would make an exception if…",
      ],
      sample:
        "I would usually choose a library because it is easier to treat that time as a separate activity. At home I am more likely to put off studying, especially when I have other things to do. On the other hand, a library takes time to reach and may close early. Last month I prepared a presentation in the library because I needed an uninterrupted hour. I would make an exception if I were practising speaking aloud. At home I could record myself without worrying about disturbing anyone.",
    },
  ],
  C1: [
    {
      title: "Should every service go online?",
      prompt:
        "Some organisations plan to close telephone services once online booking becomes popular. Discuss one reason to move online, one group that might be affected, and a practical way to test whether the change is fair.",
      limit: "90–120 giây",
      guide:
        "Phân biệt việc đa số ưa dùng kênh số với năng lực tiếp cận của nhóm ít xuất hiện trong số liệu. Đề xuất cách lấy phản hồi ở nhiều kênh.",
      phrases: [
        "The case for moving online is that…",
        "That does not tell us whether…",
        "I would retain… until…",
      ],
      sample:
        "The case for moving online is that users can make changes whenever they need to, and staff spend less time dealing with straightforward bookings. But popularity among people who already use the website tells us little about those who depend on another channel. Someone with limited access to a device, for instance, could miss an appointment even if the new system works perfectly for most people. I would keep a smaller telephone service during a pilot and ask both callers and online users about abandoned attempts and waiting times. If the data showed that people had comparable access, the organisation could reduce phone hours gradually. If an identifiable group still struggled, retaining a reliable alternative would be part of running the service well.",
    },
    {
      title: "Does a high rating prove a course is effective?",
      prompt:
        "Explain why people might enjoy a course without applying what they learned. Give a real or plausible example and propose a better measure of effectiveness. Mention one limit of your proposal.",
      limit: "90–120 giây",
      guide:
        "Tách mức độ hài lòng, khả năng nhớ và khả năng áp dụng. Đề xuất quan sát sau một khoảng thời gian và thừa nhận khác biệt cơ hội thực hành.",
      phrases: [
        "Enjoyment is an indicator of…",
        "A more direct measure would be…",
        "A remaining difficulty is…",
      ],
      sample:
        "A high rating can show that a course was engaging and easy to follow. It does not tell us whether learners can apply the idea in a new situation. For example, participants might enjoy watching a tutor write a clear email and yet have difficulty drafting one for a different audience. I would ask people to complete a short unfamiliar task a week or two later and compare it with something they wrote before the course. The assessment should use the same criteria at both points. One limit is that some people will have practised much more between the two tasks. I would record the extra practice and interpret the results in that context.",
    },
  ],
};
