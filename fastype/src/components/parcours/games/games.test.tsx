import "@testing-library/jest-dom";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { GameKind, LESSONS } from "../../../features/parcours/lessons";
import { store } from "../../../store/store";
import BounceGame from "./BounceGame";
import BridgeGame from "./BridgeGame";
import CatGame from "./CatGame";
import { GameProps, phrasesOf } from "./gameInfo";
import MemoryGame from "./MemoryGame";
import RaceGame from "./RaceGame";
import WaveGame from "./WaveGame";
import WindowsGame from "./WindowsGame";

const onEnd = jest.fn();

const play = (Game: (props: GameProps) => JSX.Element, kind: GameKind, text: string) => {
  const lesson = { ...LESSONS.find((l) => l.kind === kind)!, text };
  const { container, unmount } = render(
    <Provider store={store}>
      <MemoryRouter>
        <Game lesson={lesson} onEnd={onEnd} onBack={() => {}} />
      </MemoryRouter>
    </Provider>
  );
  return { container, lesson, unmount };
};

const type = (text: string) => {
  const input = screen.getByRole("textbox");
  for (const value of text) fireEvent.input(input, { target: { value } });
};
const wait = (ms: number) => act(() => jest.advanceTimersByTime(ms));

beforeEach(() => {
  jest.useFakeTimers();
  onEnd.mockClear();
});
afterEach(() => jest.useRealTimers());

describe("Mémoire", () => {
  const shown = (container: HTMLElement) => container.querySelector(".memo .word")?.textContent ?? "";

  test("cache le mot après un moment, sauf en pause", () => {
    const { container } = play(MemoryGame, "memoire", "lune");
    expect(shown(container)).toBe("lune");
    fireEvent.blur(screen.getByRole("textbox"));
    wait(10000);
    expect(shown(container)).toBe("lune");
    fireEvent.focus(screen.getByRole("textbox"));
    wait(10000);
    expect(shown(container)).toBe("••••");
  });

  test("une erreur montre la lettre attendue, et le mot ne compte plus", () => {
    const { container } = play(MemoryGame, "memoire", "lune");
    type("lx");
    expect(shown(container)).toBe("lu••");
    expect(screen.getByRole("status")).toHaveTextContent("Regarde encore");
    type("une");
    wait(1000);
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(onEnd.mock.calls[0][0]).toMatchObject({ accuracy: 80, game: { hit: 0, count: 1, stars: 0 } });
  });

  test("sans erreur, tous les mots comptent", () => {
    const { container } = play(MemoryGame, "memoire", "lune mer");
    for (let i = 0; i < 2; i++) {
      type(shown(container));
      expect(screen.getByRole("status")).toHaveTextContent("Bravo !");
      wait(1000);
    }
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(onEnd.mock.calls[0][0]).toMatchObject({ accuracy: 100, game: { hit: 2, count: 2, stars: 3 } });
  });
});

describe("La course", () => {
  const TEXT = "un petit velo";

  test("taper plus vite que le lièvre fait gagner", () => {
    play(RaceGame, "course", TEXT);
    type(TEXT);
    expect(onEnd.mock.calls[0][0]).toMatchObject({ accuracy: 100, race: { won: true } });
  });

  test("le lièvre attend la première lettre, puis gagne si on traîne", () => {
    const { lesson } = play(RaceGame, "course", TEXT);
    const hareTime = ((TEXT.length * 12) / lesson.goal) * 1000;
    wait(5 * hareTime);
    expect(screen.queryByText("Le lièvre est devant")).toBeNull();
    type(TEXT[0]);
    wait(hareTime + 1000);
    expect(screen.getByText("Le lièvre est devant")).toBeInTheDocument();
    type(TEXT.slice(1));
    expect(onEnd.mock.calls[0][0]).toMatchObject({ race: { won: false } });
  });
});

