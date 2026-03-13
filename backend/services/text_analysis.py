import re
from collections import Counter

import pandas as pd

STOP_WORDS = {
    "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
    "of", "with", "by", "from", "is", "are", "was", "were", "be", "been",
    "have", "has", "had", "do", "does", "did", "will", "would", "could",
    "should", "may", "might", "shall", "can", "it", "its", "this", "that",
    "we", "our", "us", "i", "my", "me", "they", "their", "there", "these",
    "those", "as", "if", "so", "no", "not", "more", "also", "very", "much",
    "need", "needs", "want", "wants", "get", "got", "use", "used",
}

THEME_KEYWORDS = {
    "cost": ["cost", "expensive", "price", "afford", "cheap", "money", "expenditure", "pay", "bill"],
    "reliability": ["reliable", "reliability", "outage", "blackout", "stable", "supply", "consistent", "power", "electricity"],
    "solar": ["solar", "renewable", "panel", "sun", "photovoltaic", "pv", "clean", "energy"],
    "infrastructure": ["grid", "infrastructure", "network", "transmission", "line", "connection", "generator", "diesel"],
    "training": ["training", "education", "awareness", "learn", "skill", "knowledge", "workshop", "support"],
}


def _tokenize(text: str) -> list[str]:
    text = str(text).lower()
    tokens = re.findall(r"[a-z]+", text)
    return [t for t in tokens if t not in STOP_WORDS and len(t) > 2]


def _analyse_column(series: pd.Series) -> dict:
    all_tokens: list[str] = []
    for val in series.dropna():
        all_tokens.extend(_tokenize(str(val)))

    if not all_tokens:
        return {"top_keywords": [], "word_cloud": {}, "themes": {}, "total_words": 0}

    counter = Counter(all_tokens)
    top_10 = [{"word": word, "count": cnt} for word, cnt in counter.most_common(10)]
    word_cloud = {word: cnt for word, cnt in counter.most_common(50)}

    themes: dict[str, int] = {}
    for theme, keywords in THEME_KEYWORDS.items():
        themes[theme] = sum(counter.get(kw, 0) for kw in keywords)

    return {
        "top_keywords": top_10,
        "word_cloud": word_cloud,
        "themes": themes,
        "total_words": len(all_tokens),
        "unique_words": len(counter),
    }


def get_text_analysis(df: pd.DataFrame) -> dict:
    try:
        result: dict = {}

        if "F1_BiggestProblem" in df.columns:
            result["F1_BiggestProblem"] = _analyse_column(df["F1_BiggestProblem"])
        else:
            result["F1_BiggestProblem"] = {"error": "Column not found"}

        if "F2_DesiredImprovements" in df.columns:
            result["F2_DesiredImprovements"] = _analyse_column(df["F2_DesiredImprovements"])
        else:
            result["F2_DesiredImprovements"] = {"error": "Column not found"}

        # Combined theme summary
        combined_themes: dict[str, int] = {}
        for col_key in ["F1_BiggestProblem", "F2_DesiredImprovements"]:
            if "themes" in result.get(col_key, {}):
                for theme, cnt in result[col_key]["themes"].items():
                    combined_themes[theme] = combined_themes.get(theme, 0) + cnt

        dominant_theme = max(combined_themes, key=combined_themes.get) if combined_themes else "N/A"
        result["combined_themes"] = combined_themes
        result["dominant_theme"] = dominant_theme
        result["interpretation"] = (
            f"Text analysis of open-ended responses reveals that '{dominant_theme}' is the most "
            f"frequently mentioned theme across both question columns. "
            f"Combined theme counts: {combined_themes}."
        )

        return result
    except Exception as exc:
        return {"error": str(exc)}
