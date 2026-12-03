import { useState, useEffect, useCallback } from "react";

// ═══════════════════════════════════════
// TYPES
// ═══════════════════════════════════════

interface Paper {
  title: string;
  abstract: string;
  published: string;
  id: string;
  authors: string[];
  categories: string[];
}

type StatusType = "idle" | "loading" | "success" | "error";

// ═══════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════

const CATEGORIES = [
  "astro-ph.CO",
  "astro-ph.EP",
  "astro-ph.GA",
  "astro-ph.HE",
  "astro-ph.IM",
  "astro-ph.SR",
];

const CATEGORY_NAMES: Record<string, string> = {
  all: "All Astrophysics",
  "astro-ph.CO": "Cosmology & Nongalactic Astrophysics",
  "astro-ph.EP": "Earth & Planetary Astrophysics",
  "astro-ph.GA": "Astrophysics of Galaxies",
  "astro-ph.HE": "High Energy Astrophysical Phenomena",
  "astro-ph.IM": "Instrumentation & Methods",
  "astro-ph.SR": "Solar & Stellar Astrophysics",
};

const CATEGORY_SHORT: Record<string, string> = {
  "astro-ph.CO": "Cosmology",
  "astro-ph.EP": "Planetary",
  "astro-ph.GA": "Galaxies",
  "astro-ph.HE": "High Energy",
  "astro-ph.IM": "Instrumentation",
  "astro-ph.SR": "Solar & Stellar",
};

// ═══════════════════════════════════════
// UTILITIES
// ═══════════════════════════════════════

function getLocalDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr + "T12:00:00").toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatDateShort(dateStr: string): string {
  return new Date(dateStr + "T12:00:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getCategoryLabel(cats: string[]): string {
  if (!cats || cats.length === 0) return "astro-ph";
  const astroCat = cats.find((c) => c.startsWith("astro-ph")) || cats[0];
  return CATEGORY_SHORT[astroCat] || astroCat;
}

// ═══════════════════════════════════════
// COMPONENTS
// ═══════════════════════════════════════

function Masthead({ date }: { date: string }) {
  return (
    <header className="bg-ink text-white sticky top-0 z-50 shadow-[0_2px_20px_rgba(0,0,0,0.15)]">
      <div className="max-w-[1400px] mx-auto px-4 md:px-10 py-3 md:py-5 flex items-center justify-between">
        <div className="flex items-baseline gap-2">
          <h1 className="font-serif text-[clamp(22px,3vw,32px)] font-black tracking-tight">
            arXiv{" "}
            <span className="font-normal opacity-70">Daily</span>
          </h1>
          <span className="w-2 h-2 bg-accent rounded-full pulse-dot inline-block" />
        </div>
        <div className="font-mono text-[clamp(10px,1.2vw,12px)] text-white/60 tracking-wide hidden sm:block">
          {formatDate(date).toUpperCase()}
        </div>
        <nav className="flex items-center gap-3 md:gap-6">
          <a
            href="#papers"
            className="text-white/70 hover:text-white text-xs font-medium uppercase tracking-wider transition-colors"
          >
            Papers
          </a>
          <a
            href="#listings"
            className="text-white/70 hover:text-white text-xs font-medium uppercase tracking-wider transition-colors"
          >
            Index
          </a>
          <a
            href="https://arxiv.org/"
            target="_blank"
            rel="noopener"
            className="text-white/70 hover:text-white text-xs font-medium uppercase tracking-wider transition-colors"
          >
            arXiv.org ↗
          </a>
        </nav>
      </div>
    </header>
  );
}

function EditionBar({
  selectedCategory,
  onCategoryChange,
  date,
  onDateChange,
  onFetch,
  isLoading,
  paperCount,
}: {
  selectedCategory: string;
  onCategoryChange: (cat: string) => void;
  date: string;
  onDateChange: (d: string) => void;
  onFetch: () => void;
  isLoading: boolean;
  paperCount: number;
}) {
  const categoryLabel =
    selectedCategory === "all"
      ? "All"
      : CATEGORY_SHORT[selectedCategory] || selectedCategory;

  const editionTitle =
    selectedCategory === "all" ? "Daily Astrophysics" : CATEGORY_NAMES[selectedCategory];

  return (
    <section className="bg-white border-b border-line">
      <div className="max-w-[1400px] mx-auto px-4 md:px-10 py-4 md:py-7">
        {/* Header row */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-5 mb-5">
          <div>
            <h2 className="font-serif text-[clamp(24px,4vw,42px)] font-bold leading-tight text-ink tracking-tight">
              {editionTitle}
            </h2>
            <p className="text-[clamp(13px,1.5vw,15px)] text-gray-500 mt-1.5 leading-relaxed">
              Your daily edition of astrophysics research from the arXiv preprint
              repository
            </p>
          </div>
          <div className="flex gap-3 flex-wrap items-center">
            <div className="flex items-center gap-1.5 bg-warm border border-line rounded-full px-3.5 py-1.5 text-xs font-medium text-ink-soft">
              <span className="text-gray-500 font-normal">Edition</span>
              <span className="font-bold text-ink">{formatDateShort(date)}</span>
            </div>
            <div className="flex items-center gap-1.5 bg-warm border border-line rounded-full px-3.5 py-1.5 text-xs font-medium text-ink-soft">
              <span className="text-gray-500 font-normal">Section</span>
              <span className="font-bold text-ink">{categoryLabel}</span>
            </div>
            <div className="flex items-center gap-1.5 bg-warm border border-line rounded-full px-3.5 py-1.5 text-xs font-medium text-ink-soft">
              <span className="text-gray-500 font-normal">Papers</span>
              <span className="font-bold text-ink">{paperCount}</span>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="border-t border-line-light pt-4">
          <div className="text-[10px] font-bold tracking-[1.5px] uppercase text-gray-500 mb-2.5">
            Browse by Section
          </div>
          <div className="flex flex-wrap gap-1.5 mb-4">
            <CategoryButton
              label="All Astrophysics"
              active={selectedCategory === "all"}
              onClick={() => onCategoryChange("all")}
            />
            {CATEGORIES.map((cat) => (
              <CategoryButton
                key={cat}
                label={CATEGORY_SHORT[cat] || cat}
                active={selectedCategory === cat}
                onClick={() => onCategoryChange(cat)}
              />
            ))}
          </div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <input
              type="date"
              value={date}
              onChange={(e) => onDateChange(e.target.value)}
              className="font-mono text-sm px-3.5 py-2 border border-line rounded-lg bg-[#fafaf8] text-ink focus:outline-none focus:border-accent focus:ring-3 focus:ring-accent/10 transition-all"
            />
            <button
              onClick={onFetch}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 bg-accent hover:bg-accent-dark text-white border-none rounded-lg px-5 py-2.5 font-sans text-sm font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 disabled:opacity-70 disabled:pointer-events-none"
            >
              <span className={isLoading ? "animate-spin-slow" : ""}>
                {isLoading ? "◌" : "↻"}
              </span>
              {isLoading ? "Fetching..." : "Fetch Edition"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function CategoryButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`border rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer transition-all whitespace-nowrap ${
        active
          ? "bg-ink border-ink text-white"
          : "bg-transparent border-line text-ink-soft hover:border-accent hover:text-accent hover:bg-accent-light"
      }`}
    >
      {label}
    </button>
  );
}

function StatusBar({
  status,
  message,
  apiUrl,
}: {
  status: StatusType;
  message: string;
  apiUrl: string;
}) {
  const styles: Record<StatusType, string> = {
    idle: "border-line bg-white",
    loading: "border-blue-500 bg-blue-50",
    success: "border-emerald-600 bg-emerald-50",
    error: "border-accent bg-accent-light",
  };

  const iconStyles: Record<StatusType, string> = {
    idle: "bg-gray-300 text-white",
    loading: "bg-blue-500 text-white animate-spin-slow",
    success: "bg-emerald-600 text-white",
    error: "bg-accent text-white",
  };

  const icons: Record<StatusType, string> = {
    idle: "◌",
    loading: "◌",
    success: "✓",
    error: "✕",
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 md:px-10">
      <div
        className={`flex items-center gap-2.5 px-4 py-3 border rounded-lg mt-4 text-sm transition-all ${styles[status]}`}
      >
        <div
          className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] shrink-0 ${iconStyles[status]}`}
        >
          {icons[status]}
        </div>
        <div className="flex-1 min-w-0">
          <div
            className="text-ink-soft"
            dangerouslySetInnerHTML={{ __html: message }}
          />
          {apiUrl && (
            <div className="font-mono text-[11px] text-gray-400 break-all mt-1">
              {apiUrl}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function LeadArticle({ paper }: { paper: Paper }) {
  const cat = getCategoryLabel(paper.categories);
  return (
    <article className="bg-white border border-line rounded-xl p-6 md:p-10 mb-8 shadow-sm relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-accent to-accent-dark" />
      <div className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[1.5px] uppercase text-accent mb-3.5">
        <span className="text-xs">★</span> Lead Paper
      </div>
      <h3 className="font-serif text-[clamp(22px,3.5vw,36px)] font-bold leading-tight text-ink mb-3 tracking-tight">
        <a
          href={`https://arxiv.org/abs/${paper.id}`}
          target="_blank"
          rel="noopener"
          className="text-inherit no-underline hover:text-accent transition-colors"
        >
          {paper.title}
        </a>
      </h3>
      <div className="text-[13px] text-gray-500 mb-4 italic">
        {paper.authors.join(", ")}
      </div>
      <div className="newspaper-columns text-[clamp(14px,1.6vw,16px)] leading-relaxed text-ink-soft">
        {paper.abstract}
      </div>
      <div className="flex items-center gap-4 mt-4 pt-3.5 border-t border-line-light text-xs font-mono text-gray-500">
        <span>arXiv:{paper.id}</span>
        <span>•</span>
        <span>{paper.published}</span>
        <span>•</span>
        <span>{cat}</span>
      </div>
    </article>
  );
}

function PaperCard({ paper }: { paper: Paper }) {
  const cat = getCategoryLabel(paper.categories);
  return (
    <article className="bg-white border border-line rounded-lg p-5 md:p-6 flex flex-col transition-all duration-250 hover:border-accent hover:shadow-md hover:-translate-y-0.5">
      <div className="text-[10px] font-bold tracking-wider uppercase text-accent mb-2.5">
        {cat}
      </div>
      <h3 className="font-serif text-[clamp(15px,1.8vw,18px)] font-bold leading-snug mb-2.5 text-ink">
        <a
          href={`https://arxiv.org/abs/${paper.id}`}
          target="_blank"
          rel="noopener"
          className="text-inherit no-underline hover:text-accent transition-colors"
        >
          {paper.title}
        </a>
      </h3>
      <div className="text-xs text-gray-500 leading-snug mb-3 line-clamp-2">
        {paper.authors.join(", ")}
      </div>
      <div className="text-[13px] leading-relaxed text-ink-soft flex-1 line-clamp-5">
        {paper.abstract}
      </div>
      <div className="flex items-center justify-between mt-3.5 pt-3 border-t border-line-light text-[11px] font-mono text-gray-500">
        <span>arXiv:{paper.id}</span>
        <a
          href={`https://arxiv.org/pdf/${paper.id}`}
          target="_blank"
          rel="noopener"
          className="text-accent no-underline font-medium hover:opacity-70 transition-opacity"
        >
          PDF ↗
        </a>
      </div>
    </article>
  );
}

function SkeletonCards() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="bg-white border border-line rounded-lg p-6"
        >
          <div className="skeleton w-[40%] h-2.5 mb-3.5" />
          <div className="skeleton w-[85%] h-4.5 mb-3.5" />
          <div className="skeleton w-[60%] h-2.5 mb-3.5" />
          <div className="skeleton w-full h-2.5 mb-2" />
          <div className="skeleton w-full h-2.5 mb-2" />
          <div className="skeleton w-[75%] h-2.5" />
        </div>
      ))}
    </div>
  );
}

