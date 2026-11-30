import AIToolPage from "@/components/AIToolPage";

export default function AIQuiz() {
  return (
    <AIToolPage
      title="Personalized Quizzes"
      description="Enter a civics topic and get 3 custom quiz questions for your level."
      placeholder="e.g. How does local government accountability planning work?"
      tool="quiz"
      defaultExtras={{ grade: "12" }}
      extraFields={(onExtraChange) => (
        <select
          name="grade"
          defaultValue="12"
          onChange={(e) => onExtraChange("grade", e.target.value)}
          className="w-full px-3 py-2 border rounded-xl mb-2 text-sm bg-white"
        >
          <option value="12">High School (9-12)</option>
          <option value="8">Grade 6-8</option>
          <option value="5">Grade 3-5</option>
          <option value="2">Grade K-2</option>
        </select>
      )}
      buildMessage={(input, extras) =>
        `Create exactly 3 multiple-choice civics quiz questions for ${extras?.grade === "12" ? "high school" : `grade ${extras?.grade || "12"}`} students about: ${input}. Format each as Question, options A-D, then Correct answer and brief explanation. Keep it short.`
      }
    />
  );
}
