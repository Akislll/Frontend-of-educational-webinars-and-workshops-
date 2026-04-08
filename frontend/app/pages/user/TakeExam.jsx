import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Clock, AlertCircle, CheckCircle, Award } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import UserLayout from '../../layouts/UserLayout';
import { toast } from 'sonner';

const TakeExam = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getExamById, addExamResult, examResults } = useData();
  const { user } = useAuth();
  
  const exam = getExamById(id);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [examStarted, setExamStarted] = useState(false);
  const [examSubmitted, setExamSubmitted] = useState(false);

  // Check if user already took this exam
  const existingResult = examResults.find(r => 
    String(r.examId) === String(id) && r.userId === user.id
  );

  useEffect(() => {
    if (exam && examStarted) {
      setTimeRemaining(exam.timeLimit * 60); // Convert to seconds
    }
  }, [exam, examStarted]);

  useEffect(() => {
    if (!examStarted || examSubmitted) return;

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          handleSubmit(true); // Auto-submit when time runs out
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [examStarted, examSubmitted]);

  const handleStartExam = () => {
    setExamStarted(true);
    setAnswers(new Array(exam.questions.length).fill(-1));
  };

  const handleAnswerSelect = (questionIndex, optionIndex) => {
    const newAnswers = [...answers];
    newAnswers[questionIndex] = optionIndex;
    setAnswers(newAnswers);
  };

  const handleSubmit = (autoSubmit = false) => {
    if (!autoSubmit) {
      const unanswered = answers.filter(a => a === -1).length;
      if (unanswered > 0) {
        const confirm = window.confirm(
          `You have ${unanswered} unanswered question(s). Are you sure you want to submit?`
        );
        if (!confirm) return;
      }
    }

    // Calculate score
    let correctCount = 0;
    exam.questions.forEach((question, index) => {
      if (answers[index] === question.correctAnswer) {
        correctCount++;
      }
    });

    const score = correctCount;
    const percentage = Math.round((correctCount / exam.questions.length) * 100);
    const passed = percentage >= exam.passingScore;
    const timeSpent = (exam.timeLimit * 60) - timeRemaining;

    // Save result
    const result = addExamResult({
      examId: exam.id,
      webinarId: exam.webinarId,
      userId: user.id,
      answers,
      score,
      percentage,
      passed,
      timeSpent,
      submittedAt: new Date().toISOString()
    });

    setExamSubmitted(true);

    if (passed) {
      toast.success('Congratulations! You passed the exam! 🎉');
    } else {
      toast.error('You did not pass this time. Keep learning!');
    }

    // Navigate to results page
    setTimeout(() => {
      navigate(`/user/exam/${id}/result`);
    }, 1500);
  };

  if (!exam) {
    return (
      <UserLayout>
        <div className="p-8">
          <div className="text-center py-12">
            <AlertCircle className="w-16 h-16 mx-auto text-red-500 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Exam Not Found
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              The exam you're looking for doesn't exist.
            </p>
            <button
              onClick={() => navigate('/user/dashboard')}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </UserLayout>
    );
  }

  if (existingResult && !examStarted) {
    return (
      <UserLayout>
        <div className="p-8">
          <div className="max-w-2xl mx-auto text-center py-12">
            <CheckCircle className="w-16 h-16 mx-auto text-blue-600 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              You've Already Taken This Exam
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              You can view your results below.
            </p>
            <button
              onClick={() => navigate(`/user/exam/${id}/result`)}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700"
            >
              View Results
            </button>
          </div>
        </div>
      </UserLayout>
    );
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((currentQuestion + 1) / exam.questions.length) * 100;
  const answeredCount = answers.filter(a => a !== -1).length;

  return (
    <UserLayout>
      <div className="p-8">
        {!examStarted ? (
          // Pre-exam information
          <div className="max-w-3xl mx-auto">
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8">
              <div className="text-center mb-8">
                <Award className="w-16 h-16 mx-auto text-blue-600 dark:text-blue-400 mb-4" />
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                  {exam.title}
                </h1>
                {exam.description && (
                  <p className="text-gray-600 dark:text-gray-400">
                    {exam.description}
                  </p>
                )}
              </div>

              <div className="grid md:grid-cols-3 gap-6 mb-8">
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 text-center">
                  <Clock className="w-8 h-8 mx-auto text-blue-600 dark:text-blue-400 mb-2" />
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Time Limit</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {exam.timeLimit} min
                  </p>
                </div>
                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-4 text-center">
                  <CheckCircle className="w-8 h-8 mx-auto text-purple-600 dark:text-purple-400 mb-2" />
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Questions</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {exam.questions.length}
                  </p>
                </div>
                <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 text-center">
                  <Award className="w-8 h-8 mx-auto text-green-600 dark:text-green-400 mb-2" />
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Pass Score</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {exam.passingScore}%
                  </p>
                </div>
              </div>

              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 mb-8">
                <div className="flex gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h3 className="font-semibold text-amber-900 dark:text-amber-200 mb-2">
                      Important Instructions
                    </h3>
                    <ul className="space-y-1 text-sm text-amber-800 dark:text-amber-300">
                      <li>• You will have {exam.timeLimit} minutes to complete the exam</li>
                      <li>• The exam will auto-submit when time runs out</li>
                      <li>• You can only take this exam once</li>
                      <li>• Make sure you have a stable internet connection</li>
                      <li>• You need {exam.passingScore}% to pass and get a certificate</li>
                    </ul>
                  </div>
                </div>
              </div>

              <button
                onClick={handleStartExam}
                className="w-full px-6 py-4 bg-blue-600 text-white text-lg font-semibold rounded-xl hover:bg-blue-700 transition-colors"
              >
                Start Exam
              </button>
            </div>
          </div>
        ) : (
          // Exam in progress
          <div className="max-w-4xl mx-auto">
            {/* Timer and Progress Bar */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6 sticky top-0 z-10 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    {exam.title}
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Question {currentQuestion + 1} of {exam.questions.length} • {answeredCount} answered
                  </p>
                </div>
                <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${
                  timeRemaining < 60 
                    ? 'bg-red-100 dark:bg-red-900/20' 
                    : timeRemaining < 300 
                    ? 'bg-amber-100 dark:bg-amber-900/20' 
                    : 'bg-blue-100 dark:bg-blue-900/20'
                }`}>
                  <Clock className={`w-5 h-5 ${
                    timeRemaining < 60 
                      ? 'text-red-600 dark:text-red-400' 
                      : timeRemaining < 300 
                      ? 'text-amber-600 dark:text-amber-400' 
                      : 'text-blue-600 dark:text-blue-400'
                  }`} />
                  <span className={`text-lg font-bold ${
                    timeRemaining < 60 
                      ? 'text-red-900 dark:text-red-200' 
                      : timeRemaining < 300 
                      ? 'text-amber-900 dark:text-amber-200' 
                      : 'text-blue-900 dark:text-blue-200'
                  }`}>
                    {formatTime(timeRemaining)}
                  </span>
                </div>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Question */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 mb-6">
              <div className="mb-6">
                <span className="inline-block px-3 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-sm font-medium rounded-full mb-4">
                  Question {currentQuestion + 1}
                </span>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {exam.questions[currentQuestion].question}
                </h3>
              </div>

              <div className="space-y-3">
                {exam.questions[currentQuestion].options.map((option, index) => (
                  <label
                    key={index}
                    className={`flex items-start gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      answers[currentQuestion] === index
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`question-${currentQuestion}`}
                      checked={answers[currentQuestion] === index}
                      onChange={() => handleAnswerSelect(currentQuestion, index)}
                      className="mt-1 w-5 h-5 text-blue-600"
                    />
                    <span className="flex-1 text-gray-900 dark:text-white">
                      {option}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
                disabled={currentQuestion === 0}
                className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>

              <div className="flex gap-2">
                {exam.questions.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentQuestion(index)}
                    className={`w-10 h-10 rounded-lg font-medium transition-all ${
                      index === currentQuestion
                        ? 'bg-blue-600 text-white'
                        : answers[index] !== -1
                        ? 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>

              {currentQuestion === exam.questions.length - 1 ? (
                <button
                  onClick={() => handleSubmit(false)}
                  className="px-8 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-semibold"
                >
                  Submit Exam
                </button>
              ) : (
                <button
                  onClick={() => setCurrentQuestion(prev => Math.min(exam.questions.length - 1, prev + 1))}
                  className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
                >
                  Next
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </UserLayout>
  );
};

export default TakeExam;
