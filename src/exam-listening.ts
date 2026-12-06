import { q } from "./content";
import type { Clip } from "./assessment-bank";

export const dialogueLines = {
  "b2-dialogue": [
    [
      "slt",
      "Eva: I thought the new staff should have training after work, so we would not interrupt the day.",
    ],
    [
      "rms",
      "Tom: I would rather put it in working hours. People with caring duties cannot always stay late.",
    ],
    [
      "slt",
      "Eva: That is a fair point. I have changed my mind about the time, but I still want the first session to be in person.",
    ],
    [
      "rms",
      "Tom: So do I. It will be easier to show everyone how the equipment works. We can offer an online refresher later.",
    ],
  ],
  "c1-dialogue": [
    [
      "rms",
      "Leo: Judging the new bus route by ticket sales alone is tempting, but some of its value lies in journeys people would not otherwise make.",
    ],
    [
      "slt",
      "Maya: I agree about that limitation. What worries me more is the comparison. Last winter, the older route was disrupted, so the increase may look larger than it really is.",
    ],
    [
      "rms",
      "Leo: Fair enough. Even with a better comparison, though, I would not set a permanent schedule just yet.",
    ],
    [
      "slt",
      "Maya: Neither would I. Let us collect another season of data, including information from passengers who use the service only occasionally.",
    ],
  ],
} as const;

export const dialogueIntroductions: Record<keyof typeof dialogueLines, string> = {
  "b2-dialogue": "You will hear Eva and Tom. Eva speaks first.",
  "c1-dialogue": "You will hear Leo and Maya. Leo speaks first.",
};

function dialogue(
  id: keyof typeof dialogueLines,
  keywords: string[],
  questions: Clip["questions"],
): Clip {
  return {
    id,
    keywords,
    transcript: [dialogueIntroductions[id], ...dialogueLines[id].map(([, text]) => text)].join("\n\n"),
    questions: questions.map((question) => ({ ...question, audioId: id })),
  };
}

export const dialogues = [
  dialogue(
    "b2-dialogue",
    ["put it in working hours", "changed my mind", "in person"],
    [
      q(
        "Who first argues that training should take place during working hours?",
        "Eva",
        "Tom",
        "Both at the same time",
        1,
        "Tom nêu khó khăn của người có trách nhiệm chăm sóc sau giờ làm.",
        undefined,
        "Listening · Nhận diện người nói",
      ),
      q(
        "Who now supports an in-person first session?",
        "Only Eva",
        "Only Tom",
        "Both speakers",
        2,
        "Eva vẫn muốn buổi đầu trực tiếp; ‘So do I’ cho biết Tom đồng ý.",
        undefined,
        "Listening · Ghép quan điểm",
      ),
      q(
        "What does Eva change her mind about?",
        "The time of the training",
        "The equipment for the session",
        "The need for any training",
        0,
        "Eva đổi ý về thời gian, không đổi quan điểm về buổi đầu trực tiếp.",
        undefined,
        "Listening · Tín hiệu đổi ý",
      ),
    ],
  ),
  dialogue(
    "c1-dialogue",
    ["ticket sales alone", "older route was disrupted", "another season of data"],
    [
      q(
        "Who first questions whether sales figures capture the route’s value?",
        "Leo",
        "Maya",
        "Neither speaker",
        0,
        "Leo phân biệt doanh số vé với những chuyến đi chỉ phát sinh nhờ tuyến mới.",
        undefined,
        "Listening · Ghép quan điểm",
      ),
      q(
        "Why does Maya refer to the disruption last winter?",
        "To blame passengers for taking fewer journeys",
        "To point out a possible bias in the comparison",
        "To argue that winter services are not needed",
        1,
        "Tuyến cũ bị gián đoạn làm mức nền thấp; mức tăng có thể bị phóng đại.",
        undefined,
        "Listening · Suy luận",
      ),
      q(
        "Which decision do both speakers support?",
        "Introduce a permanent schedule immediately",
        "Stop collecting information from occasional passengers",
        "Wait before settling the permanent schedule",
        2,
        "Leo chưa muốn cố định lịch; Maya đồng tình bằng ‘Neither would I’.",
        undefined,
        "Listening · Ghép quan điểm",
      ),
    ],
  ),
];
