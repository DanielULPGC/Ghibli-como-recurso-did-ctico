import { useEffect, useState } from 'react';
import {
  CANARIAS_OFFICIAL_URL,
  CANARY_SDA_TEMPLATES,
  CYCLE_CURRICULA,
  CycleId,
  EVCE_AXES,
  GhibliFilm,
  SdaDraft,
} from './data/curriculumData';
import { EvidenceView } from './components/EvidenceView';
import { CurriculumView } from './components/CurriculumView';
import { CatalogView } from './components/CatalogView';
import { SdaWorkshopView, formatSdaAsStructuredText } from './components/SdaWorkshopView';
import { EvaluationLegalView } from './components/EvaluationLegalView';
import { PrintableSdaSheet } from './components/PrintableSdaSheet';

type NavTab = 'evidencia' | 'curriculo' | 'catalogo' | 'taller' | 'evaluacion';

const STORAGE_KEY = 'ghibli_canarias_sda_draft_v1';

const NAV_ITEMS: Array<{ id: NavTab; label: string }> = [
  { id: 'evidencia', label: 'Evidencia' },
  { id: 'curriculo', label: 'Currículo Canarias' },
  { id: 'catalogo', label: 'Catálogo' },
  { id: 'taller', label: 'Taller SdA' },
  { id: 'evaluacion', label: 'Evaluación y Legal' },
];

