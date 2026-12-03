/** Recarrega a página. Fica isolado para poder ser trocado nos testes (o jsdom não recarrega). */
function reloadPage() {
  window.location.reload();
}

export { reloadPage };
