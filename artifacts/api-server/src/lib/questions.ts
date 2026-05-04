export const QUESTIONS: Record<string, string[]> = {
  formative: [
    "Describe a moment from your childhood that shaped who you became.",
    "Who is the person outside your family who influenced you most — and what did they give you?",
    "What is the first time you understood that life was going to be harder than you expected?",
    "What did your parents teach you — without meaning to — that turned out to be true?",
    "Where did you grow up, and what did that place give you that you still carry?",
  ],
  adversity: [
    "Describe a time you almost gave up. What actually got you through?",
    "What is the hardest thing you have ever survived?",
    "What did you learn about yourself in your worst year that you couldn't have learned any other way?",
    "When you had nothing left, where did you find the next thing to hold onto?",
    "What does getting through the hard thing actually look like, in practice? Not in theory.",
  ],
  beliefs_revised: [
    "What did you believe at 30 that turned out to be completely wrong?",
    "What did you get wrong about people when you were younger?",
    "What took you the longest to understand — and what finally made it click?",
    "What changed your mind about something important?",
    "What did you think success looked like — and how does it actually look?",
  ],
  love: [
    "What do you understand about love now that you wish you'd known earlier?",
    "What does a good marriage actually require — in practice, not in theory?",
    "What is the most important thing about raising children that nobody told you?",
    "What does loyalty actually mean to you — and where did that come from?",
    "What is the kindest thing anyone has ever done for you?",
  ],
  money_time: [
    "What did you get wrong about money?",
    "At what point did you realize time was the real currency — and how did that change you?",
    "What is the most valuable thing you ever bought? The most worthless?",
    "What would you have done differently with the time you had?",
  ],
  regret: [
    "What would you do differently if you could go back — and why didn't you at the time?",
    "What is the thing you never did that you think about most?",
    "Who did you not treat well enough — and what do you wish you'd done instead?",
    "What is the risk you didn't take that you still wonder about?",
  ],
  legacy: [
    "What do you want the grandchildren to know when they face their hardest year?",
    "If you could leave one piece of understanding with the people you love, what would it be?",
    "What matters? In the end — after everything — what actually matters?",
    "What have you built that you hope outlasts you?",
    "What do you want people to remember about how you lived?",
  ],
};

export const ALL_QUESTIONS: string[] = Object.values(QUESTIONS).flat();

export function getNextBaseQuestion(askedQuestions: string[]): string | null {
  // Cycle through categories in order
  const categories = Object.keys(QUESTIONS);
  for (const cat of categories) {
    const unasked = QUESTIONS[cat].filter((q) => !askedQuestions.includes(q));
    if (unasked.length > 0) return unasked[0];
  }
  // If all asked, return random unasked or null
  const unasked = ALL_QUESTIONS.filter((q) => !askedQuestions.includes(q));
  return unasked.length > 0 ? unasked[0] : null;
}

export const CHAPTER_KEYS: Record<string, string> = {
  formative: "Who You Became",
  adversity: "What Got You Through",
  beliefs_revised: "What Changed",
  love: "What You Learned About People",
  money_time: "Money & Time",
  regret: "What You'd Do Differently",
  legacy: "What You Want Them to Know",
};
