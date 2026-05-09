import { useState } from 'react';
import api from '../services/api.js';
import { Wand2, FileText, Target, Loader2, CheckCircle, Copy } from 'lucide-react';

const Tools = () => {
  const [activeTab, setActiveTab] = useState('summarize');
  
  // Summarizer state
  const [summaryInput, setSummaryInput] = useState('');
  const [summaryOutput, setSummaryOutput] = useState('');
  const [summaryLoading, setSummaryLoading] = useState(false);
  
  // Quiz Generator state
  const [quizInput, setQuizInput] = useState('');
  const [quizOutput, setQuizOutput] = useState([]);
  const [quizLoading, setQuizLoading] = useState(false);

  const handleSummarize = async () => {
    if (!summaryInput.trim()) return;
    setSummaryLoading(true);
    try {
      const res = await api.post('/ai/summarize', { text: summaryInput });
      setSummaryOutput(res.data.summary);
    } catch (err) {
      setSummaryOutput('Error generating summary. Please try again.');
    } finally {
      setSummaryLoading(false);
    }
  };

  const handleGenerateQuiz = async () => {
    if (!quizInput.trim()) return;
    setQuizLoading(true);
    try {
      const res = await api.post('/ai/generate-quiz', { text: quizInput });
      setQuizOutput(res.data.questions || []);
    } catch (err) {
      setQuizOutput([]);
    } finally {
      setQuizLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const tabs = [
    { id: 'summarize', label: 'AI Summarizer', icon: FileText },
    { id: 'quizgen', label: 'Auto Quiz Generator', icon: Target },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-dark">AI Tools</h2>
        <p className="text-gray-500 mt-1">Smart tools to boost your study efficiency</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-white p-1.5 rounded-xl border border-gray-200 w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id 
                ? 'bg-primary text-white shadow-sm' 
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Summarizer */}
      {activeTab === 'summarize' && (
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
              <FileText className="text-blue-600" size={20} />
            </div>
            <div>
              <h3 className="font-bold text-dark">AI Summarizer</h3>
              <p className="text-sm text-gray-500">Paste your notes and get clean bullet points</p>
            </div>
          </div>

          <textarea
            value={summaryInput}
            onChange={(e) => setSummaryInput(e.target.value)}
            placeholder="Paste your long notes, textbook content, or lecture material here..."
            className="input-field min-h-[160px] resize-y mb-4"
          />

          <div className="flex items-center gap-3">
            <button
              onClick={handleSummarize}
              disabled={summaryLoading || !summaryInput.trim()}
              className="btn-primary flex items-center gap-2 disabled:opacity-50"
            >
              {summaryLoading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Wand2 size={18} />
              )}
              {summaryLoading ? 'Summarizing...' : 'Summarize'}
            </button>
            
            {summaryOutput && (
              <button
                onClick={() => copyToClipboard(summaryOutput)}
                className="btn-secondary flex items-center gap-2 text-sm"
              >
                <Copy size={16} />
                Copy
              </button>
            )}
          </div>

          {summaryOutput && (
            <div className="mt-6 p-6 bg-gray-50 rounded-xl border-l-4 border-primary">
              <h4 className="font-bold text-dark mb-3 flex items-center gap-2">
                <CheckCircle size={18} className="text-primary" />
                Summary
              </h4>
              <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                {summaryOutput}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Quiz Generator */}
      {activeTab === 'quizgen' && (
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center">
              <Target className="text-purple-600" size={20} />
            </div>
            <div>
              <h3 className="font-bold text-dark">Auto Quiz Generator</h3>
              <p className="text-sm text-gray-500">Convert your study material into quiz questions</p>
            </div>
          </div>

          <textarea
            value={quizInput}
            onChange={(e) => setQuizInput(e.target.value)}
            placeholder="Paste your study material here. The AI will generate multiple-choice questions from it..."
            className="input-field min-h-[160px] resize-y mb-4"
          />

          <button
            onClick={handleGenerateQuiz}
            disabled={quizLoading || !quizInput.trim()}
            className="btn-primary flex items-center gap-2 disabled:opacity-50"
          >
            {quizLoading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Wand2 size={18} />
            )}
            {quizLoading ? 'Generating...' : 'Generate Quiz'}
          </button>

          {quizOutput.length > 0 && (
            <div className="mt-6 space-y-4">
              <h4 className="font-bold text-dark flex items-center gap-2">
                <CheckCircle size={18} className="text-primary" />
                Generated Questions
              </h4>
              {quizOutput.map((q, idx) => (
                <div key={idx} className="p-5 bg-gray-50 rounded-xl border border-gray-100">
                  <p className="font-semibold text-dark mb-3">
                    <span className="bg-primary/10 text-primary text-xs px-2 py-0.5 rounded mr-2">Q{idx + 1}</span>
                    {q.question}
                  </p>
                  <div className="space-y-2">
                    {q.options.map((opt, oIdx) => (
                      <div 
                        key={oIdx} 
                        className={`text-sm px-3 py-2 rounded-lg ${
                          oIdx === q.correctAnswer 
                            ? 'bg-green-50 text-green-700 border border-green-200' 
                            : 'bg-white text-gray-600 border border-gray-100'
                        }`}
                      >
                        {String.fromCharCode(65 + oIdx)}. {opt}
                        {oIdx === q.correctAnswer && (
                          <span className="ml-2 text-xs font-bold">✓ Correct</span>
                        )}
                      </div>
                    ))}
                  </div>
                  {q.explanation && (
                    <p className="text-xs text-gray-500 mt-3 italic">
                      💡 {q.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Tools;
