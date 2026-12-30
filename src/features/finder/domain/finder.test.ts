import { describe, expect, it } from "vitest";

import { seedServices } from "@/content/services";

import {
  type Answers,
  nextQuestion,
  parseAnswers,
  questions,
  questionsFor,
  recommend,
} from "./finder";

const slugs = (answers: Answers) =>
  recommend(answers, seedServices).map(({ service }) => service.slug);

/** Every way through the questions. */
function walk(answers: Answers = {}): Answers[] {
  const question = nextQuestion(answers);
  if (!question) return [answers];
  return question.options.flatMap(({ value }) => walk({ ...answers, [question.key]: value }));
}

describe("service finder (REQ-025)", () => {
  it("every path ends in one main and two other services, each with its reason", () => {
    const paths = walk();
    expect(paths.length).toBeGreaterThan(20);
    for (const answers of paths) {
      const result = recommend(answers, seedServices);
      expect(result, JSON.stringify(answers)).toHaveLength(3);
      expect(new Set(result.map(({ service }) => service.slug)).size).toBe(3);
      expect(result.every(({ reason }) => reason.length > 10)).toBe(true);
    }
  });

  it("asks only what still matters", () => {
    expect(questionsFor({})).toHaveLength(questions.length);
    expect(nextQuestion({ istek: "cikarma" })).toBeNull();
    expect(nextQuestion({ istek: "uzunluk" })?.key).toBe("tirnak");
    expect(nextQuestion({ istek: "renk", yer: "ayak" })?.key).toBe("sure");
  });

  it.each([
    [{ istek: "renk", yer: "el", tirnak: "saglam", sure: "rahat" }, "kalici-oje"],
    [{ istek: "renk", yer: "el", tirnak: "kirilgan", sure: "rahat" }, "jel-guclendirme"],
    [{ istek: "bakim", yer: "el", tirnak: "saglam", sure: "kisa" }, "ojesiz-bakim-manikuru"],
    [{ istek: "uzunluk", tirnak: "dolgulu" }, "protez-tirnak-dolgu"],
    [{ istek: "desen", tirnak: "saglam", sure: "rahat" }, "el-boyamasi-nail-art"],
    [{ istek: "cikarma" }, "kalici-oje-cikarma-ve-bakim"],
  ] satisfies [Answers, string][])("%o → %s", (answers, main) => {
    expect(slugs(answers)[0]).toBe(main);
  });

  it("a short visit puts long services last", () => {
    expect(slugs({ istek: "desen", tirnak: "saglam", sure: "kisa" })[0]).toBe("krom-ve-sim-efekt");
  });

  it("drops unknown answers and services that are not on the site", () => {
    expect(parseAnswers({ istek: "renk", yer: "burun", baska: "x" })).toEqual({ istek: "renk" });
    expect(recommend({ istek: "cikarma" }, [])).toEqual([]);
  });
});
