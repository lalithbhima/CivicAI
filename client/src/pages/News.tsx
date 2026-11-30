import { motion } from "framer-motion";
import {
  Newspaper,
  ExternalLink,
  Calendar,
  User,
  Search,
  Sparkles,
  Loader2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useMemo, useState } from "react";
import {
  NEWS_CATEGORIES,
  newsArticles,
  searchNewsArticles,
  type NewsArticle,
} from "@/data/newsArticles";
import { runAiTool } from "@/lib/aiClient";
import { stripAiFormatting } from "@shared/aiText";
import { logStudentWork } from "@/lib/activityLog";
import { useAuth } from "@/contexts/AuthContext";
import TabVoiceGuide from "@/components/TabVoiceGuide";
import { slugOrbId } from "@/lib/tabVoiceGuide";

export default function News() {
  const { firebaseUser } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [aiTopic, setAiTopic] = useState("");
  const [aiArticle, setAiArticle] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [showAiPanel, setShowAiPanel] = useState(false);

  const filteredArticles = useMemo(
    () => searchNewsArticles(newsArticles, searchQuery, selectedCategory),
    [searchQuery, selectedCategory],
  );

  const featured: NewsArticle | undefined = filteredArticles[0];
  const rest = filteredArticles.slice(1);

  const generateAiNews = async () => {
    const topic = aiTopic.trim();
    if (!topic || aiLoading) return;
    setAiLoading(true);
    setAiError(null);
    setAiArticle("");
    setShowAiPanel(true);
    try {
      const reply = await runAiTool(
        "news",
        `Write a full youth civic news article about: ${topic}`,
      );
      const formatted = stripAiFormatting(reply);
      if (!formatted.trim() || formatted.toLowerCase().startsWith("sorry")) {
        setAiError(formatted || "Could not generate article. Try again.");
        return;
      }
      setAiArticle(formatted);
      logStudentWork(
        {
          category: "ai-tool",
          title: `AI News — ${topic.slice(0, 60)}`,
          activityType: "news",
          work: `Topic:\n${topic}\n\nArticle:\n${formatted}`,
        },
        firebaseUser?.uid,
      );
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="pb-20 min-h-screen bg-background">
      <div className="civic-gradient-primary text-white p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
            <Newspaper size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Civic News</h1>
            <p className="text-sm opacity-90">
              Search real civics sources — or generate a youth news article with AI
            </p>
          </div>
        </div>
      </div>

      <TabVoiceGuide tab="news" />

      <div className="p-4 space-y-6">
        {/* Search */}
        <motion.div
          data-tab-orb="search"
          data-tab-label="Search news"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative"
        >
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search voting, LCAP, constitution, Sacramento…"
            className="pl-9 civic-input"
          />
        </motion.div>

        {/* AI generate */}
        <motion.div
          data-tab-orb="tools"
          data-tab-label="Generate news with AI button"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <Card className="civic-card border-primary/30">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles size={18} className="text-primary" />
                <h3 className="font-semibold text-foreground">Generate news with AI</h3>
              </div>
              <p className="text-xs text-muted-foreground">
                Type a topic (example: “What is LCAP?” or “How does city council work?”) and AI
                writes a full youth-friendly news article you can read in-app.
              </p>
              <Textarea
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                placeholder="Enter a civic topic or headline idea…"
                rows={2}
                className="resize-none"
              />
              <Button
                className="w-full civic-button civic-button-primary"
                disabled={!aiTopic.trim() || aiLoading}
                onClick={() => void generateAiNews()}
              >
                {aiLoading ? (
                  <>
                    <Loader2 size={16} className="mr-2 animate-spin" /> Writing article…
                  </>
                ) : (
                  <>
                    <Sparkles size={16} className="mr-2" /> Generate news with AI
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* AI result */}
        {showAiPanel && (aiLoading || aiArticle || aiError) && (
          <motion.div
            data-tab-orb="news-ai-result"
            data-tab-label="AI-generated article"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="civic-card">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Sparkles size={16} className="text-primary" />
                    AI-generated article
                  </CardTitle>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8"
                    onClick={() => {
                      setShowAiPanel(false);
                      setAiError(null);
                    }}
                    aria-label="Close AI article"
                  >
                    <X size={16} />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {aiLoading && (
                  <p className="text-sm text-muted-foreground flex items-center gap-2">
                    <Loader2 size={14} className="animate-spin" /> Drafting your news article…
                  </p>
                )}
                {aiError && <p className="text-sm text-destructive">{aiError}</p>}
                {aiArticle && (
                  <div className="text-sm text-foreground whitespace-pre-wrap leading-relaxed max-h-[28rem] overflow-y-auto rounded-xl bg-muted/40 p-3">
                    {aiArticle}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Categories */}
        <motion.div
          data-tab-orb="list"
          data-tab-label="News category filters"
          className="flex space-x-2 overflow-x-auto pb-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {NEWS_CATEGORIES.map((category) => (
            <Button
              key={category}
              data-tab-orb={slugOrbId("cat", category)}
              data-tab-label={`${category} category button`}
              variant={selectedCategory === category ? "default" : "outline"}
              size="sm"
              className={`whitespace-nowrap civic-button transition-all ${
                selectedCategory === category ? "bg-yellow-400 text-black border-yellow-400" : ""
              }`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </Button>
          ))}
        </motion.div>

        <p className="text-xs text-muted-foreground">
          Showing {filteredArticles.length} of {newsArticles.length} articles
          {searchQuery.trim() ? ` matching “${searchQuery.trim()}”` : ""}
        </p>

        {/* Featured */}
        {featured ? (
          <motion.div
            data-tab-orb="news-featured"
            data-tab-label={`Featured article: ${featured.title}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <Card className="civic-gradient-cool text-white border-0">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <span className="text-4xl">{featured.imageUrl}</span>
                  <div className="flex items-center space-x-2">
                    <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-medium">
                      Featured
                    </span>
                    <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-medium">
                      {featured.difficulty}
                    </span>
                  </div>
                </div>
                <CardTitle className="text-xl">{featured.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm opacity-90 mb-4">{featured.summary}</p>
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center space-x-4 text-xs opacity-75 min-w-0">
                    <span className="flex items-center">
                      <Calendar size={12} className="mr-1" />
                      {featured.publishedAt}
                    </span>
                    <span>{featured.readTime}</span>
                  </div>
                  <a href={featured.url} target="_blank" rel="noopener noreferrer">
                    <Button
                      size="sm"
                      className="bg-white text-purple-600 hover:bg-white/90 whitespace-nowrap"
                    >
                      Read More <ExternalLink size={14} className="ml-1" />
                    </Button>
                  </a>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <Card className="civic-card">
            <CardContent className="p-4 text-sm text-muted-foreground">
              No articles match that search. Try another keyword, or generate a custom article with AI
              above.
            </CardContent>
          </Card>
        )}

        {/* List */}
        {rest.length > 0 && (
          <motion.div
            className="space-y-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.15 }}
          >
            <h3 className="text-lg font-bold text-foreground">Latest Articles</h3>
            {rest.map((article, index) => (
              <motion.div
                key={article.id}
                data-tab-orb={slugOrbId("news", `${article.id}-${article.title}`)}
                data-tab-label={`Article: ${article.title}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.04 * index }}
              >
                <Card className="civic-card">
                  <CardContent className="p-4">
                    <div className="flex space-x-4">
                      <div className="text-3xl">{article.imageUrl}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center flex-wrap gap-2 mb-2">
                          <span className="bg-primary/10 text-primary px-2 py-1 rounded-full text-xs font-medium">
                            {article.category}
                          </span>
                          <span className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 px-2 py-1 rounded-full text-xs">
                            {article.difficulty}
                          </span>
                        </div>
                        <h4 className="font-semibold text-foreground mb-2">{article.title}</h4>
                        <p className="text-sm text-muted-foreground mb-3">{article.summary}</p>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center space-x-3 text-xs text-muted-foreground">
                            <span className="flex items-center">
                              <Calendar size={12} className="mr-1" />
                              {article.publishedAt}
                            </span>
                            <span>{article.readTime}</span>
                          </div>
                          <a href={article.url} target="_blank" rel="noopener noreferrer">
                            <Button size="sm" variant="outline">
                              Read <ExternalLink size={12} className="ml-1" />
                            </Button>
                          </a>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}

        <motion.div
          data-tab-orb="info"
          data-tab-label="Reading tip"
          className="bg-accent/10 border border-accent/20 rounded-2xl p-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center flex-shrink-0">
              <User size={16} className="text-white" />
            </div>
            <div>
              <h4 className="font-semibold text-accent mb-1">Reading tip</h4>
              <p className="text-sm text-foreground">
                Prefer articles from .gov and classroom sites for facts. Use Generate news with AI to
                practice writing and discussion — then verify details on official sources.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
