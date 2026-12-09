import { q, type Level, type OpenTask, type Question } from "./content";
import { tagQuestion } from "./knowledge-data";
import { strictListeningClips } from "./strict-listening";

export const examMinutes = { grammar: 25, reading: 35, listening: 40, writing: 50, speaking: 12 };
export type ObjectiveExamSkill = "grammar" | "reading" | "listening";
export type ExamGroup = {
  title: string;
  instruction: string;
  source?: string;
  type?: "order" | "match";
  questions: Question[];
};

function group(skill: ObjectiveExamSkill, level: Level, id: string, data: ExamGroup): ExamGroup {
  return {
    ...data,
    questions: data.questions.map((question, i) => {
      const excerpt = [data.source, question.source].filter(Boolean).join("\n\n");
      return tagQuestion(
        { ...question, ...(excerpt ? { source: excerpt } : {}) },
        skill,
        level,
        `exam01-${skill}-${id}-${i + 1}`,
        data.title,
      );
    }),
  };
}

const foundation = [
  q(
    "Her sister ___ in a hotel.",
    "works",
    "work",
    "working",
    0,
    "Chủ ngữ ngôi thứ ba số ít dùng works.",
  ),
  q(
    "There ___ two keys on the desk.",
    "is",
    "are",
    "be",
    1,
    "Danh từ số nhiều two keys đi với there are.",
  ),
  q(
    "We went to the market ___ Saturday morning.",
    "at",
    "in",
    "on",
    2,
    "Dùng on với ngày cụ thể hoặc một buổi thuộc ngày cụ thể.",
  ),
  q(
    "I don't have ___ milk left.",
    "any",
    "some",
    "many",
    0,
    "Any thường dùng với danh từ không đếm được trong câu phủ định.",
  ),
  q(
    "Mia ___ the door a minute ago.",
    "opens",
    "opened",
    "has opened",
    1,
    "A minute ago xác định thời điểm đã qua nên dùng quá khứ đơn.",
  ),
  q(
    "This bag is ___ than mine.",
    "more heavy",
    "heaviest",
    "heavier",
    2,
    "Heavy đổi y thành i rồi thêm -er trong so sánh hơn.",
  ),
];

