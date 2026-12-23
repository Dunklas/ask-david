import { act, renderHook } from "@testing-library/react";
import { useLayoutEffect } from "react";
import { useAnswerProduction } from "../useAnswerProduction";

const pendingAnswer = () => {
  let resolve!: (answer: string) => void;
  const promise = new Promise<string>((resolveAnswer) => {
    resolve = resolveAnswer;
  });
  return { promise, resolve };
};

test("shows loading before starting a new request and ignores stale answers", async () => {
  const firstQuestion = {
    question: "What to eat?",
    options: ["Pizza", "Pasta"],
    authenticMode: false,
  };
  const secondQuestion = { ...firstQuestion, question: "What to drink?" };
  const first = pendingAnswer();
  const stale = pendingAnswer();
  const current = pendingAnswer();
  const producer = {
    produce: vi
      .fn()
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(stale.promise)
      .mockReturnValueOnce(current.promise),
  };
  const onCommit = vi.fn();
  const { result, rerender } = renderHook(
    (question) => {
      const production = useAnswerProduction(question, producer);
      useLayoutEffect(() => {
        onCommit(production.state);
      });
      return production;
    },
    { initialProps: firstQuestion },
  );

  await act(async () => first.resolve("Pizza"));
  expect(result.current).toEqual({ state: "success", answer: "Pizza" });

  onCommit.mockClear();
  rerender(secondQuestion);
  expect(onCommit.mock.calls).toEqual([["loading"]]);
  rerender(firstQuestion);

  await act(async () => stale.resolve("Water"));
  expect(result.current).toEqual({ state: "loading", answer: null });

  await act(async () => current.resolve("Pasta"));
  expect(result.current).toEqual({ state: "success", answer: "Pasta" });
});
