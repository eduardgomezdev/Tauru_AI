from dataclasses import dataclass
from pathlib import Path

ML_DIR = Path(__file__).resolve().parent

@dataclass(frozen=True)
class Config:
    # Model Shape
    max_len: int = 256
    embed_dim: int = 128
    num_heads: int = 4
    num_layers: int = 4 
    ff_dim: int = 512
    dropout: float = 0.0
    # Training
    batch_size: int = 16
    epochs: int = 100 
    learning_rate: float = 1e-3
    seed: int = 42
    # Answering 
    min_similarity: float = 0.45
    fallback: str = "I'm sorry, I don't have an answer for that. Please try rephrasing your question or ask something else."
    # Files 
    data_path: Path = ML_DIR / "data" / "qa.jsonl"
    test_path: Path = ML_DIR / "data" / "test.jsonl"
    artifacts_dir: Path = ML_DIR / "artifacts"

CONFIG = Config()