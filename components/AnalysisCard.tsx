import React from 'react';

interface AnalysisCardProps {
  analysis: string;
}

const AnalysisCard: React.FC<AnalysisCardProps> = ({ analysis }) => {
  const formattedAnalysis = analysis
    .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-gray-900 dark:text-white">$1</strong>')
    .replace(/\* (.*?)(?=\n\*|\n\n|$)/g, '<li class="flex items-start"><span class="h-6 flex items-center sm:h-7"><svg class="flex-shrink-0 h-5 w-5 text-blue-500" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" /></svg></span><p class="ml-2">$1</p></li>')
    .split('\n').filter(line => line.trim() !== '').join('<br />');

  return (
    <div className="bg-gray-50 dark:bg-gray-900/50 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Gemini Hava Durumu Analizi</h3>
      <div 
        className="prose prose-sm md:prose-base dark:prose-invert max-w-none space-y-3" 
        dangerouslySetInnerHTML={{ __html: `<ul class="space-y-3">${formattedAnalysis}</ul>` }} 
      />
    </div>
  );
};

export default AnalysisCard;