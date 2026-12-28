import React, { useMemo, useRef, useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  KeyRound,
  FileWarning,
  Users,
  ExternalLink,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  XCircle,
  Sparkles,
  GitBranch,
  Database,
  Code2,
  Wifi,
  Lock,
  Globe,
  Shield,
  Layout,
  Server,
  Info,
  ArrowRight
} from 'lucide-react';
import { ScanResult, AdvancedSecurityAudit } from '../types';
import { SecuritySuggestions } from './SecuritySuggestions';

interface ResultsReportProps {
  result: ScanResult;
  onNewScan: () => void;
}

type DetailTab = 'advanced' | 'pii' | 'secrets' | 'content' | 'suggestions';

interface AdvancedCheckItem {
  id: string;
  title: string;
  subtitle: string;
  status: string;
  details: string;
  recommendation: string;
  evidence: string[];
  evidenceLabel?: string;
  icon: React.ComponentType<{ className?: string }>;
}

const isIssueStatus = (status: string) => status !== 'Seguro';

const getStatusBadgeClasses = (status: string) => {
  if (status === 'Critico' || status === 'Crítico') {
    return 'bg-red-500/15 text-red-400 border border-red-500/30';
  }
  if (status === 'Alto' || status === 'Medio' || status === 'Médio' || status === 'Alerta') {
    return 'bg-[#dcae4d]/15 text-[#dcae4d] border border-[#dcae4d]/35';
  }
  return 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30';
};

const getStatusLabel = (status: string) => {
  if (status === 'Critico') return 'Crítico';
  if (status === 'Medio') return 'Médio';
  return status;
};

