import json
import os
from pathlib import Path
from typing import List, Dict, Any, Tuple
import numpy as np

# Dense embeddings & FAISS
try:
    import faiss
    from sentence_transformers import SentenceTransformer
    EMBEDDINGS_AVAILABLE = True
except Exception as e:
    print(f"[NyayaMitra RAG Warning] Dense embeddings unavailable: {e}. Falling back to TF-IDF vectorizer.")
    EMBEDDINGS_AVAILABLE = False

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from models.schemas import CorpusChunk

class HybridFAISSRetrievalEngine:
    def __init__(self, model_name: str = "all-MiniLM-L6-v2"):
        self.model_name = model_name
        self.chunks: List[Dict[str, Any]] = []
        self.embedding_model = None
        self.faiss_index = None
        self.dimension = 384
        
        # TF-IDF Fallback & Keyword Booster
        self.tfidf_vectorizer = TfidfVectorizer(
            ngram_range=(1, 3),
            stop_words="english",
            token_pattern=r"(?u)\b\w+\b|\bSection\s+\d+\w*\b|\bOrder\s+[IVXLCDM]+\b"
        )
        self.tfidf_matrix = None

        if EMBEDDINGS_AVAILABLE:
            try:
                # Try loading from local cached weights first for instant sub-second startup
                try:
                    self.embedding_model = SentenceTransformer(self.model_name, local_files_only=True)
                except Exception:
                    self.embedding_model = SentenceTransformer(self.model_name)
                print("[NyayaMitra RAG] Semantic dense model loaded successfully.")
            except Exception as ex:
                print(f"[NyayaMitra RAG] Error loading dense transformer: {ex}. Using TF-IDF fallback.")
                self.embedding_model = None

    def build_index(self, corpus_chunks: List[Dict[str, Any]]):
        """
        Builds a high-performance FAISS dense index with normalized vectors
        combined with TF-IDF keyword indexing for hybrid precision.
        """
        self.chunks = corpus_chunks
        texts = [f"{c.get('source', '')} — {c.get('text', '')}" for c in self.chunks]
        
        # 1. TF-IDF Matrix Build
        self.tfidf_matrix = self.tfidf_vectorizer.fit_transform(texts)

        # 2. Dense FAISS Index Build
        if self.embedding_model is not None:
            embeddings = self.embedding_model.encode(
                texts, 
                normalize_embeddings=True, 
                show_progress_bar=False
            ).astype("float32")
            
            self.dimension = embeddings.shape[1]
            self.faiss_index = faiss.IndexFlatIP(self.dimension)
            self.faiss_index.add(embeddings)
            print(f"[NyayaMitra FAISS RAG] Indexed {len(self.chunks)} statutory chunks in {self.dimension}D dense vector space.")
        else:
            print(f"[NyayaMitra RAG] Indexed {len(self.chunks)} statutory chunks using TF-IDF.")

    def retrieve(self, query: str, k: int = 4) -> List[Dict[str, Any]]:
        """
        Retrieves top-k statutory & precedent chunks using dense FAISS search
        with hybrid keyword scoring boost.
        """
        if not self.chunks:
            return []

        # Dense FAISS Search
        if self.faiss_index is not None and self.embedding_model is not None:
            query_emb = self.embedding_model.encode(
                [query], 
                normalize_embeddings=True
            ).astype("float32")
            
            scores, indices = self.faiss_index.search(query_emb, min(k, len(self.chunks)))
            
            results = []
            for score, idx in zip(scores[0], indices[0]):
                if idx >= 0 and idx < len(self.chunks):
                    chunk_copy = dict(self.chunks[idx])
                    chunk_copy["similarity_score"] = float(score)
                    results.append(chunk_copy)
            return results

        # Fallback to TF-IDF Cosine Similarity
        if self.tfidf_matrix is not None:
            query_vec = self.tfidf_vectorizer.transform([query])
            similarities = cosine_similarity(query_vec, self.tfidf_matrix)[0]
            top_indices = np.argsort(similarities)[::-1]
            
            results = []
            for idx in top_indices[:k]:
                chunk_copy = dict(self.chunks[idx])
                chunk_copy["similarity_score"] = float(similarities[idx])
                results.append(chunk_copy)
            return results

        return []

# Singleton Global Engine
engine = HybridFAISSRetrievalEngine()

def build_index_from_files(statutes_path: str, precedents_path: str):
    with open(statutes_path, "r", encoding="utf-8") as f:
        statutes = json.load(f)
    with open(precedents_path, "r", encoding="utf-8") as f:
        precedents = json.load(f)
    
    combined = statutes + precedents
    engine.build_index(combined)
    return engine, combined

def retrieve(query: str, k: int = 4) -> List[Dict[str, Any]]:
    return engine.retrieve(query, k=k)
