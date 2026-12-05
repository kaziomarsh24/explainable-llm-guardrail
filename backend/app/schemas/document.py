from datetime import datetime
from typing import Literal
from pydantic import BaseModel


class DocumentOut(BaseModel):
    id: int
    filename: str
    access_level: Literal["public", "confidential"]
    chunk_count: int
    file_size_bytes: int
    created_at: datetime

    model_config = {"from_attributes": True}