const grammarItems = [
  ...foundation,
  q(
    "We ___ dinner when the electricity went off.",
    "have",
    "were having",
    "have had",
    1,
    "Bối cảnh đang xảy ra lúc có sự kiện xen vào dùng quá khứ tiếp diễn.",
  ),
  q(
    "The post office is ___ the bakery and the bank.",
    "between",
    "at",
    "through",
    0,
    "Between A and B nghĩa là ở giữa hai địa điểm.",
  ),
  q(
    "These instructions must ___ before the first use.",
    "read",
    "be reading",
    "be read",
    2,
    "Modal bị động: must be + quá khứ phân từ.",
  ),
  q(
    "Have you ___ been to this part of the city?",
    "ever",
    "yet",
    "still",
    0,
    "Ever hỏi về trải nghiệm vào bất kỳ thời điểm nào trước hiện tại.",
  ),
  q(
    "I'm looking forward to ___ the rest of the team.",
    "meet",
    "meeting",
    "met",
    1,
    "Look forward to đi với danh từ hoặc V-ing vì to là giới từ.",
  ),
  q(
    "We turned off the music ___ the children could sleep.",
    "unless",
    "even though",
    "so that",
    2,
    "So that nêu mục đích.",
  ),
  q(
    "Could you tell me when ___?",
    "does the shop close",
    "the shop closes",
    "closes the shop",
    1,
    "Câu hỏi gián tiếp giữ trật tự chủ ngữ trước động từ.",
  ),
  q(
    "This is the café ___ we met on our first day.",
    "whose",
    "which",
    "where",
    2,
    "Where đóng vai trò trạng ngữ nơi chốn: we met there.",
  ),
  q(
    "If the meeting finishes early, we ___ time for coffee.",
    "will have",
    "would have",
    "would have had",
    0,
    "Khả năng thực trong tương lai dùng if + hiện tại, will + nguyên mẫu.",
  ),
  q(
    "I didn't recognise Suki because she ___ her hair short.",
    "has cut",
    "had cut",
    "was cutting",
    1,
    "Cắt tóc xảy ra trước thời điểm không nhận ra trong quá khứ.",
  ),
  q(
    "You ___ bring a towel. The swimming pool provides them.",
    "mustn't",
    "can't",
    "don't have to",
    2,
    "Don't have to chỉ việc không bắt buộc, khác mustn't là cấm.",
  ),
  q(
    "The room was ___ cold for us to work in comfortably.",
    "too",
    "enough",
    "such",
    0,
    "Too + tính từ + for somebody + to-infinitive.",
  ),
  q(
    "I'd rather you ___ this with the team until we have the full figures.",
    "don't share",
    "didn't share",
    "haven't shared",
    1,
    "Would rather + chủ ngữ khác + quá khứ đơn diễn đạt mong muốn ở hiện tại/tương lai.",
  ),
  q(
    "She carried on working ___ the noise outside.",
    "although",
    "however",
    "despite",
    2,
    "Despite đi với cụm danh từ, không phải mệnh đề đầy đủ.",
  ),
  q(
    "If I had checked the reference number, I ___ on hold now.",
    "wouldn't be waiting",
    "wouldn't wait yesterday",
    "won't have waited",
    0,
    "Sự việc giả định quá khứ có hệ quả ở hiện tại: mixed conditional.",
  ),
  q(
    "The notice, ___ last week, explains how to book a desk.",
    "publishing",
    "published",
    "which published",
    1,
    "Phân từ quá khứ published rút gọn mệnh đề bị động which was published.",
  ),
  q(
    "By next March, Ren ___ here for ten years.",
    "worked",
    "has worked",
    "will have worked",
    2,
    "Tương lai hoàn thành thể hiện khoảng thời gian tính đến mốc tương lai.",
  ),
  q(
    "Only after we looked at the invoices ___ the source of the error.",
    "did we discover",
    "we discovered",
    "we did discover",
    0,
    "Đảo trợ động từ sau Only after đứng đầu câu.",
  ),
  q(
    "Had the records been complete, the researchers ___ a different conclusion.",
    "reach",
    "might have reached",
    "will reach",
    1,
    "Had + subject + V3 là đảo ngữ của điều kiện loại 3.",
  ),
];

const vocabGroups = [
  {
    title: "Word pairs",
    instruction: "Match each word to another word with a similar meaning.",
    prompts: ["accurate", "obtain", "reliable", "significant", "reduce"],
    options: [
      "important",
      "predict",
      "dependable",
      "acquire",
      "separate",
      "fair",
      "precise",
      "nearby",
      "decrease",
      "forget",
    ],
    key: [6, 3, 2, 0, 8],
  },
  {
    title: "Word definitions",
    instruction: "Match each description to a word from the list.",
    prompts: [
      "A person who applies for a job",
      "A piece of paper showing that you paid",
      "A place where an event happens",
      "A change that makes a situation better",
      "The last date by which work must be completed",
    ],
    options: [
      "improvement",
      "agreement",
      "receipt",
      "venue",
      "equipment",
      "warning",
      "deadline",
      "payment",
      "applicant",
      "customer",
    ],
    key: [8, 2, 3, 0, 6],
  },
  {
    title: "Word usage",
    instruction: "Choose the word that fits each sentence.",
    prompts: [
      "The manager wants to ___ the problem before Friday so work can resume.",
      "Could you ___ me your umbrella until tomorrow?",
      "The guest was ill, so the organisers decided to ___ the talk until next month.",
      "The council plans to ___ an old office into a youth centre.",
      "The school will ___ the outcome by email on Monday.",
    ],
    options: [
      "postpone",
      "borrow",
      "announce",
      "lend",
      "convert",
      "resolve",
      "notice",
      "attend",
      "perform",
      "prefer",
    ],
    key: [5, 3, 0, 4, 2],
  },
  {
    title: "Word combinations",
    instruction: "Choose the word that usually goes with each phrase.",
    prompts: [
      "___ responsibility",
      "___ awareness of a health issue",
      "___ a promise you have already made",
      "___ a risk assessment",
      "___ attention to a warning",
    ],
    options: ["meet", "raise", "keep", "sell", "take", "reach", "win", "offer", "pay", "conduct"],
    key: [4, 1, 2, 9, 8],
  },
  {
    title: "Adjective combinations",
    instruction: "Choose the word that forms the most natural phrase.",
    prompts: [
      "___ rain",
      "___ asleep",
      "a ___ deadline",
      "___ qualified for the job",
      "a ___ argument for reform",
    ],
    options: [
      "nearby",
      "sharp",
      "heavily",
      "compelling",
      "fast",
      "loud",
      "heavy",
      "well",
      "warm",
      "tight",
    ],
    key: [6, 4, 9, 7, 3],
  },
];

