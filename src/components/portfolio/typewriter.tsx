"use client";

import { useEffect, useState } from "react";

const TYPE_MS = 70;
const DELETE_MS = 38;
const HOLD_MS = 1800;
const SWAP_MS = 2600;

/** Types each word, holds it, then deletes it before moving to the next. */
export function Typewriter({ words }: { words: string[] }) {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const word = words[index % words.length];

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (text !== word) {
        const id = setTimeout(() => setText(word), 0);
        return () => clearTimeout(id);
      }
      const id = setTimeout(() => setIndex((i) => i + 1), SWAP_MS);
      return () => clearTimeout(id);
    }

    let id: ReturnType<typeof setTimeout>;
    if (!deleting && text === word) {
      id = setTimeout(() => setDeleting(true), HOLD_MS);
    } else if (deleting && text === "") {
      id = setTimeout(() => {
        setDeleting(false);
        setIndex((i) => i + 1);
      }, 0);
    } else {
      id = setTimeout(
        () => setText(deleting ? word.slice(0, text.length - 1) : word.slice(0, text.length + 1)),
        deleting ? DELETE_MS : TYPE_MS,
      );
    }
    return () => clearTimeout(id);
  }, [text, deleting, index, words]);

  return (
    <>
      <span className="sr-only">{words.join(", ")}</span>
      <span aria-hidden="true" className="text-primary">
        {text}
        <span className="typewriter-caret ml-px inline-block w-[2px] translate-y-[2px] self-stretch bg-primary/70" />
      </span>
    </>
  );
}
