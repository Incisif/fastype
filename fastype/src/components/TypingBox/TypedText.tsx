import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import { WordWithIndex } from "../../utils/splitIntoLines";
import { CharBox, LineContainer, TextContainer, WordContainer } from "./styles";

interface TypedTextProps {
  lines: WordWithIndex[][];
}

const TypedText: React.FC<TypedTextProps> = ({ lines }) => {
  const { charStatuses, currentCharPosition, translateY } = useSelector(
    (state: RootState) => state.session
  );

  const renderChar = (char: string, index: number) => (
    <CharBox
      key={index}
      $status={
        index === currentCharPosition ? "current" : charStatuses[index] ?? null
      }
      data-charindex={index}
    >
      {char}
    </CharBox>
  );

  return (
    <TextContainer $translateY={translateY}>
      {lines.map((line, lineIndex) => (
        <LineContainer className="line" key={lineIndex}>
          {line.map(({ word, startIndex }, wordIndex) => {
            const isLastWord =
              lineIndex === lines.length - 1 && wordIndex === line.length - 1;
            const chars = isLastWord ? word : `${word} `;
            return (
              <WordContainer key={startIndex}>
                {chars
                  .split("")
                  .map((char, index) => renderChar(char, startIndex + index))}
              </WordContainer>
            );
          })}
        </LineContainer>
      ))}
    </TextContainer>
  );
};

export default TypedText;
