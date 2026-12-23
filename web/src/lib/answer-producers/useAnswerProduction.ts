import { useEffect, useState } from "react";
import type { AnswerProducer } from "./AnswerProducer";
import type { AnswerProduction } from "./types";

const loading: AnswerProduction = { state: "loading", answer: null };

export const useAnswerProduction = (
  questionContext: QuestionContext,
  producer: AnswerProducer,
) => {
  const [request, setRequest] = useState({ questionContext, producer });
  const [production, setProduction] = useState<AnswerProduction>(loading);

  if (
    request.questionContext !== questionContext ||
    request.producer !== producer
  ) {
    setRequest({ questionContext, producer });
    setProduction(loading);
  }

  useEffect(() => {
    let cancelled = false;

    producer
      .produce(questionContext)
      .then((answer) => {
        if (cancelled) {
          return;
        }

        setProduction({ state: "success", answer });
      })
      .catch(() => {
        if (cancelled) {
          return;
        }

        setProduction({ state: "error", answer: null });
      });

    return () => {
      cancelled = true;
    };
  }, [producer, questionContext]);

  return production;
};
