import React, { useState, useCallback, useRef, useEffect } from 'react';
import html2canvas from 'html2canvas';
import type { IdeologyResult } from '../types';
import { LoadingScreen } from './LoadingScreen';
import { PoliticalCompassChart } from './PoliticalCompassChart';

interface ResultsScreenProps {
  results: IdeologyResult;
  onRetake: () => void;
}

const AnimatedBlock: React.FC<{ children: React.ReactNode, delay: number, className?: string }> = ({ children, delay, className }) => {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);
  return <div className={`transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'} ${className}`}>{children}</div>;
};

export const ResultsScreen: React.FC<ResultsScreenProps> = ({ results, onRetake }) => {
  const { economicScore, socialScore, ideology, scoreHistory } = results;
  const [shareStatus, setShareStatus] = useState<'idle' | 'loading' | 'copied' | 'error'>('idle');
  const resultsRef = useRef<HTMLDivElement>(null);

  const handleShare = useCallback(async () => {
    if (!resultsRef.current) return;
    setShareStatus('loading');

    try {
      const canvas = await html2canvas(resultsRef.current, {
          backgroundColor: '#111827',
          scale: 2,
          useCORS: true,
      });

      canvas.toBlob(async (blob) => {
        if (!blob) {
            setShareStatus('error');
            return;
        }
        
        const file = new File([blob], 'political_ideology_results.png', { type: 'image/png' });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
                title: 'My Political Ideology Results',
                text: `I'm a ${ideology.name}! Find out where you stand.`,
                files: [file],
            });
            setShareStatus('copied');
        } else {
            try {
                await navigator.clipboard.write([
                    new ClipboardItem({ 'image/png': blob })
                ]);
                setShareStatus('copied');
            } catch (err) {
                console.error('Failed to copy image to clipboard: ', err);
                setShareStatus('error');
            }
        }

        setTimeout(() => setShareStatus('idle'), 3000);

      }, 'image/png');

    } catch (err) {
      console.error('Failed to create canvas: ', err);
      setShareStatus('error');
      setTimeout(() => setShareStatus('idle'), 3000);
    }
  }, [ideology.name]);
  
  const getShareButtonText = () => {
      switch (shareStatus) {
          case 'loading': return 'Generating...';
          case 'copied': return 'Copied to Clipboard!';
          case 'error': return 'Error! Try Again';
          default: return 'Share Results as Image';
      }
  };

  return (
    <div className="w-full max-w-6xl mx-auto">
      <div ref={resultsRef} className="bg-gray-800/50 backdrop-blur-sm rounded-2xl shadow-2xl border border-gray-700 overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-gray-700">
          <AnimatedBlock delay={0}>
            <h1 className="text-3xl font-bold text-center text-white mb-2">Your Results</h1>
            <p className="text-center text-gray-400">Here's where you stand on the political compass.</p>
          </AnimatedBlock>
        </div>

        {/* Main Content */}
        <div className="p-6">
          <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
            
            {/* Chart Section */}
            <div className="space-y-4">
              <AnimatedBlock delay={100}>
                <h2 className="text-xl font-bold text-white mb-4">Political Compass</h2>
                <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-600 h-[400px]">
                  <PoliticalCompassChart economic={economicScore} social={socialScore} history={scoreHistory} />
                </div>
              </AnimatedBlock>
            </div>

            {/* Results Section */}
            <div className="space-y-6">
              
              {/* Ideology */}
              <AnimatedBlock delay={200}>
                <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-600">
                  <h2 className="text-2xl font-bold text-cyan-400 mb-3">{ideology.name}</h2>
                  <p className="text-gray-300 mb-4">{ideology.description}</p>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-gray-200">Economic Score:</span>
                      <span className="font-mono text-lg text-cyan-400">{economicScore.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-gray-200">Social Score:</span>
                      <span className="font-mono text-lg text-purple-400">{socialScore.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </AnimatedBlock>

              {/* Country Spotlight */}
              <AnimatedBlock delay={300}>
                <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-600">
                  <h3 className="text-lg font-bold text-white mb-3">Country Spotlight</h3>
                  <div className="mb-3">
                    <p className="text-xl font-semibold text-cyan-400">{ideology.country.name}</p>
                  </div>
                  <p className="text-gray-400 text-sm">{ideology.country.reasoning}</p>
                </div>
              </AnimatedBlock>

              {/* US Party Alignment */}
              <AnimatedBlock delay={400}>
                <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-600">
                  <h3 className="text-lg font-bold text-white mb-3">US Party Alignment</h3>
                  <p className="text-xl font-semibold text-cyan-400 mb-3">{ideology.usPartyAlignment.party}</p>
                  <div className="space-y-3 text-sm">
                    <div>
                      <strong className="text-gray-200">Reasoning: </strong>
                      <span className="text-gray-300">{ideology.usPartyAlignment.reasoning}</span>
                    </div>
                    <div>
                      <strong className="text-gray-200">Potential Disagreements: </strong>
                      <span className="text-gray-400">{ideology.usPartyAlignment.disagreements}</span>
                    </div>
                  </div>
                </div>
              </AnimatedBlock>

            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="p-6 border-t border-gray-700 bg-gray-800/30">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={onRetake}
              className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-8 rounded-full transition-all transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-cyan-500/50"
            >
              Retake the Test
            </button>
            <button
              onClick={handleShare}
              disabled={shareStatus !== 'idle'}
              className={`font-bold py-3 px-8 rounded-full transition-all transform hover:scale-105 focus:outline-none focus:ring-4 ${
                shareStatus === 'copied' ? 'bg-green-600 text-white cursor-not-allowed focus:ring-green-500/50' :
                shareStatus === 'error' ? 'bg-red-600 text-white focus:ring-red-500/50' :
                'bg-gray-600 hover:bg-gray-500 text-white focus:ring-gray-500/50 disabled:opacity-50'
              }`}
            >
              {getShareButtonText()}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};