import { renderMathML } from "mmtypst";
import { createMemo, createSignal, Show } from "solid-js";

import styles from "./Playground.module.css";

const examples = [
  { name: "Quadratic", source: "x = (-b plus.minus sqrt(b^2 - 4 a c)) / (2 a)" },
  { name: "Integral", source: "integral_0^infinity e^(-x) dif x = 1" },
  { name: "Matrix", source: "A = mat(1, 2; 3, 4)" },
];

export function Playground() {
  const [source, setSource] = createSignal(examples[0].source);

  const result = createMemo(() => {
    const input = source().trim();

    if (!input) return { mathml: "", error: "" };

    try {
      const body = renderMathML(input, { display: "block", throwOnError: true });
      return {
        mathml: body,
        error: "",
      };
    } catch (error) {
      return {
        mathml: "",
        error: error instanceof Error ? error.message : "Could not render this expression.",
      };
    }
  });

  return (
    <div class={styles.playground}>
      <div class={styles.editor}>
        <textarea
          value={source()}
          onInput={(e) => setSource(e.currentTarget.value)}
          aria-label="Typst expression"
          spellcheck="false"
          autocapitalize="off"
          autocorrect="off"
          class={styles.textarea}
        >
          {examples[0].source}
        </textarea>
        <div class={styles.examples}>
          {/* Buttons are written out statically: with @astrojs/solid-js v8
              hydration, click handlers on buttons rendered through <For>,
              map, or a child component never attach (verified 2026-12-14). */}
          <button
            type="button"
            class={styles.exampleButton}
            aria-pressed={source() === examples[0].source ? "true" : "false"}
            onClick={() => setSource(examples[0].source)}
          >
            {examples[0].name}
          </button>
          <button
            type="button"
            class={styles.exampleButton}
            aria-pressed={source() === examples[1].source ? "true" : "false"}
            onClick={() => setSource(examples[1].source)}
          >
            {examples[1].name}
          </button>
          <button
            type="button"
            class={styles.exampleButton}
            aria-pressed={source() === examples[2].source ? "true" : "false"}
            onClick={() => setSource(examples[2].source)}
          >
            {examples[2].name}
          </button>
        </div>
      </div>
      <div class={styles.preview}>
        <Show when={result().error}>
          <div class={styles.error}>{result().error}</div>
        </Show>
        {/* innerHTML stays outside <Show>: inside it, the preview does not
            update after hydration with @astrojs/solid-js v8 (2026-12-14). */}
        {/* oxlint-disable-next-line solid/no-innerhtml -- renderMathML returns escaped MathML markup. */}
        <div class={styles.math} innerHTML={result().error ? "" : result().mathml} />
      </div>
    </div>
  );
}
