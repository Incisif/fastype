import { createAsyncThunk } from "@reduxjs/toolkit";
import { apiFetch } from "../../api/client";

interface FetchError {
  message: string;
}

interface Text {
  difficulty: string;
  content: string;
  language: string;
  title: string;
}
interface TextContent {
  content: string;
  title: string;
}

export const fetchTexts = createAsyncThunk<
  TextContent,
  string | null,
  { rejectValue: FetchError }
>("texts/fetch", async (selectedLevel, { rejectWithValue }) => {
  try {
    const response = await apiFetch("/texte/getAllTexts");
    const texts: Text[] = await response.json();

    let filteredTexts = texts;
    if (selectedLevel) {
      filteredTexts = texts.filter(
        (text) => text.difficulty === selectedLevel
      );
    }

    if (filteredTexts.length === 0) {
      return rejectWithValue({ message: "No texts found" });
    }

    const randomIndex = Math.floor(Math.random() * filteredTexts.length);
    const randomText = {
      content: filteredTexts[randomIndex].content,
      title: filteredTexts[randomIndex].title,
    };

    return randomText;
  } catch (error) {
    return rejectWithValue({ message: (error as Error).message });
  }
});