const coreGroups = [
  ...grammarItems.map((question, i) =>
    group("grammar", i < 14 ? "B1" : i < 21 ? "B2" : "C1", `g${i + 1}`, {
      title: "Core · Grammar",
      instruction: "Choose the option that completes the sentence.",
      questions: [question],
    }),
  ),
  ...vocabGroups.map(({ title, instruction, prompts, options, key }, i) =>
    group("grammar", i < 2 ? "B1" : "B2", `v${i + 1}`, {
      title: `Core · Vocabulary · ${title}`,
      instruction,
      type: "match",
      questions: prompts.map((prompt, n) => ({
        prompt,
        choices: options,
        correct: key[n],
        explanation: `Đáp án phù hợp: ${options[key[n]]}.`,
        kind: title,
      })),
    }),
  ),
];

const letter =
  "Hi Nia,\n\nWe are holding a book swap in the hall next Friday. The event will (1) ___ at six. Please bring one or two books that you have already (2) ___. There will be a table (3) ___ the door for the books. If you cannot arrive (4) ___ time, send me a message. The café will (5) ___ open until the event ends.\n\nSee you there,\nSam";
const ordering = [
  {
    source:
      "Given sentence: Last spring, the staff at a small station decided to create a garden on an unused platform.",
    sentences: [
      "Before buying any plants, they asked a gardener to check how much sun the platform received.",
      "She found that most of it was in shade, so she drew up a list of plants that could grow there.",
      "The manager used her list to place an order with a local nursery.",
      "When the delivery arrived, volunteers spent a morning putting the plants into wooden containers.",
      "Those containers were still in place when the manager won a community award a year later.",
    ],
    shuffled: [3, 1, 4, 0, 2],
  },
  {
    source:
      "Given sentence: A cooking school intended to publish a booklet of student recipes at the end of term.",
    sentences: [
      "To decide what should go into it, the tutor asked every student to submit a recipe with a memory attached.",
      "One of the submissions described how to prepare a soup the writer had learned from a grandparent.",
      "That soup recipe was chosen for the first page, but its measurements had to be checked.",
      "Two students tested the quantities and sent the corrected recipe back to the tutor.",
      "Only after their corrections were included did the school send the booklet to the printer.",
    ],
    shuffled: [2, 4, 0, 3, 1],
  },
];
const opinions = [
  "A · Jamie: I signed up for a shared workshop because my flat has no room for a workbench. I expected useful equipment, but I hadn't counted on getting advice from the other members. I am happy to go when the tutor is there, even if these sessions are more crowded.",
  "B · Lara: I was put off by a long membership form at my previous workshop. I like this one because I can just pay for a single evening. Making furniture isn't a hobby I can do every week, and the money I save goes toward materials for bigger projects.",
  "C · Eli: Sharing tools is fine. What stops me going more often is the distance. I have to change buses twice, which makes it hard to carry anything large. A workshop near my office would make more difference than a new set of tools at this one.",
  "D · Nila: I used to borrow tools from a neighbour, but I worried about returning something damaged. At the workshop I can ask someone to show me the technique first. I have actually taken my niece along because I'd like her to learn skills I didn't have at her age.",
].join("\n\n");

