import { RefObject, useEffect, useMemo, useState } from "react";
import { splitIntoLines } from "../../utils/splitIntoLines";

// Must match the CharBox width and margins, and the TextContainer padding.
const CHAR_WIDTH = 18 + 2 * 1;
const PADDING = 1.2 * 16;

// Lays the text out on lines that fit the width of the typing box.
const useTextLines = (text: string, boxRef: RefObject<HTMLDivElement>) => {
  const [boxWidth, setBoxWidth] = useState(0);

  useEffect(() => {
    const handleResize = () => {
      if (boxRef.current) setBoxWidth(boxRef.current.offsetWidth);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [boxRef]);

  const maxChars = Math.floor((boxWidth - 2 * PADDING) / CHAR_WIDTH);
  return useMemo(() => splitIntoLines(text, maxChars), [text, maxChars]);
};

export default useTextLines;
