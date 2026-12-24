import { Fragment } from 'react';
import { Check } from 'lucide-react';
import { cn } from '../../../utils/cn';

function circleClass(step, current) {
  const isDone = step.id < current;
  const isCurrent = step.id === current;

  return cn(
    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold',
    isDone && 'border-sky-500 bg-sky-100 text-sky-700',
    isCurrent && 'border-sky-600 bg-sky-600 text-white shadow-sm shadow-sky-200',
    !isDone && !isCurrent && 'border-slate-300 bg-white text-slate-400'
  );
}

export default function WizardStepper({ steps = [], current, onStepClick }) {
  const handleStepClick = (target) => {
    if (target < current) onStepClick?.(target);
  };

  return (
    <>
      <nav aria-label="Wizard steps" className="hidden w-60 shrink-0 lg:block">
        <ol className="space-y-2">
          {steps.map((step) => {
            const isDone = step.id < current;
            const isCurrent = step.id === current;
            const canJump = isDone;

            return (
              <li key={step.id}>
                <button
                  type="button"
                  onClick={() => handleStepClick(step.id)}
                  disabled={!canJump}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={cn(
                    'flex w-full items-start gap-3 rounded-xl border p-3 text-left transition',
                    isCurrent ? 'border-sky-200 bg-sky-50' : 'border-slate-200 bg-white',
                    canJump ? 'cursor-pointer hover:border-slate-300 hover:bg-slate-50' : 'cursor-default',
                    !canJump && !isCurrent && 'opacity-60'
                  )}
                >
                  <span className={circleClass(step, current)}>
                    {isDone ? <Check className="h-4 w-4" /> : step.id}
                  </span>
                  <span className="min-w-0">
                    <span
                      className={cn(
                        'block text-sm',
                        isCurrent ? 'font-semibold text-slate-900' : 'font-medium text-slate-600'
                      )}
                    >
                      {step.label}
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-slate-500">{step.hint}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <ol aria-label="Wizard steps" className="flex items-center gap-2 lg:hidden">
        {steps.map((step, index) => (
          <Fragment key={step.id}>
            <li>
              <button
                type="button"
                onClick={() => handleStepClick(step.id)}
                disabled={step.id >= current}
                aria-current={step.id === current ? 'step' : undefined}
                className={cn(
                  'flex items-center gap-1.5 rounded-lg px-1 py-1',
                  step.id < current ? 'cursor-pointer hover:bg-slate-50' : 'cursor-default'
                )}
              >
                <span className={cn(circleClass(step, current), 'h-6 w-6 text-[11px]')}>
                  {step.id < current ? <Check className="h-3.5 w-3.5" /> : step.id}
                </span>
                <span
                  className={cn(
                    'whitespace-nowrap text-[11px]',
                    step.id < current && 'text-sky-700',
                    step.id === current && 'font-semibold text-slate-800',
                    step.id > current && 'text-slate-400'
                  )}
                >
                  {step.shortLabel}
                </span>
              </button>
            </li>
            {index < steps.length - 1 && <li aria-hidden className="h-px min-w-2 flex-1 bg-slate-200" />}
          </Fragment>
        ))}
      </ol>
    </>
  );
}
