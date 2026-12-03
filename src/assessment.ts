import { levels, objectiveSkills, productiveSkills, type Level, type Question } from "./content";
import { taggedAssessmentGroup } from "./assessment-bank";
import { questionKey } from "./learning-history";

export type ObjectiveSkill = (typeof objectiveSkills)[number];
export type ProductiveSkill = (typeof productiveSkills)[number];
export type Answer = { question: Question; selected: number };
type Tally = { correct: number; total: number };
export type ObjectiveResult = {
  skill: ObjectiveSkill;
  bands: Record<Level, Tally>;
  focus?: { level: Level; kind: string };
};
export type ProductiveResult = {
  skill: ProductiveSkill;
  level: Level;
  task: string;
  evidence: "written" | "recorded" | "notes" | "skipped";
  checklist: string[];
  text?: string;
  selfLevel?: Level;
};
export type Diagnostic = {
  version: 1;
  mode?: "quick" | "full";
  objective: ObjectiveResult[];
  productive: ProductiveResult[];
};

export const assessmentBank = Object.fromEntries(
  objectiveSkills.map((skill) => [
    skill,
    Object.fromEntries(levels.map((level) => [level, taggedAssessmentGroup(skill, level)])),
  ]),
) as Record<ObjectiveSkill, Record<Level, Question[]>>;

const quickIndexes: Record<ObjectiveSkill, number[]> = {
  grammar: [0, 2, 4],
  reading: [1, 2, 4],
  listening: [0, 1, 2],
};

function groupFor(skill: ObjectiveSkill, level: Level, mode: Diagnostic["mode"]) {
  const group = assessmentBank[skill][level];
  return mode === "quick" ? quickIndexes[skill].map((index) => group[index]) : group;
}

export function assessmentQuestions(skill: ObjectiveSkill, mode: Diagnostic["mode"] = "full") {
  return levels.flatMap((level) => groupFor(skill, level, mode));
}

export function summarizeObjective(
  skill: ObjectiveSkill,
  answers: Answer[],
  mode: Diagnostic["mode"] = "full",
): ObjectiveResult {
  const byQuestion = new Map(answers.map((item) => [questionKey(item.question), item.selected]));
  let focus: ObjectiveResult["focus"];
  const bands = {} as Record<Level, Tally>;
  for (const level of levels) {
    const questions = groupFor(skill, level, mode);
    let correct = 0;
    for (const question of questions) {
      if (byQuestion.get(questionKey(question)) === question.correct) correct++;
      else if (!focus) focus = { level, kind: question.kind ?? "Dạng câu còn sai" };
    }
    bands[level] = { correct, total: questions.length };
  }
  return { skill, bands, focus };
}

export function practiceSignal(result: ObjectiveResult): Level | "Pre-B1" | undefined {
  if (levels.some((level) => result.bands[level].total < 6)) return undefined;
  let signal: Level | "Pre-B1" = "Pre-B1";
  for (const level of levels) {
    const { correct, total } = result.bands[level];
    if (correct / total < 0.8) break;
    signal = level;
  }
  return signal;
}

export const descriptors: Record<
  Exclude<ObjectiveSkill, "grammar"> | ProductiveSkill,
  Record<Level, string>
> = {
  reading: {
    B1: "Hiểu văn bản rõ ràng về chủ đề quen thuộc, nhận ra ý chính và thông tin cụ thể.",
    B2: "Đọc tương đối độc lập, theo dõi lập luận và nhận ra quan điểm trong bài viết.",
    C1: "Hiểu văn bản phức tạp và nhận ra thái độ hoặc ý nghĩa không được nêu trực tiếp.",
  },
  listening: {
    B1: "Nắm ý chính và chi tiết thiết yếu khi lời nói rõ ràng, với chủ đề quen thuộc.",
    B2: "Theo dõi ý chính và mạch lập luận trong lời nói tương đối phức tạp.",
    C1: "Theo dõi lời nói kéo dài và nhận ra hàm ý, thái độ khi liên hệ không được nói rõ.",
  },
  writing: {
    B1: "Viết có liên kết về chủ đề quen thuộc, thêm lý do hoặc ví dụ đơn giản.",
    B2: "Viết rõ ràng, có chi tiết và lập luận; điều chỉnh giọng điệu theo người đọc.",
    C1: "Tổ chức văn bản phức tạp, nhấn mạnh điểm chính và kiểm soát sắc thái, văn phong.",
  },
  speaking: {
    B1: "Kể hoặc mô tả chủ đề quen thuộc theo trình tự, đưa ra lý do ngắn gọn.",
    B2: "Nói rõ ràng, phát triển quan điểm, so sánh lựa chọn và giải thích bằng ví dụ.",
    C1: "Trình bày vấn đề phức tạp mạch lạc, tích hợp ý phụ và kết luận phù hợp.",
  },
};

export const rubrics: Record<ProductiveSkill, [string, string][]> = {
  writing: [
    ["Đáp ứng đề", "Mình trả lời đủ yêu cầu, đúng người đọc và mục đích."],
    ["Mạch lạc", "Các ý và đoạn văn có trình tự, từ nối giúp người đọc theo dõi."],
    ["Ngữ pháp", "Cấu trúc phù hợp; lỗi không làm người đọc hiểu sai."],
    ["Từ vựng & văn phong", "Từ ngữ và mức trang trọng phù hợp với bối cảnh."],
    ["Chính tả & dấu câu", "Mình đã soát lỗi chính tả, viết hoa và dấu câu."],
  ],
  speaking: [
    ["Đáp ứng đề", "Mình trả lời đúng trọng tâm và triển khai các ý được hỏi."],
    ["Mạch lạc & lưu loát", "Mình kết nối được các ý; ngập ngừng không làm đứt mạch."],
    ["Ngữ pháp", "Cấu trúc đủ rõ để người nghe hiểu các ý và mối quan hệ."],
    ["Từ vựng", "Mình dùng được từ phù hợp và có thể diễn đạt lại khi bí từ."],
    ["Phát âm dễ hiểu", "Khi nghe lại, âm, trọng âm và ngữ điệu không cản trở việc hiểu."],
  ],
};

export const assessmentSources = {
  aptis: "https://www.britishcouncil.org/exam/aptis",
  cefr: "https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors",
};
