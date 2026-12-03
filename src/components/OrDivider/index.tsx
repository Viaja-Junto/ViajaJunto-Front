/** Linha com "ou" no meio, entre duas formas de entrar. */
function OrDivider() {
  return (
    <div className="flex items-center gap-sm text-on-surface-muted type-body-sm">
      <span aria-hidden className="h-px flex-1 bg-outline" />
      ou
      <span aria-hidden className="h-px flex-1 bg-outline" />
    </div>
  );
}

export default OrDivider;
