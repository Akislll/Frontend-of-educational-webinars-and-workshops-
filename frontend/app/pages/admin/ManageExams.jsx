import React, { useState } from 'react';
import { Plus, Search, Edit2, Trash2, Eye, FileText, Award, Clock, CheckCircle } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import AdminLayout from '../../layouts/AdminLayout';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import { toast } from 'sonner';

const ManageExams = () => {
  const { exams, webinars, examResults, addExam, updateExam, deleteExam, users } = useData();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showResultsModal, setShowResultsModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedExam, setSelectedExam] = useState(null);
  const [formData, setFormData] = useState({
    webinarId: '',
    title: '',
    description: '',
    timeLimit: 30,
    passingScore: 60,
    questions: [
      {
        id: Date.now().toString(),
        question: '',
        options: ['', '', '', ''],
        correctAnswer: 0
      }
    ]
  });

  const filteredExams = exams.filter(exam =>
    exam.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    exam.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleQuestionChange = (index, field, value) => {
    setFormData(prev => {
      const questions = [...prev.questions];
      questions[index] = { ...questions[index], [field]: value };
      return { ...prev, questions };
    });
  };

  const handleOptionChange = (qIndex, oIndex, value) => {
    setFormData(prev => {
      const questions = [...prev.questions];
      questions[qIndex].options[oIndex] = value;
      return { ...prev, questions };
    });
  };

  const addQuestion = () => {
    setFormData(prev => ({
      ...prev,
      questions: [
        ...prev.questions,
        {
          id: Date.now().toString(),
          question: '',
          options: ['', '', '', ''],
          correctAnswer: 0
        }
      ]
    }));
  };

  const removeQuestion = (index) => {
    if (formData.questions.length > 1) {
      setFormData(prev => ({
        ...prev,
        questions: prev.questions.filter((_, i) => i !== index)
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validation
    if (!formData.webinarId || !formData.title) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Validate questions
    const invalidQuestion = formData.questions.find(q =>
      !q.question || q.options.some(opt => !opt)
    );

    if (invalidQuestion) {
      toast.error('Please fill in all questions and options');
      return;
    }

    if (showEditModal && selectedExam) {
      updateExam(selectedExam.id, formData);
      toast.success('Exam updated successfully!');
      setShowEditModal(false);
    } else {
      const webinar = webinars.find(w => w.id === formData.webinarId);
      addExam({
        ...formData,
        createdBy: user.id,
        instructor: webinar?.instructor || 'Unknown'
      });
      toast.success('Exam created successfully!');
      setShowCreateModal(false);
    }

    resetForm();
  };

  const resetForm = () => {
    setFormData({
      webinarId: '',
      title: '',
      description: '',
      timeLimit: 30,
      passingScore: 60,
      questions: [
        {
          id: Date.now().toString(),
          question: '',
          options: ['', '', '', ''],
          correctAnswer: 0
        }
      ]
    });
    setSelectedExam(null);
  };

  const handleEdit = (exam) => {
    setSelectedExam(exam);
    setFormData({
      webinarId: exam.webinarId,
      title: exam.title,
      description: exam.description || '',
      timeLimit: exam.timeLimit,
      passingScore: exam.passingScore,
      questions: exam.questions
    });
    setShowEditModal(true);
  };

  const handleDelete = () => {
    deleteExam(selectedExam.id);
    toast.success('Exam deleted successfully!');
    setShowDeleteDialog(false);
    setSelectedExam(null);
  };

  const handleViewResults = (exam) => {
    setSelectedExam(exam);
    setShowResultsModal(true);
  };

  const getExamResults = (examId) => {
    return examResults.filter(r => String(r.examId) === String(examId));
  };

  const getPassRate = (examId) => {
    const results = getExamResults(examId);
    if (results.length === 0) return 0;
    const passedCount = results.filter(r => r.passed).length;
    return Math.round((passedCount / results.length) * 100);
  };

  const getAverageScore = (examId) => {
    const results = getExamResults(examId);
    if (results.length === 0) return 0;
    const totalScore = results.reduce((sum, r) => sum + r.percentage, 0);
    return Math.round(totalScore / results.length);
  };

  return (
    <AdminLayout>
      <div className="p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Exam Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Create and manage exams for webinars, set passing criteria, and view student results
          </p>
        </div>

        {/* Search and Actions */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search exams..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Create Exam
          </button>
        </div>

        {/* Exams List */}
        <div className="grid gap-4">
          {filteredExams.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
              <FileText className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600 dark:text-gray-400 text-lg mb-2">
                {searchTerm ? 'No exams found' : 'No exams created yet'}
              </p>
              <p className="text-gray-500 dark:text-gray-500 mb-4">
                {searchTerm ? 'Try adjusting your search terms' : 'Create your first exam to get started'}
              </p>
              {!searchTerm && (
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
                >
                  <Plus className="w-5 h-5" />
                  Create First Exam
                </button>
              )}
            </div>
          ) : (
            filteredExams.map(exam => {
              const webinar = webinars.find(w => String(w.id) === String(exam.webinarId));
              const results = getExamResults(exam.id);
              const passRate = getPassRate(exam.id);
              const avgScore = getAverageScore(exam.id);

              return (
                <div
                  key={exam.id}
                  className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-start gap-3 mb-2">
                        <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-1" />
                        <div className="flex-1">
                          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">
                            {exam.title}
                          </h3>
                          {exam.description && (
                            <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">
                              {exam.description}
                            </p>
                          )}
                          {webinar && (
                            <p className="text-sm text-gray-500 dark:text-gray-500">
                              For: <span className="text-blue-600 dark:text-blue-400 font-medium">{webinar.title}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Exam Stats */}
                      <div className="flex flex-wrap gap-4 mt-4">
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600 dark:text-gray-400">
                            {exam.timeLimit} minutes
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600 dark:text-gray-400">
                            {exam.questions.length} questions
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Award className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600 dark:text-gray-400">
                            Pass: {exam.passingScore}%
                          </span>
                        </div>
                      </div>

                      {/* Results Stats */}
                      {results.length > 0 && (
                        <div className="flex flex-wrap gap-4 mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                          <div className="text-sm">
                            <span className="text-gray-500 dark:text-gray-500">Attempts: </span>
                            <span className="text-gray-900 dark:text-white font-semibold">{results.length}</span>
                          </div>
                          <div className="text-sm">
                            <span className="text-gray-500 dark:text-gray-500">Pass Rate: </span>
                            <span className={`font-semibold ${passRate >= 70 ? 'text-green-600 dark:text-green-400' : 'text-amber-600 dark:text-amber-400'}`}>
                              {passRate}%
                            </span>
                          </div>
                          <div className="text-sm">
                            <span className="text-gray-500 dark:text-gray-500">Avg Score: </span>
                            <span className="text-gray-900 dark:text-white font-semibold">{avgScore}%</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap gap-2 lg:flex-col">
                      <button
                        onClick={() => handleViewResults(exam)}
                        className="flex items-center gap-2 px-4 py-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        View Results
                      </button>
                      <button
                        onClick={() => handleEdit(exam)}
                        className="flex items-center gap-2 px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          setSelectedExam(exam);
                          setShowDeleteDialog(true);
                        }}
                        className="flex items-center gap-2 px-4 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Create/Edit Exam Modal */}
        {(showCreateModal || showEditModal) && (
          <Modal
            isOpen={showCreateModal || showEditModal}
            onClose={() => {
              showCreateModal ? setShowCreateModal(false) : setShowEditModal(false);
              resetForm();
            }}
            title={showEditModal ? 'Edit Exam' : 'Create New Exam'}
          >
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Webinar *
                </label>
                <select
                  name="webinarId"
                  value={formData.webinarId}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select a webinar</option>
                  {webinars.map(webinar => (
                    <option key={webinar.id} value={webinar.id}>
                      {webinar.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Exam Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., React Fundamentals Final Exam"
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="3"
                  placeholder="Brief description of the exam"
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Time Limit (minutes)
                  </label>
                  <input
                    type="number"
                    name="timeLimit"
                    value={formData.timeLimit}
                    onChange={handleInputChange}
                    min="1"
                    required
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Passing Score (%)
                  </label>
                  <input
                    type="number"
                    name="passingScore"
                    value={formData.passingScore}
                    onChange={handleInputChange}
                    min="1"
                    max="100"
                    required
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Questions ({formData.questions.length})
                  </h3>
                  <button
                    type="button"
                    onClick={addQuestion}
                    className="flex items-center gap-2 px-4 py-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Add Question
                  </button>
                </div>

                <div className="space-y-6 max-h-[400px] overflow-y-auto pr-2">
                  {formData.questions.map((question, qIndex) => (
                    <div
                      key={question.id}
                      className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Question {qIndex + 1}
                        </label>
                        {formData.questions.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeQuestion(qIndex)}
                            className="text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 p-1 rounded"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <input
                        type="text"
                        value={question.question}
                        onChange={(e) => handleQuestionChange(qIndex, 'question', e.target.value)}
                        placeholder="Enter your question"
                        required
                        className="w-full px-4 py-2 mb-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                      />

                      <div className="space-y-2">
                        {question.options.map((option, oIndex) => (
                          <div key={oIndex} className="flex items-center gap-2">
                            <input
                              type="radio"
                              name={`correct-${qIndex}`}
                              checked={question.correctAnswer === oIndex}
                              onChange={() => handleQuestionChange(qIndex, 'correctAnswer', oIndex)}
                              className="w-4 h-4 text-blue-600"
                            />
                            <input
                              type="text"
                              value={option}
                              onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)}
                              placeholder={`Option ${oIndex + 1}`}
                              required
                              className="flex-1 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                        ))}
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                        Select the correct answer by clicking the radio button
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => {
                    showCreateModal ? setShowCreateModal(false) : setShowEditModal(false);
                    resetForm();
                  }}
                  className="flex-1 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
                >
                  {showEditModal ? 'Update Exam' : 'Create Exam'}
                </button>
              </div>
            </form>
          </Modal>
        )}

        {/* View Results Modal */}
        {showResultsModal && selectedExam && (
          <Modal
            isOpen={showResultsModal}
            onClose={() => {
              setShowResultsModal(false);
              setSelectedExam(null);
            }}
            title={`Student Results - ${selectedExam.title}`}
          >
            <div className="space-y-4">
              {getExamResults(selectedExam.id).length === 0 ? (
                <div className="text-center py-8">
                  <Award className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600 dark:text-gray-400">
                    No students have taken this exam yet
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[500px] overflow-y-auto">
                  {getExamResults(selectedExam.id).map(result => {
                    const student = users.find(u => u.id === result.userId);
                    return (
                      <div
                        key={result.id}
                        className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {student?.name || 'Unknown Student'}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              {student?.email}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className={`text-2xl font-bold ${result.passed ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                              {result.percentage}%
                            </p>
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              result.passed
                                ? 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                                : 'bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                            }`}>
                              {result.passed ? 'Passed' : 'Failed'}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                          <span>Score: {result.score}/{selectedExam.questions.length}</span>
                          <span>•</span>
                          <span>Time: {Math.floor(result.timeSpent / 60)}m {result.timeSpent % 60}s</span>
                          <span>•</span>
                          <span>{new Date(result.submittedAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </Modal>
        )}

        {/* Delete Confirmation */}
        {showDeleteDialog && selectedExam && (
          <ConfirmDialog
            isOpen={showDeleteDialog}
            onClose={() => {
              setShowDeleteDialog(false);
              setSelectedExam(null);
            }}
            onConfirm={handleDelete}
            title="Delete Exam"
            message={`Are you sure you want to delete "${selectedExam.title}"? This action cannot be undone and will also delete all student results.`}
            confirmText="Delete Exam"
            cancelText="Cancel"
          />
        )}
      </div>
    </AdminLayout>
  );
};

export default ManageExams;
