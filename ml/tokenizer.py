import json
from pathlib import Path

SPECIALS = ["<pad>", "<unk>", "<end>"]
PAD_ID, UNK_ID, END_ID = 0, 1, 2

def clean_question(question: str) -> str:
    """Make 'What is TauruAI?' and 'what is  tauruai' look the same."""
    return " ".join(question.lower().split()).rstrip("?!. ")

def make_prompt(question: str) -> str:
    """The exact text the model sees before it starts answering."""
    return f"Q: {clean_question(question)}\nA: "

class CharTokenizer:
    def __init__(self, chars):
        self.tokens = SPECIALS + list(chars)
        self.ids = {token: i for i, token in enumerate(self.tokens)}

    @classmethod
    def build(cls, texts):
        return cls(sorted(set("".join(texts))))

    @property
    def vocab_size(self):
        return len(self.tokens)

    def encode(self, text):
        return [self.ids.get(char, UNK_ID) for char in text]

    def decode(self, ids):
        return "".join(self.tokens[i] for i in ids)

    def save(self, path):
        chars = self.tokens[len(SPECIALS):]
        Path(path).write_text(json.dumps(chars, ensure_ascii=False), encoding="utf-8")

    @classmethod
    def load(cls, path):
        return cls(json.loads(Path(path).read_text(encoding="utf-8")))