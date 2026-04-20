const Test = require('../models/Test');
const User = require('../models/User');

// GET /api/tests
const getTests = async (req, res) => {
  try {
    const { skill, difficulty } = req.query;
    const query = { isPublic: true };
    if (skill) query.skill = { $regex: skill, $options: 'i' };
    if (difficulty) query.difficulty = difficulty;

    const tests = await Test.find(query).select('-questions.correctAnswer -attempts')
      .populate('createdBy', 'name company').sort('-createdAt');
    res.json({ success: true, tests });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// GET /api/tests/:id
const getTest = async (req, res) => {
  try {
    const fullTest = await Test.findById(req.params.id);
    if (!fullTest) return res.status(404).json({ success: false, message: 'Test not found' });

    const alreadyAttempted = fullTest.attempts.find(a => a.user.toString() === req.user.id);
    const test = await Test.findById(req.params.id).select('-questions.correctAnswer -attempts').populate('createdBy', 'name company');

    res.json({ success: true, test, alreadyAttempted: !!alreadyAttempted, previousScore: alreadyAttempted?.percentage });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// POST /api/tests/:id/submit
const submitTest = async (req, res) => {
  try {
    const { answers, timeTaken } = req.body;
    const test = await Test.findById(req.params.id);
    if (!test) return res.status(404).json({ success: false, message: 'Test not found' });

    let total = 0, earned = 0;
    const evaluated = test.questions.map((q, i) => {
      const correct = answers[i]?.answer?.toLowerCase().trim() === q.correctAnswer.toLowerCase().trim();
      total += q.points;
      if (correct) earned += q.points;
      return { questionId: q._id, answer: answers[i]?.answer || '', isCorrect: correct, pointsEarned: correct ? q.points : 0 };
    });

    const percentage = Math.round((earned / total) * 100);
    const passed = percentage >= test.passingScore;

    test.attempts.push({ user: req.user.id, answers: evaluated, score: earned, totalPoints: total, percentage, timeTaken, passed });
    await test.save();

    const pts = passed ? 50 : 15;
    await User.findByIdAndUpdate(req.user.id, { $inc: { points: pts }, $addToSet: { completedTests: test._id } });

    if (passed && test.badgeOnCompletion) {
      await User.findByIdAndUpdate(req.user.id, {
        $push: { badges: { name: test.badgeOnCompletion, icon: '🏆', description: `Passed ${test.title}!` } }
      });
    }

    res.json({
      success: true,
      result: { score: earned, totalPoints: total, percentage, passed, correctAnswers: evaluated.filter(a => a.isCorrect).length, totalQuestions: test.questions.length, pointsEarned: pts, badgeEarned: passed ? test.badgeOnCompletion : null },
      questionFeedback: evaluated.map((a, i) => ({ question: test.questions[i].question, yourAnswer: a.answer, correctAnswer: test.questions[i].correctAnswer, isCorrect: a.isCorrect, explanation: test.questions[i].explanation }))
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// POST /api/tests  (create)
const createTest = async (req, res) => {
  try {
    const test = await Test.create({ ...req.body, createdBy: req.user.id });
    res.status(201).json({ success: true, test });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// POST /api/tests/seed
const seedTests = async (req, res) => {
  try {
    const tests = [
      {
        title: 'JavaScript Fundamentals', description: 'Test core JS knowledge', skill: 'JavaScript',
        difficulty: 'beginner', timeLimit: 20, passingScore: 60, badgeOnCompletion: 'JS Certified', createdBy: req.user.id,
        questions: [
          { question: 'What does "typeof null" return?', options: ['null', 'undefined', 'object', 'string'], correctAnswer: 'object', type: 'mcq', points: 10, explanation: 'typeof null is "object" due to a historical JS bug.' },
          { question: 'Which method adds element to end of array?', options: ['push()', 'pop()', 'shift()', 'unshift()'], correctAnswer: 'push()', type: 'mcq', points: 10, explanation: 'Array.push() adds to end of array.' },
          { question: 'What is a closure?', options: ['Function with no params', 'Function accessing outer scope variables', 'Way to close window', 'Forever loop'], correctAnswer: 'Function accessing outer scope variables', type: 'mcq', points: 15, explanation: 'Closures allow access to outer function scope variables.' },
          { question: 'Which is NOT a JS data type?', options: ['Boolean', 'Integer', 'String', 'Symbol'], correctAnswer: 'Integer', type: 'mcq', points: 10, explanation: 'JS uses "number" type, not "integer".' },
          { question: 'What does === check?', options: ['Value only', 'Type only', 'Value and type', 'Neither'], correctAnswer: 'Value and type', type: 'mcq', points: 10, explanation: 'Strict equality checks both value AND type.' }
        ]
      },
      {
        title: 'React.js Intermediate', description: 'Hooks, state management, and React patterns', skill: 'React',
        difficulty: 'intermediate', timeLimit: 25, passingScore: 70, badgeOnCompletion: 'React Pro', createdBy: req.user.id,
        questions: [
          { question: 'Which hook manages side effects?', options: ['useState', 'useEffect', 'useCallback', 'useMemo'], correctAnswer: 'useEffect', type: 'mcq', points: 10, explanation: 'useEffect handles side effects like API calls.' },
          { question: 'What is the purpose of key prop in lists?', options: ['Styling', 'Identify changed items', 'Accessibility', 'Required for all'], correctAnswer: 'Identify changed items', type: 'mcq', points: 10, explanation: 'Keys help React track list item changes efficiently.' },
          { question: 'What does useMemo do?', options: ['Memorizes state', 'Memoizes calculations', 'Creates callbacks', 'Saves to localStorage'], correctAnswer: 'Memoizes calculations', type: 'mcq', points: 15, explanation: 'useMemo caches expensive computation results.' },
          { question: 'When does useEffect run with empty array []?', options: ['Every render', 'Only on mount', 'Only on unmount', 'Never'], correctAnswer: 'Only on mount', type: 'mcq', points: 15, explanation: 'Empty dependency array means effect runs once after initial render.' }
        ]
      },
      {
        title: 'Python Basics', description: 'Core Python programming concepts', skill: 'Python',
        difficulty: 'beginner', timeLimit: 20, passingScore: 60, badgeOnCompletion: 'Python Starter', createdBy: req.user.id,
        questions: [
          { question: 'Which of these is a mutable data type in Python?', options: ['tuple', 'string', 'list', 'int'], correctAnswer: 'list', type: 'mcq', points: 10, explanation: 'Lists are mutable; tuples and strings are immutable.' },
          { question: 'What does len() function do?', options: ['Returns type', 'Returns length', 'Converts to list', 'Sorts elements'], correctAnswer: 'Returns length', type: 'mcq', points: 10, explanation: 'len() returns the number of items in an object.' },
          { question: 'Which keyword is used to define a function in Python?', options: ['function', 'def', 'fun', 'define'], correctAnswer: 'def', type: 'mcq', points: 10, explanation: 'Python uses "def" keyword to define functions.' }
        ]
      }
    ];
    await Test.insertMany(tests);
    res.json({ success: true, message: 'Sample tests seeded!' });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

module.exports = { getTests, getTest, submitTest, createTest, seedTests };
