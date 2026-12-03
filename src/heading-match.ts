import type { Question } from "./content";

export function isHeadingMatch(question: Question) {
  return question.meta?.aptisPart === "Reading · Part 4";
}

export function headingOwner(
  questions: Question[],
  answers: Record<number, number>,
  choice: number,
  index: number,
) {
  return questions.findIndex(
    (question, position) =>
      position !== index &&
      isHeadingMatch(question) &&
      question.choices[answers[position]] === questions[index].choices[choice],
  );
}

export function firstUnanswered(questions: Question[], answers: Record<number, number>) {
  return questions.findIndex((question, position) => {
    const choice = answers[position];
    return !Number.isInteger(choice) || choice < 0 || choice >= question.choices.length;
  });
}
