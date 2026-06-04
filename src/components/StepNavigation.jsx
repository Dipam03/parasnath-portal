function StepNavigation({
  onPrevious,
  onNext,
  previousLabel = 'Previous',
  nextLabel = 'Next',
  showPrevious = true,
  nextDisabled = false,
  previousDisabled = false,
}) {
  return (
    <div className="mt-8 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-4 animate-pop-in">
      {showPrevious ? (
        <button
          type="button"
          onClick={onPrevious}
          disabled={previousDisabled}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm motion-transition hover:-translate-y-0.5 hover:bg-slate-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400"
        >
          {previousLabel}
        </button>
      ) : (
        <span />
      )}

      <button
        type="button"
        onClick={onNext}
        disabled={nextDisabled}
        className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm motion-transition hover:-translate-y-0.5 hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-emerald-300"
      >
        {nextLabel}
      </button>
    </div>
  )
}

export default StepNavigation
