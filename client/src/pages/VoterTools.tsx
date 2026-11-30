import { motion } from "framer-motion";
import { Vote, Calendar, Info, BookOpen, CheckCircle, AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { CivicElectionPanel } from "@/components/civic/CivicElectionPanel";
import TabVoiceGuide from "@/components/TabVoiceGuide";

export default function VoterTools() {
  const votingFacts = [
    {
      icon: <CheckCircle size={20} />,
      title: "Every Vote Counts",
      description: "In a democracy, every person's voice matters through voting!",
    },
    {
      icon: <Calendar size={20} />,
      title: "When Can You Vote?",
      description: "You can vote when you turn 18 years old and register to vote in your state.",
    },
    {
      icon: <Info size={20} />,
      title: "Secret Ballot",
      description: "Your vote is private - no one can see who you voted for!",
    },
  ];

  const whyVotingMatters = [
    {
      emoji: "🏫",
      title: "Schools",
      description: "Voting helps choose leaders who decide about schools and education funding.",
    },
    {
      emoji: "🌳",
      title: "Environment",
      description: "Elected officials make decisions about parks, clean air, and protecting nature.",
    },
    {
      emoji: "🏥",
      title: "Community Services",
      description: "Voters choose leaders who decide about hospitals, libraries, and other services.",
    },
    {
      emoji: "🚌",
      title: "Transportation",
      description: "Elections determine who makes decisions about roads, buses, and getting around.",
    },
  ];

  return (
    <div className="pb-20 min-h-screen bg-background">
      <div className="civic-gradient-primary text-white p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
            <Vote size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Voter Tools</h1>
            <p className="text-sm opacity-90">Elections, polling places, and democracy basics</p>
          </div>
        </div>
      </div>

      <TabVoiceGuide tab="voting" />

      <div className="p-4 space-y-6">
        <motion.div
          data-tab-orb="tools"
          data-tab-label="Election and voter lookup panel"
          className="civic-card p-4 border-2 border-primary/30 bg-primary/5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <CivicElectionPanel />
        </motion.div>

        <motion.div
          data-tab-orb="list"
          data-tab-label="Why voting matters"
          className="civic-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <h3 className="text-lg font-bold text-foreground mb-4 flex items-center">
            <Vote className="mr-2 text-primary" size={20} />
            Why Voting Matters
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            Voting is one of the most important rights in a democracy. Here's how it affects your daily life:
          </p>
          <div className="grid grid-cols-2 gap-3">
            {whyVotingMatters.map((item, index) => (
              <motion.div
                key={item.title}
                data-tab-orb={`vote-${item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40)}`}
                data-tab-label={`Why vote: ${item.title}`}
                className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.1 * index }}
              >
                <div className="text-2xl mb-2">{item.emoji}</div>
                <h4 className="font-semibold text-sm text-foreground mb-1">{item.title}</h4>
                <p className="text-xs text-muted-foreground">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          data-tab-orb="info"
          data-tab-label="Voting facts for kids"
          className="space-y-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <h3 className="text-lg font-bold text-foreground flex items-center">
            <BookOpen className="mr-2 text-primary" size={20} />
            Voting Facts for Kids
          </h3>
          {votingFacts.map((fact, index) => (
            <motion.div
              key={fact.title}
              data-tab-orb={`fact-${fact.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40)}`}
              data-tab-label={`Voting fact: ${fact.title}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.1 * index }}
            >
              <Card className="civic-card">
                <CardContent className="p-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <div className="text-primary">{fact.icon}</div>
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground mb-1">{fact.title}</h4>
                      <p className="text-sm text-muted-foreground">{fact.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          className="civic-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <h3 className="text-lg font-bold text-foreground mb-4">How Voting Works</h3>
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold">
                1
              </div>
              <div>
                <h4 className="font-semibold text-foreground">Register to Vote</h4>
                <p className="text-sm text-muted-foreground">
                  When you turn 18, register through your state&apos;s official site (links above when you set your address).
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold">
                2
              </div>
              <div>
                <h4 className="font-semibold text-foreground">Learn About Candidates</h4>
                <p className="text-sm text-muted-foreground">Research who is running and what they believe in.</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold">
                3
              </div>
              <div>
                <h4 className="font-semibold text-foreground">Go Vote!</h4>
                <p className="text-sm text-muted-foreground">
                  Visit your polling place on election day or vote by mail if your state allows it.
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="bg-accent/10 border border-accent/20 rounded-2xl p-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
        >
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center flex-shrink-0">
              <AlertCircle size={16} className="text-white" />
            </div>
            <div>
              <h4 className="font-semibold text-accent mb-1">Practice Democracy!</h4>
              <p className="text-sm text-foreground mb-3">
                Even though you can&apos;t vote yet, you can practice democracy in other ways:
              </p>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Participate in class elections</li>
                <li>• Join student government</li>
                <li>• Volunteer in your community</li>
                <li>• Learn about local issues</li>
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
