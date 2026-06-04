const steps = ['Step 1', 'Step 2', 'Step 3', 'Step 4']

function StepProgress({ currentStep = 1 }) {
  return (
    <div className="mb-6 rounded-xl border border-slate-200 bg-white p-4 animate-fade-in-up">
      <div className="flex items-center justify-between gap-2">
        {steps.map((stepLabel, index) => {
          const stepNumber = index + 1
          const isActive = stepNumber === currentStep
          const isCompleted = stepNumber < currentStep

          return (
            <div key={stepLabel} className="flex flex-1 items-center gap-2">
              <div className="flex items-center gap-2">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold motion-transition ${
                    isActive
                      ? 'bg-emerald-700 text-white shadow-md shadow-emerald-200/70 scale-105'
                      : isCompleted
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {stepNumber}
                </div>
                <span
                  className={`text-xs font-medium md:text-sm motion-transition ${
                    isActive
                      ? 'text-emerald-700'
                      : isCompleted
                        ? 'text-emerald-600'
                        : 'text-slate-500'
                  }`}
                >
                  {stepLabel}
                </span>
              </div>

              {stepNumber < steps.length ? (
                <div
                  className={`hidden h-0.5 flex-1 motion-transition md:block ${
                    stepNumber < currentStep ? 'bg-emerald-500' : 'bg-slate-200'
                  }`}
                />
              ) : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default StepProgress
