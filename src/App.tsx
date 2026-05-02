import React, { useState, KeyboardEvent } from "react";
import { Search, FileText, Loader2, BookOpen, AlertCircle } from "lucide-react";

// --- Interfaces ---
interface DocumentMetadata {
  source: string;
}

interface SearchResult {
  text: string;
  metadata: DocumentMetadata;
}

function App() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState(""); // Stores the streaming AI text
  const [sources, setSources] = useState<SearchResult[]>([]); // Stores the PDF references
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setAnswer(""); // Clear previous
    setSources([]);

    try {
      const response = await fetch("http://localhost:8080/api/search/stream", {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: query,
      });

      if (!response.ok) throw new Error("Failed to connect");

      // --- Handling Sources (from Header) ---
      const sourcesHeader = response.headers.get("X-Sources");
      if (sourcesHeader) {
        setSources(
          sourcesHeader
            .split(", ")
            .map((s) => ({ text: "", metadata: { source: s } })),
        );
      }

      // --- Handling the Stream ---
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) return;

      let finished = false;
      while (!finished) {
        const { value, done } = await reader.read();
        finished = done;

        if (value) {
          // 1. Get the raw chunk (e.g., "data:Hello\n\ndata: world\n\n")
          const rawChunk = decoder.decode(value, { stream: true });

          // 2. Clean the SSE format:
          // We split by newlines, find lines starting with 'data:', and remove the 'data:' prefix
          const cleanedText = rawChunk
            .split("\n")
            .filter((line) => line.startsWith("data:"))
            .map((line) => line.replace(/^data:/, ""))
            .join(""); // Note: no extra space here, Llama usually provides its own spaces

          // 3. Update state
          setAnswer((prev) => prev + cleanedText);
        }
      }
    } catch (err) {
      setError("Connection error. Ensure Spring Boot and Ollama are running.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* --- Header --- */}
      <header className="bg-emerald-600 text-white py-6 shadow-md">
        <div className="max-w-5xl mx-auto px-4 flex items-center gap-3">
          <BookOpen size={32} />
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Call Advisor Assistant
            </h1>
            <p className="text-emerald-100 text-sm">
              Local Intelligence for Customer Support
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* --- Search Box --- */}
        <div className="relative group mb-8">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-500 transition-colors">
            <Search size={20} />
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question about the manuals..."
            className="w-full pl-12 pr-32 py-4 bg-white border border-slate-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-lg transition-all"
          />
          <button
            onClick={handleSearch}
            disabled={loading}
            className="absolute right-2 top-2 bottom-2 bg-emerald-600 hover:bg-emerald-700 text-white px-6 rounded-lg font-semibold flex items-center gap-2 transition-colors disabled:bg-slate-300"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={18} />
            ) : (
              "Ask Question"
            )}
          </button>
        </div>

        {/* --- Error Display --- */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-8 flex gap-3 items-center text-red-700">
            <AlertCircle size={20} />
            <p>{error}</p>
          </div>
        )}

        {/* --- Results Section --- */}
        {(answer || sources.length > 0) && (
          <div className="space-y-8 animate-in fade-in duration-500">
            {/* 1. AI GENERATED STREAMING ANSWER */}
            <section>
              <h2 className="flex items-center gap-2 text-slate-500 font-bold uppercase tracking-wider text-xs mb-3">
                <div
                  className={`w-2 h-2 rounded-full ${loading ? "animate-pulse bg-emerald-500" : "bg-blue-500"}`}
                ></div>
                Advisor Summary (Streaming Live)
              </h2>
              <div className="bg-white border border-blue-100 rounded-2xl p-6 shadow-sm border-l-8 border-l-blue-600">
                <p className="text-lg leading-relaxed text-slate-800 whitespace-pre-wrap">
                  {answer || (loading && "Thinking...")}
                </p>
              </div>
            </section>

            {/* 2. SOURCE DOCUMENTS */}
            {sources.length > 0 && (
              <section>
                <h2 className="text-slate-500 font-bold uppercase tracking-wider text-xs mb-3 flex items-center gap-2">
                  <FileText size={14} /> Referenced Manuals
                </h2>
                <div className="flex flex-wrap gap-2">
                  {sources.map((src, idx) => (
                    <span
                      key={idx}
                      className="bg-slate-200 text-slate-700 px-3 py-1 rounded-full text-xs font-semibold"
                    >
                      {src.metadata.source}
                    </span>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* --- Empty State --- */}
        {!answer && !loading && (
          <div className="text-center py-20 opacity-40">
            <div className="bg-slate-200 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search size={32} />
            </div>
            <p className="text-lg font-medium">
              Ready to assist. Ask a question above.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