describe("À pas de chat", () => {
  const word = (container: HTMLElement) => container.querySelector(".target")?.textContent ?? "";
  const typeWords = (container: HTMLElement, count: number) => {
    for (let i = 0; i < count; i++) type(word(container));
  };

  beforeEach(() => localStorage.clear());

  test("le chrono attend la première lettre et s'arrête en pause", () => {
    play(CatGame, "chat", "lune mer");
    wait(5000);
    expect(screen.getByText("40 s")).toBeInTheDocument();
    type("?");
    wait(5000);
    expect(screen.getByText("33 s")).toBeInTheDocument();
    fireEvent.blur(screen.getByRole("textbox"));
    wait(5000);
    expect(screen.getByText("33 s")).toBeInTheDocument();
  });

  test("une faute coûte deux secondes, une seule fois par lettre", () => {
    const { container } = play(CatGame, "chat", "lune mer");
    type("???");
    wait(100);
    expect(screen.getByText("38 s")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Une tuile craque");
    typeWords(container, 1);
    wait(50000);
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(onEnd.mock.calls[0][0]).toMatchObject({ game: { hit: 1, stars: 0, record: 1 } });
    expect(onEnd.mock.calls[0][0].accuracy).toBeLessThan(100);
  });

  test("cinq mots sans faute arrêtent le chat, trois fois au plus", () => {
    const { container } = play(CatGame, "chat", "lune mer");
    typeWords(container, 5);
    expect(screen.getByRole("status")).toHaveTextContent("toilette");
    wait(1500);
    expect(screen.getByText("40 s")).toBeInTheDocument();
    for (let i = 0; i < 5; i++) {
      wait(1000);
      typeWords(container, 5);
      wait(1500);
    }
    wait(36000);
    expect(onEnd).toHaveBeenCalledTimes(1);
    const { game, accuracy, seconds } = onEnd.mock.calls[0][0];
    expect(game).toMatchObject({ hit: 30, stars: 3, record: 30 });
    expect(accuracy).toBe(100);
    expect(seconds).toBeGreaterThan(45);
    expect(seconds).toBeLessThan(47);
  });
});

describe("Avant la vague", () => {
  const word = (container: HTMLElement) => container.querySelector(".shore .word")?.textContent ?? "";

  test("la vague attend la première lettre et s'arrête en pause", () => {
    const { container } = play(WaveGame, "vague", "vélo fenêtre");
    wait(30000);
    expect(word(container)).toBe("vélo");
    type("v");
    wait(1000);
    fireEvent.blur(screen.getByRole("textbox"));
    wait(30000);
    expect(word(container)).toBe("vélo");
    fireEvent.focus(screen.getByRole("textbox"));
    wait(8000);
    expect(screen.getByRole("status")).toHaveTextContent("Emporté");
    expect(word(container)).toBe("fenêtre");
  });

  test("une faute dit quelle touche utiliser et fait avancer la vague une seule fois", () => {
    const { container } = play(WaveGame, "vague", "vélo fenêtre");
    type("veee");
    expect(screen.getByRole("status")).toHaveTextContent("« é » : touche 2. La vague avance !");
    wait(2000);
    expect(screen.getByRole("status")).toHaveTextContent("La vague avance");
    type("élo");
    expect(word(container)).toBe("fenêtre");
    type("fenêtre");
    wait(2500);
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(onEnd.mock.calls[0][0]).toMatchObject({ accuracy: 90, game: { hit: 2, count: 2, stars: 3, castle: 2 } });
  });

  test("un mot emporté coûte un morceau du château", () => {
    play(WaveGame, "vague", "vélo fenêtre");
    type("vélofen");
    wait(20000);
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(onEnd.mock.calls[0][0]).toMatchObject({ accuracy: 100, game: { hit: 1, count: 2, stars: 1, castle: 0 } });
  });

  test("quinze mots, des plus courts aux plus longs", () => {
    const { container } = play(WaveGame, "vague", LESSONS.find((l) => l.kind === "vague")!.text);
    const sizes: number[] = [];
    for (let i = 0; i < 15; i++) {
      sizes.push(word(container).length);
      type(word(container));
    }
    expect(sizes).toEqual([...sizes].sort((a, b) => a - b));
    wait(2500);
    expect(onEnd.mock.calls[0][0]).toMatchObject({ accuracy: 100, game: { hit: 15, count: 15, stars: 3, castle: 15 } });
  });
});

describe("Le pont de bois", () => {
  const word = (container: HTMLElement) => container.querySelector(".sign")?.textContent ?? "";
  const typeWords = (container: HTMLElement, count: number) => {
    for (let i = 0; i < count; i++) type(word(container));
  };

  test("quatorze mots sans faute font traverser au sec", () => {
    const { container } = play(BridgeGame, "pont", "bois loup");
    wait(60000);
    expect(screen.getByText("0 / 14")).toBeInTheDocument();
    typeWords(container, 14);
    expect(word(container)).toContain("Le pont est fini");
    wait(40000);
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(onEnd.mock.calls[0][0]).toMatchObject({ accuracy: 100, game: { hit: 14, count: 14, falls: 0, stars: 3 } });
  });

  test("une faute casse la dernière planche, une seule fois par lettre", () => {
    const { container } = play(BridgeGame, "pont", "bois loup");
    typeWords(container, 3);
    expect(screen.getByText("3 / 14")).toBeInTheDocument();
    type("???");
    expect(screen.getByText("2 / 14")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Crac");
  });

  test("le hérisson vacille, un mot à temps le sauve", () => {
    const { container } = play(BridgeGame, "pont", "bois loup");
    type(word(container)[0]);
    const rest = word(container).slice(1);
    let waited = 0;
    while (!screen.queryByText(/Vite, une planche/) && waited++ < 200) wait(100);
    wait(1000);
    type(rest);
    expect(screen.getByRole("status")).toHaveTextContent("Ouf");
    expect(screen.getByText("1 / 14")).toBeInTheDocument();
  });

  test("trois plongeons arrêtent la partie, pas la pause", () => {
    play(BridgeGame, "pont", "bois loup");
    type("?");
    fireEvent.blur(screen.getByRole("textbox"));
    wait(90000);
    expect(onEnd).not.toHaveBeenCalled();
    fireEvent.focus(screen.getByRole("textbox"));
    wait(90000);
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(onEnd.mock.calls[0][0]).toMatchObject({ game: { hit: 0, falls: 3, stars: 0 } });
  });
});

describe("Les fenêtres du soir", () => {
  const TEXT = LESSONS.find((l) => l.kind === "fenetres")!.text;
  const phrase = (container: HTMLElement) => container.querySelector(".phrase")?.textContent ?? "";

  test("chaque phrase de la leçon a trois mots", () => {
    const phrases = phrasesOf(TEXT);
    expect(phrases.length).toBeGreaterThanOrEqual(7);
    phrases.forEach((text) => expect(text.replace(/ [!?]$/, "").split(" ")).toHaveLength(3));
  });

  test("sept phrases sans faute éclairent tout le village", () => {
    const { container } = play(WindowsGame, "fenetres", TEXT);
    wait(200000);
    expect(screen.getByText("0 / 21")).toBeInTheDocument();
    for (let i = 0; i < 7; i++) type(phrase(container));
    expect(phrase(container)).toContain("Tout est éclairé");
    wait(4000);
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(onEnd.mock.calls[0][0]).toMatchObject({ accuracy: 100, game: { hit: 21, count: 21, stars: 3 } });
  });

  test("le « ! » et l'espace qui le précède vont avec le dernier mot", () => {
    play(WindowsGame, "fenetres", "Il fait froid !");
    type("Il fait froid");
    expect(screen.getByText("2 / 21")).toBeInTheDocument();
    type(" !");
    expect(screen.getByText("3 / 21")).toBeInTheDocument();
  });

  test("une faute éteint une fenêtre, une phrase sans faute la rallume", () => {
    play(WindowsGame, "fenetres", "Le chat dort.");
    type("Le chat ");
    expect(screen.getByText("2 / 21")).toBeInTheDocument();
    type("###");
    expect(screen.getByText("1 / 21")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Une fenêtre s'éteint");
    type("dort.");
    expect(screen.getByText("2 / 21")).toBeInTheDocument();
    type("Le chat dort.");
    expect(screen.getByText("6 / 21")).toBeInTheDocument();
  });

  test("la nuit arrête la partie, mais pas pendant la pause", () => {
    play(WindowsGame, "fenetres", TEXT);
    type("#");
    fireEvent.blur(screen.getByRole("textbox"));
    wait(150000);
    expect(onEnd).not.toHaveBeenCalled();
    fireEvent.focus(screen.getByRole("textbox"));
    wait(150000);
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(onEnd.mock.calls[0][0]).toMatchObject({ game: { hit: 0, stars: 0 } });
  });
});

describe("Les ricochets", () => {
  const word = (container: HTMLElement) => container.querySelector(".lake .word")?.textContent ?? "";
  const TEXT = LESSONS.find((l) => l.kind === "ricochets")!.text;
  const bounce = (container: HTMLElement, count: number) => {
    for (let i = 0; i < count; i++) {
      type(word(container));
      wait(300);
    }
  };

  test("seize mots à temps atteignent l'autre rive du premier coup", () => {
    const { container } = play(BounceGame, "ricochets", TEXT);
    wait(60000);
    expect(screen.getByText("0 / 16")).toBeInTheDocument();
    bounce(container, 16);
    expect(word(container)).toContain("L'autre rive");
    wait(4000);
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(onEnd.mock.calls[0][0]).toMatchObject({ accuracy: 100, game: { hit: 16, count: 16, stars: 3 } });
  });

  test("taper plusieurs mots d'avance ne bloque pas la pierre", () => {
    const { container } = play(BounceGame, "ricochets", TEXT);
    for (let i = 0; i < 16; i++) type(word(container));
    wait(8000);
    expect(onEnd.mock.calls[0][0]).toMatchObject({ game: { hit: 16, stars: 3 } });
  });

  test("avant le lancer, une mauvaise touche ne compte pas", () => {
    const { container } = play(BounceGame, "ricochets", TEXT);
    type("###");
    expect(container.querySelector(".lake .wrong")).toBeNull();
    bounce(container, 16);
    wait(4000);
    expect(onEnd.mock.calls[0][0]).toMatchObject({ accuracy: 100 });
  });

  test("une faute fait retomber la pierre plus tôt", () => {
    const sinking = (mistake: string) => {
      const { container, unmount } = play(BounceGame, "ricochets", "montagne");
      type("m" + mistake);
      let time = 0;
      while (!word(container).includes("rebond") && time < 20000) {
        wait(50);
        time += 50;
      }
      unmount();
      return time;
    };
    expect(sinking("#")).toBeLessThan(sinking("") - 500);
  });

  test("le meilleur des trois lancers compte, et la pause arrête la pierre", () => {
    const { container } = play(BounceGame, "ricochets", TEXT);
    bounce(container, 7);
    fireEvent.blur(screen.getByRole("textbox"));
    wait(60000);
    expect(screen.getByText("7 / 16")).toBeInTheDocument();
    fireEvent.focus(screen.getByRole("textbox"));
    wait(20000);
    expect(screen.getByRole("status")).toHaveTextContent("Pierre 2 sur 3");
    bounce(container, 2);
    wait(20000);
    type(word(container)[0]);
    wait(20000);
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(onEnd.mock.calls[0][0]).toMatchObject({ game: { hit: 7, count: 16, stars: 1 } });
  });
});
