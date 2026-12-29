"""Train TauruAI on ml/data/qa.jsonl.   Run from tauruai/:  python -m ml.train"""
import json

import keras
import numpy as np

from ml.config import CONFIG
from ml.model import build_model
from ml.tokenizer import END_ID, PAD_ID, CharTokenizer, clean_question, make_prompt

# The settings generate.py needs to rebuild the same model
MODEL_KEYS = ["max_len", "embed_dim", "num_heads", "num_layers", "ff_dim", "dropout"]


def load_pairs(path):
    pairs = []
    with open(path, encoding="utf-8-sig") as file:
        for number, line in enumerate(file, start=1):
            if not line.strip():
                continue
            try:
                item = json.loads(line)
                pairs.append((item["question"], item["answer"].strip()))
            except (json.JSONDecodeError, KeyError) as error:
                raise SystemExit(f"{path.name}, line {number} is not valid: {error!r}")
    if not pairs:
        raise SystemExit(f"No question and answer pairs found in {path}")
    return pairs


def make_arrays(pairs, tokenizer, max_len):
    """x = text, y = the same text shifted by one, weights = which characters count."""
    x = np.full((len(pairs), max_len), PAD_ID, dtype="int32")
    y = np.full((len(pairs), max_len), PAD_ID, dtype="int32")
    weights = np.zeros((len(pairs), max_len), dtype="float32")

    for row, (question, answer) in enumerate(pairs):
        prompt = tokenizer.encode(make_prompt(question))
        ids = prompt + tokenizer.encode(answer) + [END_ID]
        length = len(ids) - 1
        if length > max_len:
            raise SystemExit(f"Too long for max_len={max_len}: {question!r}")
        x[row, :length] = ids[:-1]
        y[row, :length] = ids[1:]
        # Score only the answer and its <end>, not the question
        weights[row, len(prompt) - 1 : length] = 1.0
    return x, y, weights


def main():
    keras.utils.set_random_seed(CONFIG.seed)

    pairs = load_pairs(CONFIG.data_path)
    tokenizer = CharTokenizer.build([make_prompt(q) + a for q, a in pairs])
    x, y, weights = make_arrays(pairs, tokenizer, CONFIG.max_len)
    print(f"{len(pairs)} pairs, {tokenizer.vocab_size} tokens")

    model = build_model(tokenizer.vocab_size, CONFIG)
    model.compile(
        optimizer=keras.optimizers.Adam(CONFIG.learning_rate, clipnorm=1.0),
        loss=keras.losses.SparseCategoricalCrossentropy(from_logits=True),
        weighted_metrics=[keras.metrics.SparseCategoricalAccuracy(name="accuracy")],
    )
    print(f"Model has {model.count_params():,} parameters")
    model.fit(
        x,
        y,
        sample_weight=weights,
        batch_size=CONFIG.batch_size,
        epochs=CONFIG.epochs,
        verbose=2,
    )

    out = CONFIG.artifacts_dir
    out.mkdir(parents=True, exist_ok=True)
    model.save_weights(out / "model.weights.h5")
    tokenizer.save(out / "vocab.json")
    shape = {key: getattr(CONFIG, key) for key in MODEL_KEYS}
    (out / "config.json").write_text(json.dumps(shape, indent=2), encoding="utf-8")
    questions = sorted({clean_question(q) for q, _ in pairs})
    (out / "questions.json").write_text(
        json.dumps(questions, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"Saved to {out}")

if __name__ == "__main__":
    main()