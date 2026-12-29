"""Answer questions with the trained model.   Run from tauruai/:  python -m ml.generate"""
import json
import math
import threading
from collections import Counter
from dataclasses import replace

import numpy as np

from ml.config import CONFIG
from ml.model import build_model
from ml.tokenizer import END_ID, CharTokenizer, clean_question, make_prompt

# Common words that say little about what is being asked
STOPWORDS = set(
    "a an the is are am do does did you your i me my can could what which how who "
    "to of with and it on in please tell about".split()
)


def pieces(text):
    """Cut the important words into 3-letter pieces, so small typos still match."""
    words = "".join(c if c.isalnum() else " " for c in text.lower()).split()
    words = [w for w in words if w not in STOPWORDS] or words
    return [f" {w} "[i : i + 3] for w in words for i in range(len(w))]


class Matcher:
    """Finds the known question most similar to a new one (TF-IDF, cosine similarity)."""

    def __init__(self, questions):
        self.questions = questions
        counts = Counter(p for q in questions for p in set(pieces(q)))
        total = len(questions)
        # Rare pieces weigh more than common ones
        self.weights = {p: math.log((1 + total) / (1 + n)) + 1 for p, n in counts.items()}
        self.unseen_weight = math.log(1 + total) + 1
        self.vectors = [self.vector(q) for q in questions]

    def vector(self, text):
        values = {
            p: n * self.weights.get(p, self.unseen_weight)
            for p, n in Counter(pieces(text)).items()
        }
        length = math.sqrt(sum(v * v for v in values.values())) or 1.0
        return {p: v / length for p, v in values.items()}

    def closest(self, question):
        """Return (most similar known question, similarity from 0 to 1)."""
        cleaned = clean_question(question)
        if cleaned in self.questions:
            return cleaned, 1.0
        query = self.vector(cleaned)
        scores = [
            sum(value * known.get(p, 0.0) for p, value in query.items())
            for known in self.vectors
        ]
        best = max(range(len(scores)), key=scores.__getitem__)
        return self.questions[best], scores[best]


class TauruAI:
    def __init__(self):
        folder = CONFIG.artifacts_dir
        if not (folder / "model.weights.h5").exists():
            raise SystemExit("No trained model found. Run first:  python -m ml.train")

        # Rebuild the model with the shape it was trained with
        shape = json.loads((folder / "config.json").read_text(encoding="utf-8"))
        self.config = replace(CONFIG, **shape)
        self.tokenizer = CharTokenizer.load(folder / "vocab.json")
        self.model = build_model(self.tokenizer.vocab_size, self.config)
        self.model.load_weights(folder / "model.weights.h5")

        questions = json.loads((folder / "questions.json").read_text(encoding="utf-8"))
        self.matcher = Matcher(questions)
        self.lock = threading.Lock()  # the model writes one answer at a time

    def generate(self, question):
        """The model writes an answer, one character at a time."""
        ids = self.tokenizer.encode(make_prompt(question))
        start = len(ids)
        window = np.zeros((1, self.config.max_len), dtype="int32")
        window[0, :start] = ids

        while len(ids) < self.config.max_len:
            scores = self.model.predict_on_batch(window)
            next_id = int(np.argmax(scores[0, len(ids) - 1]))  # most likely character
            if next_id == END_ID:
                break
            window[0, len(ids)] = next_id
            ids.append(next_id)
        return self.tokenizer.decode(ids[start:])

    def answer(self, question):
        known, similarity = self.matcher.closest(question)
        if similarity < self.config.min_similarity:
            return self.config.fallback
        with self.lock:
            return self.generate(known)


def main():
    ai = TauruAI()
    print("Ask TauruAI something (Ctrl+C to quit)")
    while True:
        try:
            question = input("You: ")
        except (EOFError, KeyboardInterrupt):
            print()
            break
        known, similarity = ai.matcher.closest(question)
        print(f"TauruAI: {ai.answer(question)}")
        print(f"   (closest known question: {known!r}, similarity {similarity:.2f})")


if __name__ == "__main__":
    main()