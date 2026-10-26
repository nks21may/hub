import '@fontsource-variable/archivo/wdth.css';
import '@fontsource/mansalva/latin-400.css';
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {idiomaPreferido} from '../i18n/textos.ts';
import {Mundo} from './Mundo.tsx';

const idioma = idiomaPreferido(navigator.languages);
document.documentElement.lang = idioma;

const raiz = document.getElementById('raiz');
if (raiz) {
  createRoot(raiz).render(
    <StrictMode>
      <Mundo idioma={idioma} />
    </StrictMode>,
  );
}
