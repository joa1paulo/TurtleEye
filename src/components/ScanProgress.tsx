import React from 'react';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { ScanProgressStep } from '../types';

export const INITIAL_SCAN_STEPS: ScanProgressStep[] = [
  { id: 'connect', label: 'Conectando ao servidor de destino e validando DNS/SSRF...', status: 'in_progress' },
  { id: 'js', label: 'Extraindo e baixando pacotes JavaScript públicos...', status: 'pending' },
  { id: 'pii', label: 'Executando motor de busca por PII & LGPD (CPF, Telefones, E-mails)...', status: 'pending' },
  { id: 'secrets', label: 'Auditando Chaves de API & Credenciais (Google, Stripe, AWS, Firebase)...', status: 'pending' },
  { id: 'files', label: 'Testando Content Leak em 13 caminhos críticos (.env, backup.sql, etc.)...', status: 'pending' },
  { id: 'gitleaks_rls', label: 'Verificando GitLeaks (.git/HEAD) e políticas RLS (Supabase/Firebase)...', status: 'pending' },
  { id: 'dom_api', label: 'Auditando DOM-XSS, Fetch sem Auth e validações de formulário...', status: 'pending' },
  { id: 'browser_hardening', label: 'Inspecionando CSP, SRI de CDNs, Iframes sandbox e Cabeçalhos HTTP (HSTS/COOP)...', status: 'pending' },
  { id: 'report', label: 'Compilando índice de risco LGPD e laudo técnico final...', status: 'pending' }
];

interface ScanProgressProps {
  targetUrl: string;
  steps: ScanProgressStep[];
  progressPercent: number;
}

export const ScanProgress: React.FC<ScanProgressProps> = ({
  targetUrl,
  steps,
  progressPercent
}) => {
  return (
    <div className="max-w-3xl mx-auto py-16 px-4">
      <div className="bg-[#11271b] border border-[#183925] rounded-xl p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-[#183925]">
          <div
            className="h-full bg-[#dcae4d] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-[#183925] border border-[#dcae4d]/30 text-[#dcae4d] flex items-center justify-center mb-6">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>

          <h2 className="font-serif-display text-2xl font-bold text-[#f2f6f3]">Analisando Segurança do Front-End</h2>
          <p className="mt-1 text-xs text-[#dcae4d] font-mono-code font-medium truncate max-w-md">
            {targetUrl}
          </p>

          {/* Progress bar info */}
          <div className="w-full max-w-md mt-6">
            <div className="flex justify-between text-xs font-mono-code font-semibold text-[#a0b5a6] mb-2">
              <span>Progresso Real do Servidor</span>
              <span className="tabular-nums">{progressPercent}%</span>
            </div>
            <div className="w-full h-2 bg-[#183925] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#dcae4d] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Real-time Steps List */}
          <div className="mt-8 w-full space-y-3 text-left max-w-lg">
            {steps.map((step) => {
              const isDone = step.status === 'completed';
              const isCurrent = step.status === 'in_progress';
              const isError = step.status === 'error';

              return (
                <div
                  key={step.id}
                  className={`flex items-start space-x-3 text-xs transition-opacity duration-200 ${
                    isError
                      ? 'text-red-300 font-semibold opacity-100'
                      : isDone
                      ? 'text-[#dcae4d] font-medium'
                      : isCurrent
                      ? 'text-[#f2f6f3] font-semibold opacity-100'
                      : 'text-[#506c5b] opacity-60'
                  }`}
                >
                  <div className="shrink-0 mt-0.5">
                    {isError ? (
                      <AlertCircle className="w-4 h-4 text-red-400" />
                    ) : isDone ? (
                      <CheckCircle2 className="w-4 h-4 text-[#dcae4d]" />
                    ) : isCurrent ? (
                      <Loader2 className="w-4 h-4 text-[#dcae4d] animate-spin" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-[#235033]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block">{step.label}</span>
                    {step.message && (
                      <span className="block font-mono-code text-[11px] text-[#8da595] mt-0.5 truncate">
                        {step.message}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 text-xs text-[#6a8775] border-t border-[#183925] pt-4 w-full">
            <span className="font-medium text-[#a0b5a6]">Varredura Cortês:</span> Nenhum dado do seu site é armazenado em banco de dados permanente.
          </div>
        </div>
      </div>
    </div>
  );
};
