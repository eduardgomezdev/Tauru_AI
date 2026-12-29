import keras 
from keras import layers, ops

class TokenAndPositionEmbedding(layers.Layer):
    def __init__(self, max_len, vocab_size, embed_dim, **kwargs):
        super().__init__(**kwargs)
        self.token = layers.Embedding(vocab_size, embed_dim)
        self.position = layers.Embedding(max_len, embed_dim)

    def call(self, ids):
        positions = ops.arange(ops.shape(ids)[1])
        return self.token(ids) + self.position(positions)

def transformer_block(x, cfg):
    h = layers.LayerNormalization()(x)
    h = layers.MultiHeadAttention(
        num_heads=cfg.num_heads,
        key_dim=cfg.embed_dim // cfg.num_heads,
        dropout=cfg.dropout,
    )(h, h, use_causal_mask=True)
    x = x + layers.Dropout(cfg.dropout)(h)

    h = layers.LayerNormalization()(x)
    h = layers.Dense(cfg.ff_dim, activation="gelu")(h)
    h = layers.Dense(cfg.embed_dim)(h)
    return x + layers.Dropout(cfg.dropout)(h)

def build_model(vocab_size, cfg):
    inputs = keras.Input(shape=(cfg.max_len,), dtype="int32")
    x = TokenAndPositionEmbedding(cfg.max_len, vocab_size, cfg.embed_dim)(inputs)
    for _ in range(cfg.num_layers):
        x = transformer_block(x, cfg)
    x = layers.LayerNormalization()(x)
    outputs = layers.Dense(vocab_size)(x)
    return keras.Model(inputs, outputs, name="tauruai")