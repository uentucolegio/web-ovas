# Tecnologías y fuentes de la ampliación

Consulta: 17 de octubre de 2026.

## Implementado en este OVA

- Reveal.js y GSAP, incluidos como copias locales: navegación entre láminas y animaciones breves que respetan prefers-reduced-motion.
- Botones accesibles: recorrido paso a paso de escenarios preparados, con navegación anterior y siguiente. No se ejecuta Java durante el recorrido.
- localStorage: guarda en el navegador los puntos, las insignias y los descubrimientos. El acceso puede fallar o variar con file:// y restricciones de privacidad.
  https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
- Repaso por recuperación activa: tarjetas que se revelan al tocarlas y una pregunta de comprobación al final.

## Alternativas investigadas

Mermaid permite diagramas desde texto y títulos/descripciones accesibles. Para cuatro recorridos pequeños se eligieron botones y texto: reducen dependencias y mantienen los controles de pasos simples. Mermaid no está incluido ni se afirma que se ejecute aquí.
https://mermaid.js.org/syntax/classDiagram
https://mermaid.js.org/config/accessibility

PIT permite analizar si una suite detecta mutaciones reales del programa. La OVA de pruebas incluye una simulación didáctica de defectos y un anexo de JUnit parametrizado; no ejecuta PIT en el navegador.
https://pitest.org/

## Referencias del tema añadidas

- Oracle: comando javac (JDK 17): https://docs.oracle.com/en/java/javase/17/docs/specs/man/javac.html
  Compilación, codificación y compatibilidad de versión.
- Apache Maven: primeros pasos: https://maven.apache.org/guides/getting-started/index.html
  Convenciones de proyecto y construcción reproducible.
- Oracle: paquete java.lang (Java 17): https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/package-summary.html
  Consulta oficial de tipos y excepciones del lenguaje.

Las referencias iniciales permanecen en la sección Bibliografía.
