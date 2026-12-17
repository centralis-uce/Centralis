"""PoC: hybrid query = PostgreSQL filter (structured) + ChromaDB search (semantic)."""
import os

import chromadb
import psycopg2

DB_CONFIG = {
    "host": os.getenv("POC_DB_HOST", "localhost"),
    "port": int(os.getenv("POC_DB_PORT", "5433")),
    "dbname": "centralis_poc",
    "user": "centralis",
    "password": os.environ["POC_DB_PASSWORD"],
}

DOCUMENTS = [
    (1, "Normalization basics", "Databases", "First, second and third normal form explained."),
    (2, "SQL joins cheat sheet", "Databases", "Inner, left and right joins with examples."),
    (3, "Indexing in PostgreSQL", "Databases", "B-tree indexes and how to speed up queries."),
    (4, "React hooks guide", "Web Programming", "useState, useEffect and custom hooks."),
    (5, "REST vs GraphQL", "Web Programming", "Comparing REST endpoints and GraphQL queries."),
]

QUESTION = "How can I make my database queries faster?"
SUBJECT = "Databases"


def load_postgres(conn) -> None:
    with conn.cursor() as cur:
        cur.execute(
            "CREATE TABLE IF NOT EXISTS documents ("
            "id INT PRIMARY KEY, title TEXT, subject TEXT, content TEXT)"
        )
        cur.execute("TRUNCATE documents")
        cur.executemany("INSERT INTO documents VALUES (%s, %s, %s, %s)", DOCUMENTS)
    conn.commit()


def load_chroma(client):
    collection = client.get_or_create_collection("documents")
    collection.upsert(
        ids=[str(doc[0]) for doc in DOCUMENTS],
        documents=[doc[3] for doc in DOCUMENTS],
        metadatas=[{"doc_id": doc[0], "subject": doc[2]} for doc in DOCUMENTS],
    )
    return collection


def hybrid_search(conn, collection) -> None:
    with conn.cursor() as cur:
        cur.execute("SELECT id FROM documents WHERE subject = %s", (SUBJECT,))
        allowed_ids = [row[0] for row in cur.fetchall()]
    print(f"1) PostgreSQL filter subject='{SUBJECT}' -> ids {allowed_ids}")

    result = collection.query(
        query_texts=[QUESTION],
        n_results=min(2, len(allowed_ids)),
        where={"doc_id": {"$in": allowed_ids}},
    )
    best_ids = [int(doc_id) for doc_id in result["ids"][0]]
    print(f"2) ChromaDB semantic ranking within those ids -> {best_ids}")

    with conn.cursor() as cur:
        cur.execute("SELECT id, title FROM documents WHERE id = ANY(%s)", (best_ids,))
        titles = dict(cur.fetchall())
    print("3) Final answer joined back from PostgreSQL:")
    for doc_id in best_ids:
        print(f"   - [{doc_id}] {titles[doc_id]}")


if __name__ == "__main__":
    connection = psycopg2.connect(**DB_CONFIG)
    load_postgres(connection)
    chroma = chromadb.PersistentClient(path="./chroma_data")
    hybrid_search(connection, load_chroma(chroma))
    connection.close()