function DailyListings({ papers }: { papers: Paper[] }) {
  // Category breakdown
  const counts: Record<string, number> = {};
  papers.forEach((p) => {
    const cat = getCategoryLabel(p.categories);
    counts[cat] = (counts[cat] || 0) + 1;
  });

  const sortedBreakdown = Object.entries(counts).sort((a, b) => b[1] - a[1]);

  return (
    <section id="listings" className="max-w-[1400px] mx-auto px-4 md:px-10 pb-10">
      <div className="bg-white border border-line rounded-xl p-5 md:p-7">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-serif text-lg font-bold text-ink">
            Today's Index
          </h3>
          <span className="font-mono text-xs bg-warm px-2.5 py-1 rounded-full text-gray-500">
            {papers.length} paper{papers.length !== 1 ? "s" : ""}
          </span>
        </div>

        {papers.length === 0 ? (
          <p className="text-gray-500 text-sm py-2.5">
            No papers to list.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
            {papers.map((p, i) => (
              <div
                key={p.id}
                className="flex items-start gap-2 px-3 py-2 bg-[#fafaf8] rounded-md text-xs leading-snug hover:bg-warm transition-colors"
              >
                <span className="font-mono text-[10px] font-bold text-gray-400 shrink-0 min-w-[20px]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-ink-soft line-clamp-2">
                  <a
                    href={`https://arxiv.org/abs/${p.id}`}
                    target="_blank"
                    rel="noopener"
                    className="text-inherit no-underline hover:text-accent"
                  >
                    {p.title}
                  </a>
                </span>
              </div>
            ))}
          </div>
        )}

        {sortedBreakdown.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-line-light">
            {sortedBreakdown.map(([cat, count]) => (
              <span
                key={cat}
                className="text-[11px] font-medium px-2.5 py-1 bg-warm rounded-full text-ink-soft"
              >
                <strong className="font-bold text-ink">{count}</strong> {cat}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-16 px-5 text-gray-500">
      <div className="text-5xl mb-4 opacity-50">📭</div>
      <h3 className="font-serif text-xl text-ink mb-2">No papers found</h3>
      <p className="text-sm max-w-md mx-auto">
        No submissions match this date and category. arXiv typically announces
        new papers Monday–Friday.
      </p>
    </div>
  );
}

function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={`fixed bottom-6 right-6 w-11 h-11 bg-ink text-white border-none rounded-full text-lg cursor-pointer flex items-center justify-center shadow-lg z-50 transition-all duration-300 hover:bg-accent ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2.5 pointer-events-none"
      }`}
      title="Back to top"
    >
      ↑
    </button>
  );
}

// ═══════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════

export default function App() {
  const [date, setDate] = useState(getLocalDate());
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [papers, setPapers] = useState<Paper[]>([]);
  const [status, setStatus] = useState<StatusType>("idle");
  const [statusMessage, setStatusMessage] = useState(
    "Ready to fetch papers from arXiv"
  );
  const [apiUrl, setApiUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const loadPapers = useCallback(async () => {
    if (!date) {
      setStatus("error");
      setStatusMessage("<strong>No date selected.</strong> Please choose a date.");
      return;
    }

    const compactDate = date.split("-").join("");
    const dateQuery = `submittedDate:[${compactDate}0000 TO ${compactDate}2359]`;

    let categoryQuery: string;
    if (selectedCategory === "all") {
      categoryQuery =
        "(" + CATEGORIES.map((c) => `cat:${c}`).join(" OR ") + ")";
    } else {
      categoryQuery = `cat:${selectedCategory}`;
    }

    const query = `${categoryQuery} AND ${dateQuery}`;
    const params = new URLSearchParams({
      search_query: query,
      start: "0",
      max_results: "300",
      sortBy: "submittedDate",
      sortOrder: "descending",
    });

    const endpoint = `https://export.arxiv.org/api/query?${params.toString()}`;
    const proxyURL = `https://proxy.cors.dev/${endpoint}`;

    setIsLoading(true);
    setStatus("loading");
    setStatusMessage(
      `<strong>Fetching edition...</strong> Querying arXiv API for ${formatDateShort(date)} submissions`
    );
    setApiUrl(endpoint);

    try {
      const response = await fetch(proxyURL, { credentials: "omit" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const xmlText = await response.text();
      const xml = new DOMParser().parseFromString(xmlText, "application/xml");

      if (xml.querySelector("parsererror")) {
        throw new Error("Invalid XML response from arXiv");
      }

      const entries = [...xml.getElementsByTagName("entry")];

      if (entries.length === 0) {
        setPapers([]);
        const msg =
          date === getLocalDate()
            ? "<strong>No papers yet today.</strong> arXiv announces new submissions Mon–Fri. Try again later or select a previous date."
            : "<strong>No papers found</strong> for this date and category combination.";
        setStatus("error");
        setStatusMessage(msg);
        setIsLoading(false);
        return;
      }

      const parsed: Paper[] = entries.map((entry) => {
        const getText = (tag: string) =>
          entry.getElementsByTagName(tag)[0]?.textContent?.trim() || "";

        const title = getText("title").replace(/\s+/g, " ");
        const abstract = getText("summary").replace(/\s+/g, " ");
        const published = getText("published").slice(0, 10);
        const id = getText("id")
          .replace("http://arxiv.org/abs/", "")
          .replace("https://arxiv.org/abs/", "");

        const authors = [...entry.getElementsByTagName("author")]
          .map((a) => a.getElementsByTagName("name")[0]?.textContent?.trim())
          .filter(Boolean) as string[];

        const categories = [...entry.getElementsByTagName("category")]
          .map((c) => c.getAttribute("term"))
          .filter(Boolean) as string[];

        return { title, abstract, published, id, authors, categories };
      });

      setPapers(parsed);
      setStatus("success");
      setStatusMessage(
        `<strong>Edition loaded.</strong> ${parsed.length} paper${parsed.length !== 1 ? "s" : ""} from ${formatDateShort(date)} in ${CATEGORY_NAMES[selectedCategory]}`
      );
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : "Unknown error";
      setPapers([]);
      setStatus("error");
      setStatusMessage(
        `<strong>Fetch failed.</strong> ${errMsg}. Check your connection or try again.`
      );
    }

    setIsLoading(false);
  }, [date, selectedCategory]);

  // Auto-fetch on mount
  useEffect(() => {
    loadPapers();
  }, []);

  // Handle category change
  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    // Direct fetch with new category
    fetchWithCategory(cat);
  };

  const fetchWithCategory = async (cat: string) => {
    if (!date) return;

    const compactDate = date.split("-").join("");
    const dateQuery = `submittedDate:[${compactDate}0000 TO ${compactDate}2359]`;

    let categoryQuery: string;
    if (cat === "all") {
      categoryQuery = "(" + CATEGORIES.map((c) => `cat:${c}`).join(" OR ") + ")";
    } else {
      categoryQuery = `cat:${cat}`;
    }

    const query = `${categoryQuery} AND ${dateQuery}`;
    const params = new URLSearchParams({
      search_query: query,
      start: "0",
      max_results: "300",
      sortBy: "submittedDate",
      sortOrder: "descending",
    });

    const endpoint = `https://export.arxiv.org/api/query?${params.toString()}`;
    const proxyURL = `https://proxy.cors.dev/${endpoint}`;

    setIsLoading(true);
    setStatus("loading");
    setStatusMessage(
      `<strong>Fetching edition...</strong> Querying arXiv API for ${formatDateShort(date)} submissions`
    );
    setApiUrl(endpoint);

    try {
      const response = await fetch(proxyURL, { credentials: "omit" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const xmlText = await response.text();
      const xml = new DOMParser().parseFromString(xmlText, "application/xml");

      if (xml.querySelector("parsererror")) {
        throw new Error("Invalid XML response from arXiv");
      }

      const entries = [...xml.getElementsByTagName("entry")];

      if (entries.length === 0) {
        setPapers([]);
        const msg =
          date === getLocalDate()
            ? "<strong>No papers yet today.</strong> arXiv announces new submissions Mon–Fri."
            : "<strong>No papers found</strong> for this date and category.";
        setStatus("error");
        setStatusMessage(msg);
        setIsLoading(false);
        return;
      }

      const parsed: Paper[] = entries.map((entry) => {
        const getText = (tag: string) =>
          entry.getElementsByTagName(tag)[0]?.textContent?.trim() || "";

        return {
          title: getText("title").replace(/\s+/g, " "),
          abstract: getText("summary").replace(/\s+/g, " "),
          published: getText("published").slice(0, 10),
          id: getText("id")
            .replace("http://arxiv.org/abs/", "")
            .replace("https://arxiv.org/abs/", ""),
          authors: [...entry.getElementsByTagName("author")]
            .map((a) => a.getElementsByTagName("name")[0]?.textContent?.trim())
            .filter(Boolean) as string[],
          categories: [...entry.getElementsByTagName("category")]
            .map((c) => c.getAttribute("term"))
            .filter(Boolean) as string[],
        };
      });

      setPapers(parsed);
      setStatus("success");
      setStatusMessage(
        `<strong>Edition loaded.</strong> ${parsed.length} paper${parsed.length !== 1 ? "s" : ""} from ${formatDateShort(date)} in ${CATEGORY_NAMES[cat]}`
      );
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : "Unknown error";
      setPapers([]);
      setStatus("error");
      setStatusMessage(
        `<strong>Fetch failed.</strong> ${errMsg}. Check your connection or try again.`
      );
    }

    setIsLoading(false);
  };

  const handleDateChange = (newDate: string) => {
    setDate(newDate);
  };

  const handleFetch = () => {
    loadPapers();
  };

  // Update document title
  useEffect(() => {
    const cat = CATEGORY_NAMES[selectedCategory];
    document.title = `${cat} — ${formatDateShort(date)} — arXiv Daily`;
  }, [selectedCategory, date, papers.length]);

  return (
    <div className="min-h-screen bg-[#fafaf8] text-ink font-sans">
      <Masthead date={date} />

      <EditionBar
        selectedCategory={selectedCategory}
        onCategoryChange={handleCategoryChange}
        date={date}
        onDateChange={handleDateChange}
        onFetch={handleFetch}
        isLoading={isLoading}
        paperCount={papers.length}
      />

      <StatusBar status={status} message={statusMessage} apiUrl={apiUrl} />

      {/* Papers */}
      <main id="papers" className="max-w-[1400px] mx-auto px-4 md:px-10 py-5 md:py-10">
        {isLoading ? (
          <SkeletonCards />
        ) : papers.length === 0 && status !== "idle" ? (
          <EmptyState />
        ) : papers.length > 0 ? (
          <>
            {/* Lead article */}
            <LeadArticle paper={papers[0]} />

            {/* Section divider */}
            <div className="flex items-center gap-4 my-8 md:my-10">
              <h2 className="font-serif text-[clamp(18px,2.5vw,24px)] font-bold text-ink whitespace-nowrap">
                More Papers
              </h2>
              <div className="flex-1 h-0.5 section-line" />
            </div>

            {/* Paper grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {papers.slice(1).map((paper) => (
                <PaperCard key={paper.id} paper={paper} />
              ))}
            </div>
          </>
        ) : null}
      </main>

      {/* Daily Listings / Index */}
      {!isLoading && <DailyListings papers={papers} />}

      {/* Footer */}
      <footer className="bg-ink text-white/60 py-8 px-4 md:px-10 text-center text-xs leading-relaxed mt-10">
        <strong className="text-white font-semibold">arXiv Daily</strong> — An
        independent reading interface for astrophysics research.
        <br />
        Paper data sourced from{" "}
        <a
          href="https://arxiv.org/"
          target="_blank"
          rel="noopener"
          className="text-white/80 no-underline hover:text-white"
        >
          arXiv.org
        </a>
        . Built for researchers who love a good read.
      </footer>

      <ScrollToTop />
    </div>
  );
}