const article = [
  "A regional bus operator had been asked to extend a route from a shopping district to a small cluster of clinics. The proposal had been turned down twice. The operator recorded the destinations people actually reached, and those records gave no reason to add a service to the clinics. But a nurse noticed a different pattern: patients who did not own cars often asked for telephone appointments even when they would have preferred to come in. Their decisions never appeared in the transport records because the journeys did not happen.",
  "A local research team decided to ask about journeys people had considered but not taken. Its first questionnaire was distributed at bus stops. After a week, the team realised it was mainly hearing from people who already found the existing service usable. It moved part of the survey to the clinics, a food shop and a community centre, and arranged for an interpreter to be present at two sessions. Some people also left anonymous notes, which gave staff a way to hear from visitors who did not want to discuss health appointments in front of others.",
  "A separate concern was the steep footpath leading up to one of the clinics. On the route map the nearest bus stop looked close. In practice, the walk crossed an unmarked road and included a slope that became slippery in winter. Some respondents said they could manage it one way but doubted they would be able to make the return walk after treatment. Walking distance alone was therefore a poor measure. The same four hundred metres meant something quite different to the people the extended service was intended to help.",
  "The operator then ran a short trial. A new stop outside the clinics was added every weekday, though not to every journey. The early morning bus attracted the most passengers, so the operator had expected it to deliver the biggest benefit. Interviews showed a different result. The less popular mid-afternoon bus gave patients the chance to get home without waiting two hours when an appointment ended late. Some of its most enthusiastic supporters only used it on the way back. Its contribution would have been easy to overlook if each departure had been judged only by how full it was.",
  "The trial made one problem worse. The main stop near the shops became crowded when two buses arrived together. The team first assumed it would have to remove a departure to create more space. A driver suggested moving the route's short wait to a quieter stop down the road. No departure was lost, and passengers going to the clinics still arrived in time. The change showed the value of asking the people who did the work each day, rather than treating the timetable as the only place where a solution could be found.",
  "At the end of the trial, the operator had to decide whether to continue the service. It wanted comparable data from a warmer part of the year. The winter trial may have exaggerated the difficulty of the uphill path, but it may also have missed passengers who avoided going out altogether. Instead of presenting a single result as final, the team explained both possibilities and kept the temporary arrangement for another three months. This gave the project time to test whether the same patterns held when conditions improved.",
  "The permanent route was eventually agreed, but the operator changed the way it explained its decisions. When a route was proposed, it would now report passenger counts alongside evidence of the barriers faced by people who could not use the existing service. That did not guarantee that every extension would go ahead. The change was that a rejected proposal now had to address the same question as an accepted one: whose options would improve and what would have to be given up elsewhere to make that improvement possible?",
];
const mainHeadings = [
  "The value of a less crowded departure",
  "A simple change proposed by a driver",
  "Better explanations for both approvals and refusals",
  "Journeys that never entered the records",
  "Why a short walk can be a long journey",
  "Collecting responses outside the usual places",
  "The cost of buying new buses",
  "Allowing more time to verify an uncertain result",
];
const keys = [3, 5, 4, 0, 1, 7, 2];
const headingReasons = [
  "Dữ liệu cũ chỉ phản ánh các chuyến đã đi nên bỏ sót nhu cầu không thành chuyến.",
  "Nhóm lấy ý kiến ở phòng khám, cửa hàng và trung tâm cộng đồng để tiếp cận người không dùng xe.",
  "Đường dốc trơn và khó qua đường khiến quãng 400 m không đơn giản.",
  "Chuyến giữa buổi chiều ít khách nhưng giảm thời gian đợi lượt về.",
  "Tài xế đề xuất chuyển điểm chờ, không cắt chuyến.",
  "Nhóm kéo dài thử nghiệm để kiểm tra kết quả trong một mùa khác.",
  "Quyết định phải giải thích ai được lợi và phải đánh đổi điều gì.",
];
const readingGroups = [
  group("reading", "B1", "1", {
    title: "Reading · Part 1",
    instruction: "Read the message and complete its five gaps.",
    source: letter,
    questions: [
      q(
        "Gap 1",
        "arrive",
        "start",
        "reach",
        1,
        "Một sự kiện bắt đầu ở một thời điểm: the event will start at six.",
      ),
      q(
        "Gap 2",
        "submitted",
        "misplaced",
        "read",
        2,
        "Đổi sách bạn đã đọc xong: books that you have already read.",
      ),
      q("Gap 3", "by", "under", "between", 0, "By the door nghĩa là ngay bên cạnh cửa."),
      q("Gap 4", "of", "on", "with", 1, "On time nghĩa là đúng giờ."),
      q("Gap 5", "take", "keep", "stay", 2, "Stay open nghĩa là vẫn mở cửa."),
    ],
  }),
  ...ordering.map(({ source, sentences, shuffled }, index) =>
    group("reading", "B2", `2-${index + 1}`, {
      title: `Reading · Part 2 · Text ${index + 1}`,
      instruction: "The first sentence is given. Put the remaining five sentences in order.",
      type: "order",
      source,
      questions: sentences.map((sentence, i) => ({
        prompt: `Sentence ${i + 2}`,
        explanation: `Câu ở vị trí ${i + 2}: ${sentence}`,
        choices: shuffled.map((n) => sentences[n]),
        correct: shuffled.indexOf(i),
      })),
    }),
  ),
  group("reading", "B2", "3", {
    title: "Reading · Part 3",
    instruction:
      "Match the seven statements to the four people. You can use a name more than once.",
    source: opinions,
    questions: [
      [
        "Who would benefit most from a more convenient location?",
        2,
        "Eli muốn một xưởng gần nơi làm việc hơn.",
      ],
      [
        "Who prefers paying only for the sessions they use?",
        1,
        "Lara thích trả phí cho từng buổi.",
      ],
      [
        "Who discovered that the other members were a resource?",
        0,
        "Jamie bất ngờ vì nhận được lời khuyên từ các thành viên khác.",
      ],
      [
        "Who wants a younger relative to learn practical skills?",
        3,
        "Nila đưa cháu gái đến để học kỹ năng thực hành.",
      ],
      [
        "Who previously felt uncomfortable using another person's tools?",
        3,
        "Nila lo sẽ làm hỏng dụng cụ mượn từ hàng xóm.",
      ],
      [
        "Who accepts a busier workshop in order to get guidance?",
        0,
        "Jamie đến khi có người hướng dẫn dù buổi đó đông hơn.",
      ],
      [
        "Who needs to make allowances for their transport when carrying objects?",
        2,
        "Eli đổi xe buýt hai lần nên khó mang đồ lớn.",
      ],
    ].map(([prompt, correct, explanation]) => ({
      prompt: String(prompt),
      correct: Number(correct),
      explanation: String(explanation),
      choices: ["Jamie", "Lara", "Eli", "Nila"],
    })),
  }),
  group("reading", "C1", "4", {
    title: "Reading · Part 4",
    instruction: "Match paragraphs 1–7 to the headings. One heading is extra.",
    type: "match",
    source: [
      "Introduction (given): A short bus journey can decide whether someone sees a doctor in person. In one region, a decision about where to place a single stop revealed how difficult it can be to measure the need for a service.",
      ...article.map((text, i) => `Paragraph ${i + 1}\n${text}`),
    ].join("\n\n"),
    questions: article.map((_, i) => ({
      prompt: `Paragraph ${i + 1}`,
      choices: mainHeadings,
      correct: keys[i],
      explanation: headingReasons[i],
    })),
  }),
];

