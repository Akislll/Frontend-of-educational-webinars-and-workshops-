import React, { useRef } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Award, CheckCircle, XCircle, Clock, Download, Share2, Home } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import UserLayout from '../../layouts/UserLayout';
import { toast } from 'sonner';

const ExamResult = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const certificateRef = useRef(null);
  const { getExamById, examResults, getWebinarById } = useData();
  const { user } = useAuth();
  
  const exam = getExamById(id);
  const result = examResults.find(r => 
    String(r.examId) === String(id) && r.userId === user.id
  );
  const webinar = exam ? getWebinarById(exam.webinarId) : null;

  if (!exam || !result) {
    return (
      <UserLayout>
        <div className="p-8">
          <div className="text-center py-12">
            <XCircle className="w-16 h-16 mx-auto text-red-500 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Result Not Found
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              No results found for this exam.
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

  const handleDownloadCertificate = () => {
    const element = certificateRef.current;
    if (!element) return;

    // Create a simple text-based certificate download
    const certificateText = `
CERTIFICATE OF COMPLETION

This is to certify that

${user.name}

has successfully completed the examination

${exam.title}

Score: ${result.percentage}%
Date: ${new Date(result.submittedAt).toLocaleDateString()}

Issued by: EduWeb Connect
    `;

    const blob = new Blob([certificateText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Certificate-${exam.title.replace(/\s+/g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast.success('Certificate downloaded successfully!');
  };

  const handleShare = () => {
    const shareText = `I just ${result.passed ? 'passed' : 'completed'} the "${exam.title}" exam with a score of ${result.percentage}% on EduWeb Connect! 🎓`;
    
    if (navigator.share) {
      navigator.share({
        title: 'Exam Result',
        text: shareText,
      }).catch(() => {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(shareText);
        toast.success('Result text copied to clipboard!');
      });
    } else {
      navigator.clipboard.writeText(shareText);
      toast.success('Result text copied to clipboard!');
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <UserLayout>
      <div className="p-8">
        <div className="max-w-4xl mx-auto">
          {/* Result Summary */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 mb-6">
            <div className="text-center mb-8">
              {result.passed ? (
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/20 mb-4">
                  <CheckCircle className="w-12 h-12 text-green-600 dark:text-green-400" />
                </div>
              ) : (
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-red-100 dark:bg-red-900/20 mb-4">
                  <XCircle className="w-12 h-12 text-red-600 dark:text-red-400" />
                </div>
              )}
              
              <h1 className={`text-3xl font-bold mb-2 ${
                result.passed 
                  ? 'text-green-600 dark:text-green-400' 
                  : 'text-red-600 dark:text-red-400'
              }`}>
                {result.passed ? 'Congratulations! You Passed! 🎉' : 'Keep Learning!'}
              </h1>
              
              <p className="text-gray-600 dark:text-gray-400 text-lg">
                {exam.title}
              </p>
            </div>

            {/* Score Display */}
            <div className="flex justify-center mb-8">
              <div className="relative inline-flex items-center justify-center w-48 h-48">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="none"
                    className="text-gray-200 dark:text-gray-700"
                  />
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 88}`}
                    strokeDashoffset={`${2 * Math.PI * 88 * (1 - result.percentage / 100)}`}
                    className={result.passed ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={`text-5xl font-bold ${
                    result.passed 
                      ? 'text-green-600 dark:text-green-400' 
                      : 'text-red-600 dark:text-red-400'
                  }`}>
                    {result.percentage}%
                  </span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {result.score}/{exam.questions.length} correct
                  </span>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Time Taken</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">
                  {formatTime(result.timeSpent)}
                </p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Passing Score</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">
                  {exam.passingScore}%
                </p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Submitted</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">
                  {new Date(result.submittedAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3 justify-center">
              {result.passed && (
                <button
                  onClick={handleDownloadCertificate}
                  className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
                >
                  <Download className="w-5 h-5" />
                  Download Certificate
                </button>
              )}
              <button
                onClick={handleShare}
                className="flex items-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <Share2 className="w-5 h-5" />
                Share Result
              </button>
              <button
                onClick={() => navigate('/user/dashboard')}
                className="flex items-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <Home className="w-5 h-5" />
                Back to Dashboard
              </button>
            </div>
          </div>

          {/* Certificate Preview (if passed) */}
          {result.passed && (
            <div
              ref={certificateRef}
              className="bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl border-4 border-blue-600 dark:border-blue-400 p-12 mb-6"
            >
              <div className="text-center">
                <Award className="w-20 h-20 mx-auto text-blue-600 dark:text-blue-400 mb-6" />
                
                <h2 className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-4">
                  Certificate of Completion
                </h2>
                
                <div className="mb-6">
                  <p className="text-gray-600 dark:text-gray-400 mb-2">
                    This is to certify that
                  </p>
                  <h3 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                    {user.name}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    has successfully completed the examination
                  </p>
                  <h4 className="text-2xl font-semibold text-blue-600 dark:text-blue-400 mb-4">
                    {exam.title}
                  </h4>
                  {webinar && (
                    <p className="text-gray-600 dark:text-gray-400 mb-2">
                      from the webinar: <span className="font-medium">{webinar.title}</span>
                    </p>
                  )}
                </div>

                <div className="flex justify-center gap-12 mb-6">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Score</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {result.percentage}%
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Date</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {new Date(result.submittedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="border-t-2 border-gray-300 dark:border-gray-600 pt-6">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Issued by EduWeb Connect
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                    Certificate ID: {result.id}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Detailed Results */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              Detailed Results
            </h2>
            
            <div className="space-y-6">
              {exam.questions.map((question, index) => {
                const isCorrect = result.answers[index] === question.correctAnswer;
                const userAnswer = result.answers[index];
                
                return (
                  <div
                    key={index}
                    className={`p-6 rounded-xl border-2 ${
                      isCorrect
                        ? 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/10'
                        : 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/10'
                    }`}
                  >
                    <div className="flex items-start gap-3 mb-4">
                      {isCorrect ? (
                        <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-6 h-6 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                          Question {index + 1}: {question.question}
                        </h3>
                        
                        <div className="space-y-2">
                          {question.options.map((option, optIndex) => {
                            const isUserAnswer = userAnswer === optIndex;
                            const isCorrectAnswer = question.correctAnswer === optIndex;
                            
                            return (
                              <div
                                key={optIndex}
                                className={`p-3 rounded-lg ${
                                  isCorrectAnswer
                                    ? 'bg-green-100 dark:bg-green-900/20 border-2 border-green-500'
                                    : isUserAnswer
                                    ? 'bg-red-100 dark:bg-red-900/20 border-2 border-red-500'
                                    : 'bg-white dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600'
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  {isCorrectAnswer && (
                                    <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                                  )}
                                  {isUserAnswer && !isCorrectAnswer && (
                                    <XCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
                                  )}
                                  <span className={`${
                                    isCorrectAnswer
                                      ? 'text-green-900 dark:text-green-200 font-medium'
                                      : isUserAnswer
                                      ? 'text-red-900 dark:text-red-200 font-medium'
                                      : 'text-gray-700 dark:text-gray-300'
                                  }`}>
                                    {option}
                                  </span>
                                  {isCorrectAnswer && (
                                    <span className="ml-auto text-xs text-green-600 dark:text-green-400 font-medium">
                                      Correct Answer
                                    </span>
                                  )}
                                  {isUserAnswer && !isCorrectAnswer && (
                                    <span className="ml-auto text-xs text-red-600 dark:text-red-400 font-medium">
                                      Your Answer
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </UserLayout>
  );
};

export default ExamResult;
