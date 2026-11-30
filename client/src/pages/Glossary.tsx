import { useState } from "react";
import { BookOpen, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { glossaryTerms, glossaryCategories } from "@/data/glossaryData";
import ExplainSimply from "@/components/ExplainSimply";
import CivicAcademyThinkDeeper from "@/components/CivicAcademyThinkDeeper";

export default function Glossary() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const filtered = glossaryTerms.filter((t) => {
    const matchesSearch = t.term.toLowerCase().includes(search.toLowerCase()) ||
      t.definition.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "All" || t.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="pb-20">
      <div className="civic-gradient-primary text-white p-4">
        <div className="flex items-center gap-2 mb-1">
          <BookOpen size={24} />
          <h1 className="text-xl font-bold">Civic Glossary</h1>
        </div>
        <p className="text-sm opacity-90">Political jargon, education terms, and policy vocabulary — explained clearly</p>
      </div>

      <div className="p-4 space-y-4">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Search terms..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setCategory("All")}
            className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
              category === "All" ? "bg-primary text-white" : "bg-gray-100 text-gray-600"
            }`}
          >
            All
          </button>
          {glossaryCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                category === cat ? "bg-primary text-white" : "bg-gray-100 text-gray-600"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {filtered.map((term) => (
            <div key={term.term} className="civic-card">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-bold text-sm">{term.term}</p>
                  <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full">{term.category}</span>
                </div>
              </div>
              <p className="text-sm mt-2">{term.definition}</p>
              <ExplainSimply topic={term.term} defaultText={`${term.term}: ${term.definition}`} className="mt-2" />
            </div>
          ))}
        </div>

        <CivicAcademyThinkDeeper
          topic="civic and policy vocabulary"
          slideContent="Civic Glossary — political jargon, education terms, and policy vocabulary explained clearly."
          activityType="glossary"
          toolContext={`Search: ${search || "none"}. Category: ${category}. Terms visible: ${filtered.length}.${filtered[0] ? ` Sample: ${filtered[0].term}.` : ""}`}
        />
      </div>
    </div>
  );
}
