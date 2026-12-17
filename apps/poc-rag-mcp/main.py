from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="Centralis RAG & Runtime MCP PoC (CENT-36)", version="1.0.0")

VECTOR_CHUNKS = [
    {
        "chunk_id": "chk_101",
        "user_id": "student_alex@uce.edu.ec",
        "doc_title": "Software_Architecture_Syllabus_2026.pdf",
        "page": 4,
        "text": "Centralis enforces multi-tenant isolation via PostgreSQL RLS and ChromaDB metadata filters."
    },
    {
        "chunk_id": "chk_202",
        "user_id": "other_student@uce.edu.ec",
        "doc_title": "Private_Notes.pdf",
        "page": 1,
        "text": "Confidential private study notes belonging to another tenant."
    }
]

class RagQueryRequest(BaseModel):
    user_id: str = Field(..., examples=["student_alex@uce.edu.ec"])
    question: str = Field(..., examples=["How is tenant isolation enforced?"])

class McpRpcRequest(BaseModel):
    jsonrpc: str = "2.0"
    id: int = 1
    method: str
    params: dict = {}

@app.post("/api/v1/rag/query")
def query_grounded_rag(payload: RagQueryRequest):
    if not payload.user_id.endswith("@uce.edu.ec"):
        raise HTTPException(status_code=403, detail="Institutional @uce.edu.ec identity required.")

    tenant_chunks = [c for c in VECTOR_CHUNKS if c["user_id"] == payload.user_id]
    if not tenant_chunks:
        return {"answer": "No indexed documents found for this student.", "citations": []}

    top_chunk = tenant_chunks[0]
    return {
        "answer": f"Grounded Answer: {top_chunk['text']}",
        "citations": [
            {
                "document": top_chunk["doc_title"],
                "page_number": top_chunk["page"],
                "chunk_id": top_chunk["chunk_id"]
            }
        ]
    }

@app.get("/mcp/v1/tools")
def list_mcp_tools():
    return {
        "jsonrpc": "2.0",
        "tools": [
            {
                "name": "google_calendar_schedule",
                "description": "Schedules a FICA exam study block into the student's Google Calendar.",
                "inputSchema": {"type": "object", "properties": {"subject": {"type": "string"}, "date": {"type": "string"}}}
            },
            {
                "name": "email_study_summary",
                "description": "Sends a formatted study summary strictly to an @uce.edu.ec address.",
                "inputSchema": {"type": "object", "properties": {"recipient": {"type": "string"}}}
            }
        ]
    }

@app.post("/mcp/v1/call")
def execute_mcp_tool(rpc: McpRpcRequest):
    if rpc.method == "google_calendar_schedule":
        subject = rpc.params.get("subject", "Software Architecture")
        date = rpc.params.get("date", "2026-12-03")
        return {
            "jsonrpc": "2.0",
            "id": rpc.id,
            "result": {"status": "scheduled", "event": f"Centralis Study Session: {subject}", "date": date}
        }
    raise HTTPException(status_code=400, detail=f"Unsupported MCP tool method: {rpc.method}")