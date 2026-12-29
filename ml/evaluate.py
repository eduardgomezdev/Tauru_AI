import json

from ml.config import CONFIG
from ml.generate import TauruAI 

def score(ai, path, title):
    with open(path, encoding="utf-8-sig") as file:
        rows = [json.loads(line) for line in file if line.strip()]

        print(f"\n{title} ({path.name})")
        correct = 0
        for row in rows:
            reply = ai.answer(row["question"])
            if reply == row["answer"].strip():
                correct += 1
            else:
                print(f" WRONG: {row['question']!r} -> {reply!r}")
                print (f" {correct} of {len(rows)} correct")

def main():
    ai = TauruAI()
    score(ai, CONFIG.data_path, "Questions it trained on")
    score(ai, CONFIG.test_path, "Questions it has never seen")

if __name__ == "__main__":
    main()