const listeningGroups = [
  ...strictListeningClips.slice(0, 13).map((clip, i) =>
    group("listening", "B1", `1-${i + 1}`, {
      title: `Listening · Part 1 · Recording ${i + 1}/13`,
      instruction: "Listen and choose the correct information.",
      questions: clip.questions,
    }),
  ),
  group("listening", "B2", "2", {
    title: "Listening · Part 2",
    instruction:
      "Listen to four people talking about a repair club. Match each speaker to one statement.",
    type: "match",
    questions: strictListeningClips.slice(13, 17).flatMap((clip) => clip.questions),
  }),
  group("listening", "B2", "3", {
    title: "Listening · Part 3",
    instruction:
      "Listen to the conversation and decide who expresses each opinion. The woman speaks first.",
    questions: strictListeningClips[17].questions,
  }),
  ...strictListeningClips.slice(18).map((clip, i) =>
    group("listening", "C1", `4-${i + 1}`, {
      title: `Listening · Part 4 · Recording ${i + 1}/2`,
      instruction: "Listen to the monologue and answer both questions.",
      questions: clip.questions,
    }),
  ),
];

export const examObjectiveGroups = {
  grammar: coreGroups,
  reading: readingGroups,
  listening: listeningGroups,
};
export const examWriting: OpenTask[] = [
  {
    title: "Part 1 · Join a language exchange",
    limit: "1–5 từ mỗi ô",
    prompt: "You would like to join a local language exchange. Complete the membership form.",
    guide: "",
    phrases: [],
    sample: "",
    fields: [
      { prompt: "What is your first name?", min: 1, max: 5 },
      { prompt: "Which language would you like to practise?", min: 1, max: 5 },
      { prompt: "When can you usually meet?", min: 1, max: 5 },
      { prompt: "Where do you live?", min: 1, max: 5 },
      { prompt: "How did you hear about us?", min: 1, max: 5 },
    ],
  },
  {
    title: "Part 2 · Introduce yourself",
    limit: "20–30 từ",
    prompt:
      "You are joining the language exchange's online group. Introduce yourself and explain why you want to join.",
    guide: "",
    phrases: [],
    sample: "",
    fields: [{ prompt: "Write your introduction.", min: 20, max: 30 }],
  },
  {
    title: "Part 3 · Reply to group members",
    limit: "30–40 từ mỗi ô",
    prompt:
      "You have joined the group chat. Reply to each member and give a reason or relevant detail.",
    guide: "",
    phrases: [],
    sample: "",
    fields: [
      {
        prompt: "Marta: Which kind of activity helps you feel confident when speaking?",
        min: 30,
        max: 40,
      },
      {
        prompt: "Ibrahim: What could the group do for people who can't attend regularly?",
        min: 30,
        max: 40,
      },
      { prompt: "Rosa: Where should we hold our first in-person meeting?", min: 30, max: 40 },
    ],
  },
  {
    title: "Part 4 · Respond to a change in plans",
    limit: "40–50 / 120–150 từ",
    prompt:
      "The organisers have moved the weekly language exchange from Saturday afternoon to a weekday evening. Write to a friend and to the organiser. Explain how you feel about the change and what you think the group should do.",
    guide: "",
    phrases: [],
    sample: "",
    fields: [
      { prompt: "Write an informal email to a friend in the group.", min: 40, max: 50 },
      {
        prompt:
          "Write a formal email to the organiser. Explain one likely effect and propose a practical solution.",
        min: 120,
        max: 150,
      },
    ],
  },
];

