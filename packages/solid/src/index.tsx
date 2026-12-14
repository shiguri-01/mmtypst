import type { JSX } from "@solidjs/web";
import { renderMathMLBody } from "mmtypst";
import type { RenderMathMLBodyOptions } from "mmtypst";
import { createMemo, omit } from "solid-js";

export interface MathProps
  extends
    Omit<
      JSX.IntrinsicElements["math"],
      "children" | "innerHTML" | "innerText" | "textContent" | "display"
    >,
    RenderMathMLBodyOptions {
  /** Typst math expression without its surrounding `$` delimiters. */
  source: string;
}

/** Renders a Typst math expression as a native MathML element. */
export function Math(props: MathProps): JSX.Element {
  const mathProps = omit(props, "source", "display", "throwOnError", "symbols");
  const body = createMemo(() =>
    renderMathMLBody(props.source, {
      display: props.display,
      throwOnError: props.throwOnError,
      symbols: props.symbols,
    }),
  );

  /* oxlint-disable solid/no-innerhtml -- renderMathMLBody returns escaped MathML markup. */
  return (
    <math
      {...mathProps}
      xmlns="http://www.w3.org/1998/Math/MathML"
      display={props.display ?? "inline"}
      innerHTML={body()}
    />
  );
  /* oxlint-enable solid/no-innerhtml */
}
