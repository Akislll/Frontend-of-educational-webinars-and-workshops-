import React from 'react';
import { useNavigate } from 'react-router';
import { GraduationCap, Clock, CheckCircle, Award, BookOpen } from 'lucide-react';

const ExamCard = ({ exam, webinar, result, onTakeExam }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (result) {
      navigate(`/user/exam-result/${exam.id}`);
    } else if (onTakeExam) {
      onTakeExam(exam.id);
    } else {
      navigate(`/user/take-exam/${exam.id}`);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all">
      <div className="p-6">
        <div className="flex items-start gap-4 mb-4">
          <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1 truncate">
              {exam.title}
            </h3>
            {exam.description && (
              <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                {exam.description}
              </p>
            )}
            {webinar && (
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                From: {webinar.title}
              </p>
            )}
          </div>
        </div>

        {/* Exam Stats */}
        <div className="flex flex-wrap gap-3 mb-4">
          <div className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400">
            <Clock className="w-4 h-4" />
            <span>{exam.timeLimit} min</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400">
            <BookOpen className="w-4 h-4" />
            <span>{exam.questions.length} questions</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400">
            <Award className="w-4 h-4" />
            <span>Pass: {exam.passingScore}%</span>
          </div>
        </div>

        {/* Result Badge or Action Button */}
        {result ? (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Your Score
              </p>
              <div className="flex items-center gap-2">
                <span className={`text-2xl font-bold ${
                  result.passed 
                    ? 'text-green-600 dark:text-green-400' 
                    : 'text-red-600 dark:text-red-400'
                }`}>
                  {result.percentage}%
                </span>
                {result.passed && (
                  <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                )}
              </div>
            </div>
            <button
              onClick={handleClick}
              className="px-4 py-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors font-medium"
            >
              View Result
            </button>
          </div>
        ) : (
          <button
            onClick={handleClick}
            className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Take Exam
          </button>
        )}
      </div>
    </div>
  );
};

export default ExamCard;
