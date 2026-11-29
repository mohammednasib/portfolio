import { Fragment } from "react";

/* Splits text into words → letters so each letter can animate in on a stagger.
   Screen readers get the plain text via aria-label; the letters are hidden from them. */
export default function SplitText({ text, as: Tag = "span", className = "", startDelay = 0, step = 0.028, ...rest }) {
  let index = 0;
  const lines = Array.isArray(text) ? text : [text];
  return (
    <Tag className={`split ${className}`} aria-label={lines.join(" ")} {...rest}>
      {lines.map((line, li) => (
        <span className="split-line" aria-hidden="true" key={li}>
          {line.split(" ").map((word, wi, words) => (
            <Fragment key={wi}>
              <span className="split-word">
                {[...word].map((char) => {
                  const delay = startDelay + index * step;
                  index += 1;
                  return <span className="split-char" style={{ "--cd": `${delay.toFixed(3)}s` }} key={index}>{char}</span>;
                })}
              </span>
              {/* Space sits outside the inline-block, where it can't be collapsed. */}
              {wi < words.length - 1 && " "}
            </Fragment>
          ))}
        </span>
      ))}
    </Tag>
  );
}
