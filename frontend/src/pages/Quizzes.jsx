import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import { FileQuestion, CheckCircle, XCircle, ChevronDown, ChevronUp, Trophy, Clock, Plus, PenTool, Sparkles, X, Trash2 } from 'lucide-react';

const Quizzes = () => {
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [expandedExplanations, setExpandedExplanations] = useState({});
  
  // Manual Creation State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newQuiz, setNewQuiz] = useState({
    title: '',
    subject: '',
    difficulty: 'medium',
    questions: [{ question: '', options: ['', '', '', ''], correctAnswer: 0, explanation: '' }]
  });

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    try {
      const res = await api.get('/quizzes');
      setQuizzes(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = (quiz) => {
    setActiveQuiz(quiz);
    setSelectedAnswers({});
    setShowResults(false);
    setExpandedExplanations({});
  };

  const selectAnswer = (questionIndex, optionIndex) => {
    if (showResults) return;
    setSelectedAnswers(prev => ({ ...prev, [questionIndex]: optionIndex }));
  };

  const submitQuiz = async () => {
    setShowResults(true);
    if (activeQuiz) {
      try {
        await api.post(`/quizzes/${activeQuiz._id}/attempt`);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const toggleExplanation = (idx) => {
    setExpandedExplanations(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const getScore = () => {
    if (!activeQuiz) return 0;
    let correct = 0;
    activeQuiz.questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctAnswer) correct++;
    });
    return correct;
  };

  const getDifficultyColor = (diff) => {
    switch(diff) {
      case 'easy': return 'text-green-600 bg-green-50';
      case 'medium': return 'text-orange-600 bg-orange-50';
      case 'hard': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  // Manual Creation Handlers
  const handleAddQuestion = () => {
    setNewQuiz({
      ...newQuiz,
      questions: [...newQuiz.questions, { question: '', options: ['', '', '', ''], correctAnswer: 0, explanation: '' }]
    });
  };

  const handleRemoveQuestion = (index) => {
    const updated = newQuiz.questions.filter((_, i) => i !== index);
    setNewQuiz({ ...newQuiz, questions: updated });
  };

  const updateQuestion = (index, field, value) => {
    const updated = [...newQuiz.questions];
    updated[index][field] = value;
    setNewQuiz({ ...newQuiz, questions: updated });
  };

  const updateOption = (qIndex, optIndex, value) => {
    const updated = [...newQuiz.questions];
    updated[qIndex].options[optIndex] = value;
    setNewQuiz({ ...newQuiz, questions: updated });
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/quizzes', newQuiz);
      setShowCreateModal(false);
      fetchQuizzes();
      setNewQuiz({
        title: '', subject: '', difficulty: 'medium',
        questions: [{ question: '', options: ['', '', '', ''], correctAnswer: 0, explanation: '' }]
      });
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
      </div>
    );
  }

  if (activeQuiz) {
    const score = getScore();
    const total = activeQuiz.questions.length;
    const percentage = Math.round((score / total) * 100);

    return (
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <button 
            onClick={() => setActiveQuiz(null)}
            className="btn-secondary text-sm"
          >
            ← Back to Quizzes
          </button>
          {showResults && (
            <div className="flex items-center gap-3">
              <Trophy size={20} className={percentage >= 70 ? 'text-yellow-500' : 'text-gray-400'} />
              <span className="font-bold text-lg">
                {score}/{total} ({percentage}%)
              </span>
            </div>
          )}
        </div>

        <h2 className="text-2xl font-bold text-dark mb-2">{activeQuiz.title}</h2>
        <p className="text-gray-500 mb-6">{activeQuiz.subject} • {activeQuiz.difficulty}</p>

        <div className="space-y-6">
          {activeQuiz.questions.map((q, qIdx) => {
            const selected = selectedAnswers[qIdx];
            const isCorrect = selected === q.correctAnswer;
            
            return (
              <div key={qIdx} className="card">
                <div className="flex items-start gap-3 mb-4">
                  <span className="bg-primary/10 text-primary font-bold text-sm px-3 py-1 rounded-lg">
                    Q{qIdx + 1}
                  </span>
                  <p className="font-semibold text-dark text-lg">{q.question}</p>
                </div>

                <div className="space-y-2.5">
                  {q.options.map((opt, oIdx) => {
                    let optionClass = 'border-2 border-gray-200 hover:border-primary hover:bg-primary/5';
                    
                    if (showResults) {
                      if (oIdx === q.correctAnswer) {
                        optionClass = 'border-2 border-green-500 bg-green-50 text-green-700';
                      } else if (oIdx === selected && !isCorrect) {
                        optionClass = 'border-2 border-red-500 bg-red-50 text-red-700';
                      } else {
                        optionClass = 'border-2 border-gray-200 opacity-60';
                      }
                    } else if (selected === oIdx) {
                      optionClass = 'border-2 border-primary bg-primary/5 text-primary';
                    }

                    return (
                      <button
                        key={oIdx}
                        onClick={() => selectAnswer(qIdx, oIdx)}
                        className={`w-full text-left px-4 py-3.5 rounded-xl transition-all duration-200 text-sm ${optionClass}`}
                        disabled={showResults}
                      >
                        <div className="flex items-center justify-between">
                          <span>{String.fromCharCode(65 + oIdx)}. {opt}</span>
                          {showResults && oIdx === q.correctAnswer && (
                            <CheckCircle size={18} className="text-green-500" />
                          )}
                          {showResults && oIdx === selected && !isCorrect && (
                            <XCircle size={18} className="text-red-500" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {showResults && (
                  <div className="mt-4">
                    <button
                      onClick={() => toggleExplanation(qIdx)}
                      className="text-sm text-primary font-medium flex items-center gap-1 hover:underline"
                    >
                      {expandedExplanations[qIdx] ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      {expandedExplanations[qIdx] ? 'Hide Explanation' : 'Show Explanation'}
                    </button>
                    {expandedExplanations[qIdx] && (
                      <div className="mt-3 p-4 bg-gray-50 rounded-xl text-sm text-gray-600 leading-relaxed">
                        <span className="font-semibold text-dark">Explanation: </span>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {!showResults ? (
          <button
            onClick={submitQuiz}
            disabled={Object.keys(selectedAnswers).length < total}
            className="w-full btn-primary py-4 mt-6 text-lg disabled:opacity-50"
          >
            Submit Quiz ({Object.keys(selectedAnswers).length}/{total} answered)
          </button>
        ) : (
          <div className="mt-6 text-center">
            <p className="text-lg font-medium text-dark mb-4">
              {percentage >= 80 ? '🎉 Excellent work!' : percentage >= 60 ? '👍 Good job!' : '💪 Keep practicing!'}
            </p>
            <button onClick={() => setActiveQuiz(null)} className="btn-primary">
              Try Another Quiz
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-dark">Quizzes</h2>
          <p className="text-gray-500 mt-1">Test your knowledge and learn from detailed explanations</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowCreateModal(true)}
            className="btn-secondary flex items-center gap-2"
          >
            <PenTool size={18} />
            <span className="hidden sm:inline">Create Manually</span>
          </button>
          <button 
            onClick={() => navigate('/tools')}
            className="btn-primary flex items-center gap-2"
          >
            <Sparkles size={18} />
            <span className="hidden sm:inline">Generate with AI</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {quizzes.map((quiz) => (
          <div key={quiz._id} className="card hover:shadow-lg transition-all cursor-pointer border border-transparent hover:border-primary/20" onClick={() => startQuiz(quiz)}>
            <div className="flex items-center justify-between mb-3">
              <span className={`text-xs font-semibold px-3 py-1 rounded-full ${getDifficultyColor(quiz.difficulty)}`}>
                {quiz.difficulty}
              </span>
              <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-md">{quiz.subject}</span>
            </div>
            
            <h3 className="font-bold text-dark text-lg mb-2">{quiz.title}</h3>
            <p className="text-sm text-gray-500 mb-4">
              {quiz.questions?.length || 0} questions • Created by <span className="font-medium text-dark">{quiz.creator?.name}</span>
            </p>
            
            <div className="flex items-center justify-between text-sm text-gray-400 pt-3 border-t border-gray-100">
              <span className="flex items-center gap-1">
                <Trophy size={14} className="text-yellow-500" />
                {quiz.attempts || 0} attempts
              </span>
              <span className="flex items-center gap-1">
                <Clock size={14} className="text-blue-500" />
                ~{quiz.questions?.length * 2 || 5} min
              </span>
            </div>
          </div>
        ))}
      </div>

      {quizzes.length === 0 && (
        <div className="card text-center py-16 bg-gray-50/50 border-dashed border-2">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FileQuestion size={32} className="text-primary" />
          </div>
          <p className="text-dark font-bold text-lg">No quizzes yet</p>
          <p className="text-sm text-gray-500 mt-1 mb-8 max-w-sm mx-auto">
            Create your first quiz manually to test your friends, or let our AI generate one instantly from your study notes!
          </p>
          <div className="flex items-center justify-center gap-4">
            <button 
              onClick={() => setShowCreateModal(true)}
              className="btn-secondary inline-flex items-center gap-2"
            >
              <PenTool size={18} />
              Create Manually
            </button>
            <button 
              onClick={() => navigate('/tools')}
              className="btn-primary inline-flex items-center gap-2"
            >
              <Sparkles size={18} />
              Generate with AI
            </button>
          </div>
        </div>
      )}

      {/* Manual Quiz Creation Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="sticky top-0 bg-white border-b border-gray-100 p-6 flex justify-between items-center z-10">
              <h3 className="text-xl font-bold text-dark flex items-center gap-2">
                <PenTool className="text-primary" size={24} />
                Create Quiz Manually
              </h3>
              <button onClick={() => setShowCreateModal(false)} className="text-gray-400 hover:text-red-500 transition-colors">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleCreateSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-dark mb-1">Quiz Title</label>
                  <input required type="text" placeholder="e.g. Midterm Practice" value={newQuiz.title} onChange={e => setNewQuiz({...newQuiz, title: e.target.value})} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-dark mb-1">Subject</label>
                  <input required type="text" placeholder="e.g. Physics" value={newQuiz.subject} onChange={e => setNewQuiz({...newQuiz, subject: e.target.value})} className="input-field" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-dark mb-1">Difficulty</label>
                <select value={newQuiz.difficulty} onChange={e => setNewQuiz({...newQuiz, difficulty: e.target.value})} className="input-field cursor-pointer">
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-bold text-lg text-dark">Questions ({newQuiz.questions.length})</h4>
                  <button type="button" onClick={handleAddQuestion} className="text-sm font-semibold text-primary hover:text-primary-dark flex items-center gap-1">
                    <Plus size={16} /> Add Question
                  </button>
                </div>

                <div className="space-y-6">
                  {newQuiz.questions.map((q, qIndex) => (
                    <div key={qIndex} className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                      <div className="flex justify-between items-start mb-3">
                        <span className="bg-primary text-white text-xs font-bold px-2 py-1 rounded-md">Question {qIndex + 1}</span>
                        {newQuiz.questions.length > 1 && (
                          <button type="button" onClick={() => handleRemoveQuestion(qIndex)} className="text-red-400 hover:text-red-600">
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                      
                      <input required type="text" placeholder="Enter your question..." value={q.question} onChange={e => updateQuestion(qIndex, 'question', e.target.value)} className="input-field mb-4 bg-white" />
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                        {q.options.map((opt, optIndex) => (
                          <div key={optIndex} className="flex items-center gap-2">
                            <input type="radio" name={`correct-${qIndex}`} checked={q.correctAnswer === optIndex} onChange={() => updateQuestion(qIndex, 'correctAnswer', optIndex)} className="w-4 h-4 text-primary" />
                            <input required type="text" placeholder={`Option ${String.fromCharCode(65 + optIndex)}`} value={opt} onChange={e => updateOption(qIndex, optIndex, e.target.value)} className={`input-field bg-white py-2 ${q.correctAnswer === optIndex ? 'border-primary ring-1 ring-primary' : ''}`} />
                          </div>
                        ))}
                      </div>

                      <input required type="text" placeholder="Explanation (shown after answering)..." value={q.explanation} onChange={e => updateQuestion(qIndex, 'explanation', e.target.value)} className="input-field bg-white" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 sticky bottom-0 bg-white border-t border-gray-100 flex justify-end gap-3 mt-8">
                <button type="button" onClick={() => setShowCreateModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Publish Quiz</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Quizzes;