export const ResultsReport: React.FC<ResultsReportProps> = ({ result, onNewScan }) => {
  const { targetUrl, scannedAt, durationMs, score, summary, piiLeaks, secretsLeaks, contentLeaks, advancedAudit, meta } = result;

  const detailsRef = useRef<HTMLDivElement | null>(null);
  const [showDetails, setShowDetails] = useState<boolean>(false);
  const [showAllFiles, setShowAllFiles] = useState<boolean>(false);
  const [expandedSafeModules, setExpandedSafeModules] = useState<Record<string, boolean>>({});

  // Normalize all 9 advanced security modules into a clean, uniform list
  const advancedChecks = useMemo<AdvancedCheckItem[]>(() => {
    if (!advancedAudit) return [];
    const a: AdvancedSecurityAudit = advancedAudit;
    return [
      {
        id: 'gitLeaks',
        title: 'GitLeaks & Exposição .git / .env',
        subtitle: 'Arquivos de repositório e ambiente',
        status: a.gitLeaks.status,
        details: a.gitLeaks.details,
        recommendation: a.gitLeaks.recommendation,
        evidence: a.gitLeaks.exposedFiles || [],
        evidenceLabel: 'Arquivos expostos',
        icon: GitBranch
      },
      {
        id: 'rlsCheck',
        title: 'Supabase / Firebase & RLS',
        subtitle: 'Exposição de endpoints BaaS no cliente',
        status: a.rlsCheck.status,
        details: a.rlsCheck.details,
        recommendation: a.rlsCheck.recommendation,
        evidence: a.rlsCheck.detectedEndpoints || [],
        evidenceLabel: 'Endpoints detectados',
        icon: Database
      },
      {
        id: 'cspCheck',
        title: 'Content-Security-Policy (CSP)',
        subtitle: 'Política contra scripts não autorizados',
        status: a.cspCheck.status,
        details: a.cspCheck.details,
        recommendation: a.cspCheck.recommendation,
        evidence: a.cspCheck.cspDirectives ? [a.cspCheck.cspDirectives] : [],
        evidenceLabel: 'Diretivas CSP',
        icon: Globe
      },
      {
        id: 'inputSanitization',
        title: 'Sanitização de Inputs & XSS',
        subtitle: 'Padrões inseguros no DOM e scripts',
        status: a.inputSanitization.status,
        details: a.inputSanitization.details,
        recommendation: a.inputSanitization.recommendation,
        evidence: a.inputSanitization.vulnerabilitiesFound || [],
        evidenceLabel: 'Padrões identificados',
        icon: Code2
      },
      {
        id: 'unauthFetch',
        title: 'Endpoints de API sem Autenticação',
        subtitle: 'Chamadas sensíveis detectadas no bundle',
        status: a.unauthFetch.status,
        details: a.unauthFetch.details,
        recommendation: a.unauthFetch.recommendation,
        evidence: a.unauthFetch.endpoints || [],
        evidenceLabel: 'Rotas encontradas',
        icon: Wifi
      },
      {
        id: 'securityHeadersCheck',
        title: 'Cabeçalhos de Segurança HTTP',
        subtitle: 'HSTS, X-Frame-Options, nosniff e políticas',
        status: a.securityHeadersCheck.status,
        details: a.securityHeadersCheck.details,
        recommendation: a.securityHeadersCheck.recommendation,
        evidence: a.securityHeadersCheck.missingHeaders || [],
        evidenceLabel: 'Cabeçalhos ausentes',
        icon: Server
      },
      {
        id: 'sriCheck',
        title: 'Subresource Integrity (SRI)',
        subtitle: 'Integridade de scripts externos via CDN',
        status: a.sriCheck.status,
        details: a.sriCheck.details,
        recommendation: a.sriCheck.recommendation,
        evidence: a.sriCheck.missingIntegrityAssets || [],
        evidenceLabel: 'Recursos sem integrity',
        icon: Shield
      },
      {
        id: 'iframeSandboxCheck',
        title: 'Iframe Sandbox',
        subtitle: 'Isolamento de conteúdos incorporados',
        status: a.iframeSandboxCheck.status,
        details: a.iframeSandboxCheck.details,
        recommendation: a.iframeSandboxCheck.recommendation,
        evidence: a.iframeSandboxCheck.unprotectedIframes || [],
        evidenceLabel: 'Iframes sem sandbox',
        icon: Layout
      },
      {
        id: 'frontendValidation',
        title: 'Validação Client-Side',
        subtitle: 'Regras críticas expostas no navegador',
        status: a.frontendValidation.status,
        details: a.frontendValidation.details,
        recommendation: a.frontendValidation.recommendation,
        evidence: a.frontendValidation.findings || [],
        evidenceLabel: 'Achados',
        icon: Lock
      }
    ];
  }, [advancedAudit]);

  const advancedIssues = useMemo(
    () => advancedChecks.filter((c) => isIssueStatus(c.status)),
    [advancedChecks]
  );
  const advancedSafe = useMemo(
    () => advancedChecks.filter((c) => !isIssueStatus(c.status)),
    [advancedChecks]
  );

  // Determine the most useful initial tab when the user clicks "Por que esse resultado?"
  const defaultTab: DetailTab = useMemo(() => {
    if (secretsLeaks.totalCount > 0) return 'secrets';
    if (advancedIssues.length > 0) return 'advanced';
    if (piiLeaks.totalCount > 0) return 'pii';
    if (contentLeaks.accessibleCount > 0) return 'content';
    return 'advanced';
  }, [secretsLeaks.totalCount, advancedIssues.length, piiLeaks.totalCount, contentLeaks.accessibleCount]);

  const [activeTab, setActiveTab] = useState<DetailTab>(defaultTab);

  // Executive drivers that explain *why* the score landed where it did
  const scoreDrivers = useMemo(() => {
    const drivers: Array<{
      id: string;
      tab: DetailTab;
      severity: 'critical' | 'warning';
      label: string;
      detail: string;
    }> = [];

    if (secretsLeaks.totalCount > 0) {
      drivers.push({
        id: 'driver-secrets',
        tab: 'secrets',
        severity: 'critical',
        label: `${secretsLeaks.totalCount} chave(s) ou credencial(is) exposta(s)`,
        detail: secretsLeaks.items
          .slice(0, 2)
          .map((s) => s.service)
          .join(', ')
      });
    }

    const criticalContentLeaks = contentLeaks.items.filter(
      (f) => f.accessible && f.riskLevel !== 'Alerta' && f.riskLevel !== 'Informativo'
    );
    const alertContentLeaks = contentLeaks.items.filter(
      (f) => f.accessible && (f.riskLevel === 'Alerta' || f.riskLevel === 'Informativo')
    );

    if (criticalContentLeaks.length > 0) {
      drivers.push({
        id: 'driver-content-critical',
        tab: 'content',
        severity: 'critical',
        label: `${criticalContentLeaks.length} arquivo(s) sensível(is) acessível(is)`,
        detail: criticalContentLeaks
          .slice(0, 3)
          .map((f) => f.path)
          .join(', ')
      });
    }

    if (piiLeaks.totalCount > 0) {
      const parts: string[] = [];
      if (piiLeaks.summaryByType.cpf > 0) parts.push(`${piiLeaks.summaryByType.cpf} CPF`);
      if (piiLeaks.summaryByType.phone > 0) parts.push(`${piiLeaks.summaryByType.phone} telefone(s)`);
      if (piiLeaks.summaryByType.email > 0) parts.push(`${piiLeaks.summaryByType.email} e-mail(s)`);
      drivers.push({
        id: 'driver-pii',
        tab: 'pii',
        severity: 'warning',
        label: `${piiLeaks.totalCount} dado(s) pessoal(is) visível(is) (LGPD)`,
        detail: parts.join(' · ')
      });
    }

    if (advancedIssues.length > 0) {
      const hasCriticalAdv = advancedIssues.some((i) => i.status === 'Critico');
      drivers.push({
        id: 'driver-advanced',
        tab: 'advanced',
        severity: hasCriticalAdv ? 'critical' : 'warning',
        label: `${advancedIssues.length} alerta(s) na auditoria de segurança front-end`,
        detail: advancedIssues
          .slice(0, 2)
          .map((i) => i.title)
          .join(', ')
      });
    }

    if (alertContentLeaks.length > 0) {
      drivers.push({
        id: 'driver-content-alert',
        tab: 'content',
        severity: 'warning',
        label: `${alertContentLeaks.length} arquivo(s) de mapeamento público`,
        detail: alertContentLeaks.map((f) => f.path).join(', ')
      });
    }

    return drivers;
  }, [secretsLeaks, contentLeaks, piiLeaks, advancedIssues]);

  const openDetailsAt = (tab: DetailTab) => {
    setActiveTab(tab);
    setShowDetails(true);
    setTimeout(() => {
      detailsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const toggleDetails = () => {
    if (!showDetails) {
      setActiveTab(defaultTab);
      setShowDetails(true);
      setTimeout(() => {
        detailsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      setShowDetails(false);
    }
  };

  // Score visual tone
  const verdict = useMemo(() => {
    if (score >= 80) {
      return {
        label: 'Superfície Protegida',
        toneText: 'text-emerald-400',
        toneBorder: 'border-emerald-500/30',
        toneBg: 'bg-emerald-500/10',
        barColor: 'bg-emerald-400',
        Icon: ShieldCheck,
        summaryText:
          scoreDrivers.length === 0
            ? 'Nenhuma exposição crítica foi identificada no código público, cabeçalhos ou arquivos verificados.'
            : 'Boa postura geral de segurança pública, com apenas pontos pontuais recomendados para revisão.'
      };
    }
    if (score >= 50) {
      return {
        label: 'Atenção Recomendada',
        toneText: 'text-[#dcae4d]',
        toneBorder: 'border-[#dcae4d]/35',
        toneBg: 'bg-[#dcae4d]/10',
        barColor: 'bg-[#dcae4d]',
        Icon: AlertTriangle,
        summaryText:
          'Foram encontrados alertas de configuração, arquivos acessíveis ou dados expostos na camada pública que merecem revisão.'
      };
    }
    return {
      label: 'Exposição Crítica',
      toneText: 'text-red-400',
      toneBorder: 'border-red-500/35',
      toneBg: 'bg-red-500/10',
      barColor: 'bg-red-400',
      Icon: ShieldAlert,
      summaryText:
        'A análise detectou exposições de alto risco na superfície pública do site que devem ser corrigidas com prioridade.'
    };
  }, [score, scoreDrivers.length]);

  const VerdictIcon = verdict.Icon;

  const sortedContentLeaks = useMemo(() => {
    return [...contentLeaks.items].sort((a, b) => {
      if (a.accessible !== b.accessible) return a.accessible ? -1 : 1;
      const priority = (r: string) => (r === 'Crítico' ? 0 : r === 'Alto' ? 1 : r === 'Alerta' ? 2 : 3);
      return priority(a.riskLevel) - priority(b.riskLevel);
    });
  }, [contentLeaks.items]);

  const displayedFiles = showAllFiles ? sortedContentLeaks : sortedContentLeaks.slice(0, 8);

  const toggleSafeModule = (id: string) => {
    setExpandedSafeModules((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      {/* Compact Top Meta Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2 min-w-0">
            <h1 className="text-xl sm:text-2xl font-serif-display font-bold text-[#f2f6f3] truncate">
              {targetUrl}
            </h1>
            <a
              href={targetUrl}
              target="_blank"
              rel="noreferrer"
              className="text-[#8da595] hover:text-[#dcae4d] transition-colors shrink-0"
              title="Abrir domínio em nova aba"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
          <p className="text-xs font-mono-code text-[#8da595] tabular-nums">
            Auditado às {new Date(scannedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} ·{' '}
            {(durationMs / 1000).toFixed(1)}s · {meta.jsFilesAnalyzed} script(s) JS analisado(s)
          </p>
        </div>

        <button
          id="report-new-scan-btn"
          onClick={onNewScan}
          className="px-4 py-2 rounded-lg bg-[#11271b] hover:bg-[#163824] text-[#e8eee9] border border-[#235035] font-mono-code text-xs font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#dcae4d]" />
          <span>Nova varredura</span>
        </button>
      </div>

      {/* Executive Result Card (Clean, Focused Default View) */}
      <section className="rounded-xl bg-[#11271b] border border-[#183925] overflow-hidden">
        <div className="p-6 sm:p-8 space-y-6">
          {/* Score & Verdict Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3 max-w-xl">
              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded text-xs font-mono-code font-semibold ${verdict.toneBg} ${verdict.toneBorder} ${verdict.toneText} border`}>
                <VerdictIcon className="w-3.5 h-3.5" />
                <span>{verdict.label}</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-serif-display font-bold text-[#f2f6f3] leading-snug">
                Índice de Segurança Pública: <span className={`${verdict.toneText} font-mono-code tabular-nums`}>{score}/100</span>
              </h2>

              <p className="text-sm text-[#a0b5a6] leading-relaxed">
                {verdict.summaryText}
              </p>
            </div>

            {/* Clean Progress Bar & Metric Strip */}
            <div className="md:w-72 shrink-0 space-y-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono-code text-[#8da595]">
                  <span>PONTUAÇÃO GERAL</span>
                  <span className={`font-bold tabular-nums ${verdict.toneText}`}>{score}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#0a1b11] overflow-hidden border border-[#183925]">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${verdict.barColor}`}
                    style={{ width: `${Math.max(4, Math.min(100, score))}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 divide-x divide-[#183925] rounded-lg bg-[#0a1b11] border border-[#183925] py-3 text-center">
                <div className="px-2">
                  <div className={`text-lg font-mono-code font-bold tabular-nums ${summary.criticalCount > 0 ? 'text-red-400' : 'text-[#8da595]'}`}>
                    {summary.criticalCount}
                  </div>
                  <div className="text-[10px] font-mono-code uppercase tracking-wider text-[#8da595]">Críticos</div>
                </div>
                <div className="px-2">
                  <div className={`text-lg font-mono-code font-bold tabular-nums ${summary.warningCount > 0 ? 'text-[#dcae4d]' : 'text-[#8da595]'}`}>
                    {summary.warningCount}
                  </div>
                  <div className="text-[10px] font-mono-code uppercase tracking-wider text-[#8da595]">Alertas</div>
                </div>
                <div className="px-2">
                  <div className="text-lg font-mono-code font-bold tabular-nums text-emerald-400">
                    {summary.secureCount}
                  </div>
                  <div className="text-[10px] font-mono-code uppercase tracking-wider text-[#8da595]">Seguros</div>
                </div>
              </div>
            </div>
          </div>

          {/* Concise Drivers List (What actually caused this result) */}
          <div className="pt-5 border-t border-[#183925] space-y-3">
            <div className="text-[11px] font-mono-code uppercase tracking-wider text-[#8da595]">
              {scoreDrivers.length > 0 ? 'Principais pontos encontrados' : 'Resumo das verificações'}
            </div>

            {scoreDrivers.length === 0 ? (
              <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-[#0a1b11] border border-[#183925] text-sm text-[#e8eee9]">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Nenhum vazamento de dados pessoais, chave de API ou arquivo sensível foi detectado.</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {scoreDrivers.map((driver) => (
                  <button
                    key={driver.id}
                    type="button"
                    onClick={() => openDetailsAt(driver.tab)}
                    className="group flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-[#0a1b11] hover:bg-[#0e2417] border border-[#183925] hover:border-[#2a5e3f] text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      {driver.severity === 'critical' ? (
                        <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-[#dcae4d] shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[#f2f6f3] truncate">{driver.label}</div>
                        {driver.detail && (
                          <div className="text-xs font-mono-code text-[#8da595] truncate">{driver.detail}</div>
                        )}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#6a8775] group-hover:text-[#dcae4d] shrink-0 transition-colors" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Primary Progressive Disclosure Trigger */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <button
                id="toggle-details-btn"
                type="button"
                onClick={toggleDetails}
                aria-expanded={showDetails}
                className="px-5 py-2.5 rounded-lg bg-[#dcae4d] hover:bg-[#e5bc63] text-[#0c1f14] font-mono-code text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{showDetails ? 'Ocultar varreduras detalhadas' : 'Por que esse resultado? Saiba mais'}</span>
                {showDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => openDetailsAt('suggestions')}
                className="px-4 py-2.5 rounded-lg bg-[#0a1b11] hover:bg-[#163824] text-[#e8eee9] border border-[#235035] font-mono-code text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#dcae4d]" />
                <span>Guia de correção</span>
              </button>
            </div>

            <span className="text-[11px] font-mono-code text-[#6a8775]">
              Inspeção passiva da camada pública · Sem retenção de dados
            </span>
          </div>
        </div>
      </section>

      {/* Expandable Detailed Tools & Scans Section (Only shown after clicking "Saiba mais / Por que") */}
      {showDetails && (
        <div ref={detailsRef} className="space-y-6 pt-2">
          {/* Score Methodology & Scope Note */}
          <div className="px-4 py-3 rounded-lg bg-[#0a1b11] border border-[#183925] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#a0b5a6]">
            <div className="flex items-start sm:items-center gap-2">
              <Info className="w-4 h-4 text-[#dcae4d] shrink-0 mt-0.5 sm:mt-0" />
              <span>
                <strong className="text-[#f2f6f3]">Como a nota é calculada:</strong> começa em 100 e desconta{' '}
                <code className="font-mono-code text-red-400">-25</code> por item crítico,{' '}
                <code className="font-mono-code text-[#dcae4d]">-10</code> por alerta ou PII e{' '}
                <code className="font-mono-code text-[#dcae4d]">-2</code> por arquivo de mapeamento público.
              </span>
            </div>
          </div>

          {/* Clean Segmented Tabs for Individual Scan Tools */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-[#183925]">
            <button
              type="button"
              onClick={() => setActiveTab('advanced')}
              className={`px-3.5 py-2 rounded-t-lg font-mono-code text-xs font-semibold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'advanced'
                  ? 'border-[#dcae4d] text-[#dcae4d] bg-[#11271b]'
                  : 'border-transparent text-[#8da595] hover:text-[#e8eee9]'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Auditoria Avançada</span>
              <span className="px-1.5 py-0.5 rounded bg-[#0a1b11] text-[10px] tabular-nums">
                {advancedIssues.length}/{advancedChecks.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('pii')}
              className={`px-3.5 py-2 rounded-t-lg font-mono-code text-xs font-semibold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'pii'
                  ? 'border-[#dcae4d] text-[#dcae4d] bg-[#11271b]'
                  : 'border-transparent text-[#8da595] hover:text-[#e8eee9]'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Dados Pessoais (PII)</span>
              <span className="px-1.5 py-0.5 rounded bg-[#0a1b11] text-[10px] tabular-nums">
                {piiLeaks.totalCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('secrets')}
              className={`px-3.5 py-2 rounded-t-lg font-mono-code text-xs font-semibold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'secrets'
                  ? 'border-[#dcae4d] text-[#dcae4d] bg-[#11271b]'
                  : 'border-transparent text-[#8da595] hover:text-[#e8eee9]'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Chaves de API</span>
              <span className="px-1.5 py-0.5 rounded bg-[#0a1b11] text-[10px] tabular-nums">
                {secretsLeaks.totalCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('content')}
              className={`px-3.5 py-2 rounded-t-lg font-mono-code text-xs font-semibold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'content'
                  ? 'border-[#dcae4d] text-[#dcae4d] bg-[#11271b]'
                  : 'border-transparent text-[#8da595] hover:text-[#e8eee9]'
              }`}
            >
              <FileWarning className="w-3.5 h-3.5" />
              <span>Arquivos Públicos</span>
              <span className="px-1.5 py-0.5 rounded bg-[#0a1b11] text-[10px] tabular-nums">
                {contentLeaks.accessibleCount}/{contentLeaks.totalTested}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('suggestions')}
              className={`px-3.5 py-2 rounded-t-lg font-mono-code text-xs font-semibold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'suggestions'
                  ? 'border-[#dcae4d] text-[#dcae4d] bg-[#11271b]'
                  : 'border-transparent text-[#8da595] hover:text-[#e8eee9]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Guia de Correção</span>
            </button>
          </div>

          {/* TAB 1: ADVANCED AUDIT (9 MODULES) */}
          {activeTab === 'advanced' && (
            <section className="space-y-5">
              {advancedIssues.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-mono-code uppercase tracking-wider text-[#dcae4d]">
                    Módulos com alertas ({advancedIssues.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {advancedIssues.map((check) => {
                      const Icon = check.icon;
                      return (
                        <div
                          key={check.id}
                          className="p-5 rounded-xl bg-[#11271b] border border-[#183925] space-y-3 flex flex-col justify-between"
                        >
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="p-2 rounded bg-[#0a1b11] border border-[#183925] text-[#dcae4d] shrink-0">
                                  <Icon className="w-4 h-4" />
                                </div>
                                <div className="min-w-0">
                                  <h4 className="text-sm font-bold text-[#f2f6f3] truncate">{check.title}</h4>
                                  <p className="text-xs text-[#8da595] truncate">{check.subtitle}</p>
                                </div>
                              </div>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-mono-code font-bold uppercase shrink-0 ${getStatusBadgeClasses(check.status)}`}>
                                {getStatusLabel(check.status)}
                              </span>
                            </div>

                            <p className="text-xs text-[#a0b5a6] leading-relaxed">{check.details}</p>

                            {check.evidence.length > 0 && (
                              <div className="p-3 rounded-lg bg-[#0a1b11] border border-[#183925] space-y-1.5">
                                <div className="text-[10px] font-mono-code uppercase tracking-wider text-[#8da595]">
                                  {check.evidenceLabel || 'Evidências'}
                                </div>
                                <div className="space-y-1 max-h-28 overflow-y-auto">
                                  {check.evidence.map((ev, idx) => (
                                    <div key={idx} className="text-[11px] font-mono-code text-[#e8eee9] break-all">
                                      • {ev}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="pt-3 border-t border-[#183925] text-xs text-[#a0b5a6]">
                            <span className="font-semibold text-[#dcae4d]">Como corrigir: </span>
                            {check.recommendation}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {advancedSafe.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-mono-code uppercase tracking-wider text-emerald-400">
                    Verificações aprovadas ({advancedSafe.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {advancedSafe.map((check) => {
                      const Icon = check.icon;
                      const isExpanded = !!expandedSafeModules[check.id];
                      return (
                        <div
                          key={check.id}
                          className="rounded-xl bg-[#11271b]/70 border border-[#183925] overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={() => toggleSafeModule(check.id)}
                            className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#143021] transition-colors cursor-pointer"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <Icon className="w-4 h-4 text-emerald-400 shrink-0" />
                              <div className="min-w-0">
                                <div className="text-sm font-semibold text-[#e8eee9] truncate">{check.title}</div>
                                <div className="text-[11px] text-[#8da595] truncate">{check.subtitle}</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="px-2 py-0.5 rounded text-[10px] font-mono-code font-bold uppercase bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                Seguro
                              </span>
                              {isExpanded ? (
                                <ChevronUp className="w-3.5 h-3.5 text-[#8da595]" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5 text-[#8da595]" />
                              )}
                            </div>
                          </button>

                          {isExpanded && (
                            <div className="px-4 pb-3 pt-1 border-t border-[#183925] text-xs text-[#a0b5a6] space-y-1.5">
                              <p>{check.details}</p>
                              <p className="text-[#8da595]">
                                <strong className="text-[#e8eee9]">Boas práticas:</strong> {check.recommendation}
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* TAB 2: PII & LGPD */}
          {activeTab === 'pii' && (
            <section className="p-6 rounded-xl bg-[#11271b] border border-[#183925] space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-serif-display font-bold text-[#f2f6f3]">
                    Dados Pessoais Expostos (LGPD)
                  </h3>
                  <p className="text-xs text-[#8da595]">
                    Busca por CPFs válidos (com verificação de dígitos), telefones pessoais e e-mails no HTML e JS públicos.
                  </p>
                </div>

                <div className="flex items-center gap-2 font-mono-code text-xs tabular-nums shrink-0">
                  <span className="px-2.5 py-1 rounded bg-[#0a1b11] border border-[#183925] text-[#e8eee9]">
                    CPF: <strong>{piiLeaks.summaryByType.cpf}</strong>
                  </span>
                  <span className="px-2.5 py-1 rounded bg-[#0a1b11] border border-[#183925] text-[#e8eee9]">
                    Tel: <strong>{piiLeaks.summaryByType.phone}</strong>
                  </span>
                  <span className="px-2.5 py-1 rounded bg-[#0a1b11] border border-[#183925] text-[#e8eee9]">
                    E-mail: <strong>{piiLeaks.summaryByType.email}</strong>
                  </span>
                </div>
              </div>

              {piiLeaks.totalCount === 0 ? (
                <div className="p-5 rounded-lg bg-[#0a1b11] border border-[#183925] flex items-center gap-3 text-sm text-emerald-400">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>Nenhum dado pessoal sensível (CPF, telefone pessoal ou e-mail individual) foi encontrado no código público.</span>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {piiLeaks.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-lg bg-[#0a1b11] border border-[#183925] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="px-2 py-0.5 rounded bg-[#dcae4d]/15 text-[#dcae4d] border border-[#dcae4d]/30 font-mono-code text-[10px] font-bold uppercase shrink-0">
                          {item.type}
                        </span>
                        <code className="font-mono-code text-sm text-[#f2f6f3] truncate">{item.masked}</code>
                      </div>
                      <div className="flex items-center gap-2 text-xs font-mono-code text-[#8da595] shrink-0">
                        <span className="px-2 py-0.5 rounded bg-[#183925] text-[#a0b5a6] text-[10px]">
                          {item.sourceType}
                        </span>
                        <span className="truncate max-w-xs" title={item.location}>
                          {item.location}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="p-4 rounded-lg bg-[#0a1b11] border border-[#183925] text-xs text-[#a0b5a6] space-y-1.5">
                <p>
                  <strong className="text-[#f2f6f3]">Triagem inteligente ativa:</strong> contatos comerciais e canais de SAC (como{' '}
                  <code className="font-mono-code text-[#dcae4d]">sac@</code>,{' '}
                  <code className="font-mono-code text-[#dcae4d]">contato@</code> e{' '}
                  <code className="font-mono-code text-[#dcae4d]">0800</code>) são filtrados automaticamente para evitar falsos positivos.
                </p>
                <p>
                  <strong className="text-[#f2f6f3]">Recomendação LGPD:</strong> nunca renderize dados pessoais completos no HTML inicial ou em bundles JavaScript públicos; utilize APIs autenticadas e mascaramento parcial.
                </p>
              </div>
            </section>
          )}

          {/* TAB 3: API KEYS & SECRETS */}
          {activeTab === 'secrets' && (
            <section className="p-6 rounded-xl bg-[#11271b] border border-[#183925] space-y-5">
              <div>
                <h3 className="text-lg font-serif-display font-bold text-[#f2f6f3]">
                  Chaves de API e Segredos no Front-End
                </h3>
                <p className="text-xs text-[#8da595]">
                  Detecção de credenciais privadas (Stripe, AWS, OpenAI, Firebase, tokens JWT, entre outros) nos scripts públicos.
                </p>
              </div>

              {secretsLeaks.totalCount === 0 ? (
                <div className="p-5 rounded-lg bg-[#0a1b11] border border-[#183925] flex items-center gap-3 text-sm text-emerald-400">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>Nenhuma chave de API privada ou credencial hardcoded foi encontrada nos scripts analisados.</span>
                </div>
              ) : (
                <div className="space-y-3">
                  {secretsLeaks.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-lg bg-[#0a1b11] border border-red-500/30 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <KeyRound className="w-4 h-4 text-red-400 shrink-0" />
                          <span className="font-bold text-sm text-[#f2f6f3]">{item.service}</span>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-red-500/15 text-red-400 border border-red-500/30 font-mono-code text-[10px] font-bold uppercase">
                          {item.risk}
                        </span>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded bg-[#11271b] border border-[#183925] font-mono-code text-xs">
                        <code className="text-red-300 break-all">{item.maskedKey}</code>
                        <span className="text-[#8da595] text-[11px] truncate">{item.location}</span>
                      </div>

                      <p className="text-xs text-[#a0b5a6] leading-relaxed">
                        <strong className="text-[#dcae4d]">Ação recomendada:</strong> {item.recommendation}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* TAB 4: PUBLIC FILES / CONTENT LEAKS */}
          {activeTab === 'content' && (
            <section className="p-6 rounded-xl bg-[#11271b] border border-[#183925] space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-serif-display font-bold text-[#f2f6f3]">
                    Arquivos Sensíveis e Mapeamento Público
                  </h3>
                  <p className="text-xs text-[#8da595]">
                    {contentLeaks.totalTested} caminhos testados ({contentLeaks.accessibleCount} acessíveis).
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {displayedFiles.map((file, idx) => {
                  const isAlertOnly = file.riskLevel === 'Alerta' || file.riskLevel === 'Informativo';
                  return (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-lg border flex items-center justify-between gap-3 ${
                        file.accessible
                          ? isAlertOnly
                            ? 'bg-[#0a1b11] border-[#dcae4d]/30'
                            : 'bg-[#0a1b11] border-red-500/35'
                          : 'bg-[#0a1b11]/60 border-[#183925]'
                      }`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <code className="font-mono-code text-xs font-bold text-[#f2f6f3] truncate">{file.path}</code>
                          <span className={`px-1.5 py-0.5 text-[9px] rounded font-mono-code font-bold uppercase shrink-0 ${getStatusBadgeClasses(file.riskLevel)}`}>
                            {file.riskLevel}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#8da595] truncate">{file.type}</p>
                      </div>

                      <div className="shrink-0 flex items-center gap-2">
                        {file.accessible ? (
                          <>
                            <span
                              className={`px-2 py-0.5 rounded font-mono-code font-bold text-[10px] ${
                                isAlertOnly
                                  ? 'bg-[#dcae4d]/15 text-[#dcae4d]'
                                  : 'bg-red-500/15 text-red-400'
                              }`}
                            >
                              {isAlertOnly ? 'Acessível (Alerta)' : '200 OK'}
                            </span>
                            <a
                              href={file.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#8da595] hover:text-[#dcae4d] transition-colors"
                              title="Abrir caminho"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-[#183925] text-[#8da595] font-mono-code text-[10px] tabular-nums">
                            {file.status || '404'}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {sortedContentLeaks.length > 8 && (
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setShowAllFiles((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-xs font-mono-code font-semibold text-[#dcae4d] hover:text-[#f2f6f3] transition-colors cursor-pointer"
                  >
                    <span>
                      {showAllFiles
                        ? 'Mostrar menos caminhos'
                        : `Ver todos os ${sortedContentLeaks.length} caminhos testados`}
                    </span>
                    {showAllFiles ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                </div>
              )}

              <div className="p-4 rounded-lg bg-[#0a1b11] border border-[#183925] text-xs text-[#a0b5a6] leading-relaxed">
                <strong className="text-[#dcae4d]">Sobre robots.txt e sitemap.xml:</strong> são arquivos públicos comuns para SEO, mas recebem classificação de <em>Alerta</em> porque podem expor rotas administrativas ou URLs legadas para bots de reconhecimento.
              </div>
            </section>
          )}

          {/* TAB 5: FREE HARDENING GUIDE */}
          {activeTab === 'suggestions' && <SecuritySuggestions />}
        </div>
      )}
    </div>
  );
};
