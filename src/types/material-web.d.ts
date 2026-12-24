import type * as React from "react";

/**
 * Typings for the @material/web custom elements used in this project.
 */
declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "md-linear-progress": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      > & {
        indeterminate?: boolean;
        value?: number;
        buffer?: number;
        "four-color"?: boolean;
      };
    }
  }
}