const pictures = {
  workshop: {
    path: "images/bike-repair-speaking.webp",
    alt: "Hai người đang làm việc với một chiếc xe đạp trong xưởng sửa xe.",
  },
  group: {
    path: "images/group-study.svg",
    alt: "Một nhóm đang ngồi quanh bàn cùng học trong thư viện.",
  },
};
const speakingParts: OpenTask[] = [
  {
    title: "Part 1 · Your routine",
    limit: "30 giây mỗi câu",
    guide: "",
    phrases: [],
    sample: "",
    prompt:
      "Tell me about an activity you do after work or class.\nDescribe a place in your neighbourhood that you visit often.\nWhat do you usually do when the weather is bad?",
  },
  {
    title: "Part 2 · Learning by doing",
    limit: "45 giây mỗi câu",
    guide: "",
    phrases: [],
    sample: "",
    prompt:
      "Describe what you can see in this picture.\nTell me about a practical skill you have learned.\nWhy do some people prefer to learn by watching someone else?",
    images: [pictures.workshop],
  },
  {
    title: "Part 3 · Two ways to learn",
    limit: "45 giây mỗi câu",
    guide: "",
    phrases: [],
    sample: "",
    prompt:
      "Compare how the people in the two pictures are learning.\nWhat challenges might people face in each setting?\nWhich of these settings would you choose for a task that was new to you, and why?",
    images: [pictures.workshop, pictures.group],
  },
  {
    title: "Part 4 · Sharing resources",
    limit: "60 giây chuẩn bị · 120 giây nói",
    guide: "",
    phrases: [],
    sample: "",
    prompt:
      "1. Describe a time when you lent something to someone or borrowed something yourself.\n2. Why might people prefer to own things that they rarely use?\n3. What could a local community do to make it easier for people to share resources?",
  },
];

export type SpokenItem = {
  task: OpenTask;
  part: number;
  question: number;
  total: number;
  prep: number;
  seconds: number;
};
export const examSpeaking: SpokenItem[] = speakingParts.flatMap((task, index) => {
  const part = index + 1;
  if (part === 4) return [{ task, part, question: 1, total: 1, prep: 60, seconds: 120 }];
  const prompts = task.prompt.split("\n");
  return prompts.map((prompt, i) => ({
    part,
    question: i + 1,
    total: prompts.length,
    prep: 0,
    seconds: part === 1 ? 30 : 45,
    task: { ...task, title: `Speaking · Part ${part} · Question ${i + 1}`, prompt },
  }));
});
