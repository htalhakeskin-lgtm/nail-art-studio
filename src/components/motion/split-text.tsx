import { type CSSProperties, Fragment } from "react";

/**
 * A heading that rises word by word out of its own line. `now`: plays with the page (first
 * screen); otherwise when it scrolls into view. The words stay plain text for readers and robots.
 */
export function SplitText({
  text,
  as: Tag = "h2",
  now = false,
  delay = 0,
  id,
  className,
}: {
  text: string;
  as?: "h1" | "h2" | "p";
  now?: boolean;
  /** ms */
  delay?: number;
  id?: string;
  className?: string;
}) {
  return (
    <Tag id={id} className={className} {...(!now && { "data-reveal": "words" })}>
      {text.split(" ").map((word, index) => (
        <Fragment key={index}>
          {index > 0 && " "}
          <span className="word-line">
            <span
              className="word"
              style={{ "--d": `${String(delay + index * 70)}ms` } as CSSProperties}
            >
              {word}
            </span>
          </span>
        </Fragment>
      ))}
    </Tag>
  );
}
