/// <reference types="vite/client" />

/** Variáveis `VITE_*` do app. Ao criar uma nova, declare aqui e valide em `@/constants/env`. */
interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
