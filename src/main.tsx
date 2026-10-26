import '@fontsource-variable/schibsted-grotesk/wght.css';
import './estilos/base.css';
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {idiomaPreferido} from './i18n/textos.ts';
import {Sala} from './sala/Sala.tsx';

const idioma = idiomaPreferido(navigator.languages);
document.documentElement.lang = idioma;

const raiz = document.getElementById('raiz');
if (raiz) {
  createRoot(raiz).render(
    <StrictMode>
      <Sala idioma={idioma} />
    </StrictMode>,
  );
}
