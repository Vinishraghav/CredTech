from __future__ import annotations

import os
from pathlib import Path
from typing import Optional

import pandas as pd

from .config import DATA_DIR


def data_path(*parts: str) -> Path:
    path = Path(DATA_DIR).joinpath(*parts)
    path.parent.mkdir(parents=True, exist_ok=True)
    return path


def save_csv(df: pd.DataFrame, *parts: str) -> Path:
    path = data_path(*parts)
    df.to_csv(path, index=False)
    return path


def load_csv(*parts: str) -> Optional[pd.DataFrame]:
    path = data_path(*parts)
    if not path.exists():
        return None
    try:
        return pd.read_csv(path)
    except pd.errors.EmptyDataError:
        return pd.DataFrame()


def save_parquet(df: pd.DataFrame, *parts: str) -> Path:
    path = data_path(*parts)
    df.to_parquet(path, index=False)
    return path


def load_parquet(*parts: str) -> Optional[pd.DataFrame]:
    path = data_path(*parts)
    if not path.exists():
        return None
    return pd.read_parquet(path)


def exists(*parts: str) -> bool:
    return data_path(*parts).exists()


