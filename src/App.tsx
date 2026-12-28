import React, { useState } from 'react';
import { Header } from './components/Header';
import { HeroSearch } from './components/HeroSearch';
import { ScanProgress, INITIAL_SCAN_STEPS } from './components/ScanProgress';
import { ResultsReport } from './components/ResultsReport';
import { ValueSection } from './components/ValueSection';
import { ScanModulesSummary } from './components/ScanModulesSummary';
import { DisclaimerModal } from './components/DisclaimerModal';
import { ScanResult, ScanProgressStep } from './types';
import { SAMPLE_SCAN_RESULT } from './data/sampleScan';

export default function App() {
  const [viewState, setViewState] = useState<'idle' | 'scanning' | 'results'>('idle');
  const [targetUrl, setTargetUrl] = useState<string>('');
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [isDisclaimerOpen, setIsDisclaimerOpen] = useState<boolean>(false);
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(0);
  const [scanSteps, setScanSteps] = useState<ScanProgressStep[]>(INITIAL_SCAN_STEPS);
  const [scanProgressPercent, setScanProgressPercent] = useState<number>(0);

  const handleStartScan = async (urlToScan: string) => {
    setScanError(null);
    setTargetUrl(urlToScan);
    setScanSteps(INITIAL_SCAN_STEPS.map((step) => ({ ...step })));
    setScanProgressPercent(5);
    setViewState('scanning');

    try {
      const response = await fetch('/api/scan/stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ url: urlToScan })
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        if (response.status === 429 && data.retryAfter) {
          setCooldownSeconds(data.retryAfter);
        }
        setScanError(data.error || 'Falha ao realizar a varredura do site.');
        setViewState('idle');
        return;
      }

      if (!response.body) {
        setScanError('Seu navegador não suporta streaming de progresso.');
        setViewState('idle');
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let receivedResult: ScanResult | null = null;
      let streamError: string | null = null;

      const processLine = (line: string) => {
        const trimmed = line.trim();
        if (!trimmed) return;

        let event: any;
        try {
          event = JSON.parse(trimmed);
        } catch {
          return;
        }

        if (event.type === 'progress') {
          setScanProgressPercent(typeof event.progress === 'number' ? event.progress : 0);
          setScanSteps((prev) =>
            prev.map((step) =>
              step.id === event.stepId
                ? { ...step, status: event.status, message: event.message }
                : step
            )
          );
        } else if (event.type === 'result') {
          receivedResult = event.data as ScanResult;
        } else if (event.type === 'error') {
          streamError = event.error || 'Falha ao realizar a varredura do site.';
        }
      };

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          processLine(line);
        }
      }

      if (buffer.trim()) {
        processLine(buffer);
      }

      if (streamError) {
        setScanError(streamError);
        setViewState('idle');
        return;
      }

      if (!receivedResult) {
        setScanError('Conexão encerrada antes da conclusão do relatório.');
        setViewState('idle');
        return;
      }

      setCooldownSeconds(0);
      setScanResult(receivedResult);
      setViewState('results');
    } catch (err: any) {
      console.error('Scan error:', err);
      setScanError('Erro de conexão com o servidor de inspeção. Tente novamente.');
      setViewState('idle');
    }
  };

  const handleLoadDemo = () => {
    setScanError(null);
    setTargetUrl(SAMPLE_SCAN_RESULT.targetUrl);
    setScanResult(SAMPLE_SCAN_RESULT);
    setViewState('results');
  };

  const handleReset = () => {
    setViewState('idle');
    setScanError(null);
    setScanResult(null);
  };

  return (
    <div className="min-h-screen bg-forest-grid text-[#e8eee9] flex flex-col font-sans antialiased selection:bg-[#dcae4d] selection:text-[#0c1f14]">
      <Header
        onReset={handleReset}
        isScanning={viewState === 'scanning'}
        onOpenDisclaimer={() => setIsDisclaimerOpen(true)}
      />

      <main className="flex-1">
        {viewState === 'idle' && (
          <>
            <HeroSearch
              onStartScan={handleStartScan}
              onLoadDemo={handleLoadDemo}
              isScanning={false}
              error={scanError}
              cooldownSeconds={cooldownSeconds}
            />
            <ScanModulesSummary />
            <ValueSection onStartDemo={handleLoadDemo} />
          </>
        )}

        {viewState === 'scanning' && (
          <ScanProgress
            targetUrl={targetUrl}
            steps={scanSteps}
            progressPercent={scanProgressPercent}
          />
        )}

        {viewState === 'results' && scanResult && (
          <ResultsReport
            result={scanResult}
            onNewScan={handleReset}
          />
        )}
      </main>

      <footer className="border-t border-[#183925] py-8 text-center text-xs text-[#6a8775] bg-[#08170e]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono-code">
          <p>© {new Date().getFullYear()} TurtleEye — Vigilante LGPD & Front-End Security Inspector</p>
          <div className="flex items-center space-x-4 text-[#8da595]">
            <button
              onClick={() => setIsDisclaimerOpen(true)}
              className="hover:text-[#dcae4d] transition-colors underline cursor-pointer bg-transparent border-0 p-0"
            >
              Aviso Legal & Disclaimer
            </button>
            <span>•</span>
            <span>Conformidade LGPD Brasil</span>
          </div>
        </div>
      </footer>

      <DisclaimerModal
        isOpen={isDisclaimerOpen}
        onClose={() => setIsDisclaimerOpen(false)}
      />
    </div>
  );
}
