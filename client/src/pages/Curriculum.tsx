import { motion } from "framer-motion";
import { useLocation } from "wouter";
import {
  FileText, Clock, Landmark, Search, ScrollText, Mail, Megaphone, Vote,
  GraduationCap, GitCompare, Target, MessageSquare, Mic, Heart, Award,
  Handshake, Shield, BookOpen, ChevronRight, Compass, Lightbulb, Users,
  DollarSign, Building2, Presentation, Newspaper, Scale, Wallet, Gavel,
} from "lucide-react";
import { curriculumModules } from "@/data/curriculumData";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { getCurriculumProgressPercent, getModuleCompletion, totalCurriculumLessons, getCompletedLessonCount } from "@/lib/curriculumProgress";
import CivicAcademyThinkDeeper from "@/components/CivicAcademyThinkDeeper";

const iconMap: Record<string, React.ReactNode> = {
  FileText: <FileText size={20} />,
  Clock: <Clock size={20} />,
  Landmark: <Landmark size={20} />,
  Search: <Search size={20} />,
  ScrollText: <ScrollText size={20} />,
  Mail: <Mail size={20} />,
  Megaphone: <Megaphone size={20} />,
  Vote: <Vote size={20} />,
  GraduationCap: <GraduationCap size={20} />,
  GitCompare: <GitCompare size={20} />,
  Target: <Target size={20} />,
  MessageSquare: <MessageSquare size={20} />,
  Mic: <Mic size={20} />,
  Heart: <Heart size={20} />,
  Award: <Award size={20} />,
  Handshake: <Handshake size={20} />,
  Shield: <Shield size={20} />,
  Compass: <Compass size={20} />,
  Lightbulb: <Lightbulb size={20} />,
  Users: <Users size={20} />,
  DollarSign: <DollarSign size={20} />,
  Building2: <Building2 size={20} />,
  Presentation: <Presentation size={20} />,
  Newspaper: <Newspaper size={20} />,
  Scale: <Scale size={20} />,
  Wallet: <Wallet size={20} />,
  Gavel: <Gavel size={20} />,
};

const categories = ["All", ...Array.from(new Set(curriculumModules.map((m) => m.category)))];

export default function Curriculum() {
  const [, navigate] = useLocation();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const filtered = curriculumModules.filter((m) => {
    const matchesSearch = m.title.toLowerCase().includes(search.toLowerCase()) ||
      m.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "All" || m.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="pb-20">
      <div className="civic-gradient-primary text-white p-4">
        <div className="flex items-center gap-2 mb-2">
          <BookOpen size={24} />
          <h1 className="text-xl font-bold">Civic Academy</h1>
        </div>
        <p className="text-sm opacity-90">High school curriculum — interactive lessons, reflections, and AI-powered learning</p>
        <p className="text-xs opacity-80 mt-1">
          Progress: {getCompletedLessonCount()}/{totalCurriculumLessons()} lessons ({getCurriculumProgressPercent()}%)
        </p>
      </div>

      <div className="p-4 space-y-4">
        <Input
          placeholder="Search modules..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-xl"
        />

        <div className="flex gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                category === cat ? "bg-primary text-white" : "bg-gray-100 text-gray-600"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {filtered.map((mod, i) => (
            <motion.div
              key={mod.id}
              className="civic-card cursor-pointer"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => navigate(`/curriculum/${mod.id}`)}
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary shrink-0">
                  {iconMap[mod.icon] || <BookOpen size={20} />}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm">{mod.title}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{mod.description}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full">{mod.category}</span>
                    <span className="text-xs text-muted-foreground">
                      {(() => {
                        const { completed, total } = getModuleCompletion(mod.id);
                        return `${completed}/${total} lessons`;
                      })()}
                    </span>
                  </div>
                </div>
                <ChevronRight size={16} className="text-gray-400 mt-2 shrink-0" />
              </div>
            </motion.div>
          ))}
        </div>

        <CivicAcademyThinkDeeper
          topic="Civic Academy curriculum"
          slideContent={`Civic Academy — ${curriculumModules.length} interactive modules on policy, government, and civic action.`}
          activityType="curriculum hub"
          toolContext={`Progress: ${getCompletedLessonCount()}/${totalCurriculumLessons()} lessons (${getCurriculumProgressPercent()}%). Filter: ${category}. Modules shown: ${filtered.length}.`}
        />
      </div>
    </div>
  );
}
