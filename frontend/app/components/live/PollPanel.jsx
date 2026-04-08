import React, { useState } from 'react';
import { BarChart3, X, Check } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';

const PollPanel = ({ webinarId, isHost, onClose }) => {
  const { getWebinarPolls, createPoll, votePoll, closePoll } = useData();
  const { currentUser } = useAuth();
  const [showCreatePoll, setShowCreatePoll] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);

  const polls = getWebinarPolls(webinarId);
  const pollsList = Object.values(polls);
  const activePoll = pollsList.find(p => p.isActive);

  const handleCreatePoll = (e) => {
    e.preventDefault();
    if (!pollQuestion.trim() || pollOptions.filter(o => o.trim()).length < 2) return;

    createPoll(webinarId, {
      question: pollQuestion.trim(),
      options: pollOptions.filter(o => o.trim())
    });

    setPollQuestion('');
    setPollOptions(['', '']);
    setShowCreatePoll(false);
  };

  const handleVote = (pollId, optionIndex) => {
    votePoll(webinarId, pollId, currentUser.id, optionIndex);
  };

  const handleClosePoll = (pollId) => {
    closePoll(webinarId, pollId);
  };

  const getPollResults = (poll) => {
    const totalVotes = Object.keys(poll.votes || {}).length;
    return poll.options.map((option, index) => {
      const votes = Object.values(poll.votes || {}).filter(v => v === index).length;
      const percentage = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
      return { option, votes, percentage };
    });
  };

  return (
    <div className="absolute right-0 top-0 bottom-0 w-80 bg-white dark:bg-slate-800 border-l border-gray-200 dark:border-slate-700 shadow-xl z-10">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 dark:border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">Polls</h3>
        </div>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
        >
          ×
        </button>
      </div>

      {/* Content */}
      <div className="overflow-y-auto h-full pb-20 p-4">
        {isHost && !showCreatePoll && (
          <button
            onClick={() => setShowCreatePoll(true)}
            className="w-full px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors mb-4"
          >
            Create New Poll
          </button>
        )}

        {showCreatePoll && (
          <div className="mb-4 p-4 rounded-lg bg-gray-50 dark:bg-slate-700">
            <form onSubmit={handleCreatePoll} className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Question
                </label>
                <input
                  type="text"
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                  placeholder="Enter your question"
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Options
                </label>
                {pollOptions.map((option, index) => (
                  <input
                    key={index}
                    type="text"
                    value={option}
                    onChange={(e) => {
                      const newOptions = [...pollOptions];
                      newOptions[index] = e.target.value;
                      setPollOptions(newOptions);
                    }}
                    placeholder={`Option ${index + 1}`}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-600 mb-2"
                    required
                  />
                ))}
                <button
                  type="button"
                  onClick={() => setPollOptions([...pollOptions, ''])}
                  className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400"
                >
                  + Add Option
                </button>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreatePoll(false)}
                  className="flex-1 px-3 py-2 rounded-lg bg-gray-200 dark:bg-slate-600 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-slate-500 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                >
                  Launch Poll
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Active/Recent Polls */}
        <div className="space-y-4">
          {pollsList.length === 0 ? (
            <div className="text-center text-gray-400 text-sm py-8">
              No polls yet
            </div>
          ) : (
            pollsList.map((poll) => {
              const results = getPollResults(poll);
              const hasVoted = poll.votes && poll.votes[currentUser.id] !== undefined;
              const userVote = poll.votes ? poll.votes[currentUser.id] : null;

              return (
                <div
                  key={poll.id}
                  className="p-4 rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800"
                >
                  <div className="flex items-start justify-between mb-3">
                    <h4 className="font-medium text-gray-900 dark:text-gray-100">
                      {poll.question}
                    </h4>
                    {poll.isActive && (
                      <span className="px-2 py-1 text-xs rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400">
                        Active
                      </span>
                    )}
                  </div>

                  <div className="space-y-2">
                    {results.map((result, index) => (
                      <div key={index}>
                        {poll.isActive && !hasVoted ? (
                          <button
                            onClick={() => handleVote(poll.id, index)}
                            className="w-full text-left px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-600 transition-colors"
                          >
                            {result.option}
                          </button>
                        ) : (
                          <div className="relative">
                            <div className="flex items-center justify-between px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-600 relative z-10">
                              <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-900 dark:text-gray-100">
                                  {result.option}
                                </span>
                                {userVote === index && (
                                  <Check className="w-4 h-4 text-blue-600" />
                                )}
                              </div>
                              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                {result.percentage}%
                              </span>
                            </div>
                            <div
                              className="absolute inset-0 bg-blue-100 dark:bg-blue-900/30 rounded-lg transition-all"
                              style={{ width: `${result.percentage}%` }}
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {isHost && poll.isActive && (
                    <button
                      onClick={() => handleClosePoll(poll.id)}
                      className="w-full mt-3 px-3 py-1.5 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 text-sm font-medium transition-colors"
                    >
                      End Poll
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default PollPanel;
