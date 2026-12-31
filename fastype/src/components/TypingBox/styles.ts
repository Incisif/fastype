import styled from "styled-components";
import { device } from "../../styles/breakpoints";

interface CharBoxProps {
  $status: string | null;
}
interface TextContainerProps {
  $translateY: number;
}
interface SlideButtonProps {
  $backgroundColor?: string;
}

export const TypingBoxWrapper = styled.div`
  position: relative;
  width: 80%;
`;
export const TypingBoxContainer = styled.div`
  position: relative;
  z-index: 2;
  font-family: var(--font-family);
  font-size: 1.5rem;
  display: flex;
  flex-wrap: wrap;
  height: 310px;
  background-color: var(--card-background-color);
  box-shadow: var(--shadow-card);
  margin: 4rem 0 2rem;
  overflow: hidden;
  outline: none;
  border-radius: 15px;
`;
export const SlideButton = styled.button<SlideButtonProps>`
  position: absolute;
  top: 1rem;
  z-index: 1;
  display: flex;
  justify-content: center;
  width: 50px;
  height: 65px;
  border-radius: 10px 10px 0px 0;
  background-color: ${(props) =>
    props.$backgroundColor ?? "var(--light-grey-color)"};
  color: var(--white-color);
  font-size: 1.5rem;
  box-shadow: var(--shadow-tab);
  cursor: pointer;
  transform: translateX(0);
  transition: transform 0.3s ease, background-color 0.3s ease, width 0.3s ease;
  @media ${device.sm} {
    top: 1.4rem;
    font-size: 1.2rem;
  }
`;
export const SlideButtonIconContainer = styled.div`
  right: 0;
  top: 0;
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
`;
export const NextButton = styled(SlideButton)`
  right: 8rem;
  &:hover {
    background-color: var(--grey-color);
    transform: translatey(-5px);
  }
  @media ${device.sm} {
    right: 130px;
  }
`;
export const RedoButton = styled(SlideButton)`
  right: 4.5rem;
  &:hover {
    background-color: var(--grey-color);
    transform: translatey(-5px);
  }
`;
export const SelectedLevelButton = styled(SlideButton)`
  right: 1rem;
  img {
    width: 50px;
    height: 50px;
    @media ${device.sm} {
      width: 40px;
      height: 40px;
    }
  }
  &:hover {
    transform: translatey(-5px);
    filter: brightness(0.8);
  }
`;
export const TextContainer = styled.div<TextContainerProps>`
  width: 100%;
  transform: translateY(-${(props) => props.$translateY}px);
  transition: transform 0.3s ease;
  padding: 1.2rem;
`;

export const LineContainer = styled.span`
  display: flex;
  margin-bottom: 1.5rem;
`;
export const WordContainer = styled.div`
  display: flex;
  height: 25px;
`;

export const CharBox = styled.div<CharBoxProps>`
  display: flex;
  width: 18px;
  margin: 0 1px;
  text-align: center;
  align-items: center;
  justify-content: center;
  border-radius: 2px;
  height: 25px;
  background-color: ${(props) => {
    switch (props.$status) {
      case "current":
        return "var(--char-current-color)";
      case "correct":
        return "var(--char-correct-color)";
      case "incorrect":
        return "var(--char-incorrect-color)";
      default:
        return "";
    }
  }};
`;