function loadInitialDraft(): SdaDraft {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SdaDraft;
      if (parsed && typeof parsed.title === 'string' && parsed.cycle) {
        return parsed;
      }
    }
  } catch {
    // Fallback to default Canary template
  }
  return CANARY_SDA_TEMPLATES.sda1;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('evidencia');
  const [sdaDraft, setSdaDraft] = useState<SdaDraft>(loadInitialDraft);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState<boolean>(false);
  const [copiedToast, setCopiedToast] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sdaDraft));
    } catch {
      // Ignore storage quota errors
    }
  }, [sdaDraft]);

  const navigateTo = (tab: NavTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadTemplate = (key: 'sda1' | 'sda2' | 'sda3') => {
    setSdaDraft({ ...CANARY_SDA_TEMPLATES[key] });
  };

  const handleResetDraft = () => {
    const baseCycle = CYCLE_CURRICULA.c2;
    setSdaDraft({
      id: 'custom',
      title: '',
      authorGroup: '',
      subjectUniversity: 'Grado en Educación Primaria · Didáctica de las Ciencias Sociales (Canarias)',
      cycle: 'c2',
      course: baseCycle.courses[0],
      sessionsCount: 6,
      filmId: 'nicky',
      legalMode: 'fragmentos',
      cmnscCompetencies: ['CE5', 'CE8'],
      criteriosSelected: [baseCycle.criteriosCanarias[0]],
      emocreaAxis: CANARY_SDA_TEMPLATES.sda2.emocreaAxis,
      evceAxis: 'Integración transversal previa al 3.er ciclo.',
      contenidosCanarios: [],
      challengeQuestion: '',
      canariasSources: '',
      projectZeroRoutine: 'circulo',
      phase1Notes: '',
      phase2Notes: '',
      phase3Notes: '',
      phase4Notes: '',
      finalProduct: '',
      duaMeasures: [],
      evaluationTools: [],
    });
  };

  const handleStartSdaForCycle = (cycle: CycleId) => {
    if (cycle === 'c1') {
      handleLoadTemplate('sda1');
    } else if (cycle === 'c2') {
      handleLoadTemplate('sda2');
    } else {
      handleLoadTemplate('sda3');
    }
    navigateTo('taller');
  };

  const handleSendFilmToWorkshop = (film: GhibliFilm) => {
    const suggestedCycle: CycleId = film.cycles.includes('c1')
      ? 'c1'
      : film.cycles.includes('c2')
        ? 'c2'
        : 'c3';
    const cycleObj = CYCLE_CURRICULA[suggestedCycle];

    setSdaDraft((prev) => ({
      ...prev,
      title: `Empatía y territorio con ${film.title} en Canarias`,
      cycle: suggestedCycle,
      course: cycleObj.courses[1] ?? cycleObj.courses[0],
      filmId: film.id,
      legalMode: film.ageGate === 'frontera' ? 'fragmentos' : prev.legalMode,
      criteriosSelected: [cycleObj.criteriosCanarias[0]],
      evceAxis:
        suggestedCycle === 'c3'
          ? EVCE_AXES[1]
          : 'Integración transversal desde CMNSC, EMOCREA y Acción Tutorial.',
      canariasSources: film.canariasBridge,
    }));
    navigateTo('taller');
  };

  const handleCopyStructured = async () => {
    const text = formatSdaAsStructuredText(sdaDraft);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedToast(true);
    window.setTimeout(() => setCopiedToast(false), 2400);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Top Bar Contract: strictly 3 zones separated by gap-8 */}
      <header className="no-print sticky top-0 z-40 bg-[#F8FAFC]/95 backdrop-blur-xs border-b border-[#E2E8F0]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('evidencia')}
            className="font-serif text-lg font-semibold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Ghibli · Didáctica Canarias
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => navigateTo(item.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'text-[#1F5C48] border-[#1F5C48] font-semibold'
                      : 'text-[#475569] border-transparent hover:text-[#0F172A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setIsPrintModalOpen(true)}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#1F5C48] hover:bg-[#164435] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Imprimir SdA
            </button>
          </div>
        </div>

        {/* Compact mobile navigation row */}
        <nav
          aria-label="Navegación móvil"
          className="md:hidden border-t border-[#E2E8F0] px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => navigateTo(item.id)}
                className={`py-1 border-b-2 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-[#1F5C48] border-[#1F5C48] font-semibold'
                    : 'text-[#475569] border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Workspace */}
      <main className="no-print flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {activeTab === 'evidencia' && (
          <EvidenceView onNavigate={(tab) => navigateTo(tab)} />
        )}
        {activeTab === 'curriculo' && (
          <CurriculumView onStartSdaForCycle={handleStartSdaForCycle} />
        )}
        {activeTab === 'catalogo' && (
          <CatalogView onSendFilmToWorkshop={handleSendFilmToWorkshop} />
        )}
        {activeTab === 'taller' && (
          <SdaWorkshopView
            draft={sdaDraft}
            onChangeDraft={setSdaDraft}
            onLoadTemplate={handleLoadTemplate}
            onResetDraft={handleResetDraft}
            onCopyStructured={handleCopyStructured}
            onOpenPrintPreview={() => setIsPrintModalOpen(true)}
            copiedToast={copiedToast}
          />
        )}
        {activeTab === 'evaluacion' && <EvaluationLegalView />}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="no-print border-t border-[#E2E8F0] bg-white mt-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#475569]">
          <div className="space-y-1">
            <p className="font-semibold text-[#0F172A]">
              Studio Ghibli y Empatía en Ciencias Sociales · Entorno Universitario de Didáctica (Canarias)
            </p>
            <p>
              Fundamentado en el Decreto 211/2022 (BOC n.º 231), Real Decreto 157/2022 (LOMLOE), marcos BFI/UNESCO y literatura empírica en Didáctica de las Ciencias Sociales.
            </p>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <a
              href={CANARIAS_OFFICIAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#1E5B88] hover:underline whitespace-nowrap"
            >
              Ordenación Primaria Canarias
            </a>
            <button
              type="button"
              onClick={() => navigateTo('taller')}
              className="text-[#1F5C48] font-semibold hover:underline whitespace-nowrap cursor-pointer"
            >
              Ir al Taller SdA
            </button>
          </div>
        </div>
      </footer>

      {/* Printable Official Canary Islands SdA Sheet + Preview Modal */}
      <PrintableSdaSheet
        draft={sdaDraft}
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        onCopyStructured={handleCopyStructured}
        copiedToast={copiedToast}
      />
    </div>
  );
}
