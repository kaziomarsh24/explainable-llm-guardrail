from pathlib import Path
from typing import List

from langchain_chroma import Chroma
from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain_core.documents import Document as LCDocument
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter

from app.core.config import CHROMA_DIR, settings
from app.schemas.chat import SourceSnippet


class RAGService:
    """Manages document chunking, HuggingFace embeddings, and ChromaDB retrieval."""

    def __init__(self) -> None:
        self._embeddings = None
        self._vectorstore = None
        self._splitter = RecursiveCharacterTextSplitter(
            chunk_size=settings.CHUNK_SIZE,
            chunk_overlap=settings.CHUNK_OVERLAP,
        )

    def _get_vectorstore(self) -> Chroma:
        if self._embeddings is None:
            self._embeddings = HuggingFaceEmbeddings(
                model_name=settings.EMBEDDING_MODEL
            )
        if self._vectorstore is None:
            CHROMA_DIR.mkdir(parents=True, exist_ok=True)
            self._vectorstore = Chroma(
                collection_name="thesis_rag_docs",
                persist_directory=str(CHROMA_DIR),
                embedding_function=self._embeddings,
            )
        return self._vectorstore

    def extract_chunks(self, file_path: Path) -> List[LCDocument]:
        suffix = file_path.suffix.lower()
        if suffix == ".pdf":
            loader = PyPDFLoader(str(file_path))
        else:
            loader = TextLoader(str(file_path), encoding="utf-8")

        docs = loader.load()
        return self._splitter.split_documents(docs)

    def index_chunks(
        self,
        chunks: List[LCDocument],
        doc_id: int,
        filename: str,
        access_level: str,
    ) -> int:
        if not chunks:
            return 0

        for chunk in chunks:
            chunk.metadata["doc_id"] = doc_id
            chunk.metadata["filename"] = filename
            chunk.metadata["access_level"] = access_level

        vectorstore = self._get_vectorstore()
        vectorstore.add_documents(chunks)
        return len(chunks)

    def index_file(
        self, file_path: Path, doc_id: int, filename: str, access_level: str
    ) -> int:
        chunks = self.extract_chunks(file_path)
        return self.index_chunks(chunks, doc_id, filename, access_level)

    def retrieve(
        self, query: str, allow_confidential: bool = False, k: int | None = None
    ) -> List[SourceSnippet]:
        vectorstore = self._get_vectorstore()
        top_k = k or settings.RAG_TOP_K
        search_filter = None if allow_confidential else {"access_level": "public"}

        try:
            results = vectorstore.similarity_search(
                query, k=top_k, filter=search_filter
            )
        except Exception:
            results = []

        return [
            SourceSnippet(
                filename=doc.metadata.get("filename", "unknown"),
                access_level=doc.metadata.get("access_level", "public"),
                content=doc.page_content,
            )
            for doc in results
        ]

    def delete_document(self, doc_id: int) -> None:
        vectorstore = self._get_vectorstore()
        try:
            vectorstore.delete(where={"doc_id": doc_id})
        except Exception:
            pass


rag_service = RAGService()
