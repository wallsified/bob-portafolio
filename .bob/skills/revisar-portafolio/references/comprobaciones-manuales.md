# Comprobaciones manuales en el navegador

Pide a la persona que las haga y te confirme el resultado.

## 1. Funciona sin internet
1. Desactiva el wifi o activa el modo avión.
2. Abre `index.html` con doble clic.
3. La página completa debe verse, sin errores en la consola (F12 → pestaña Consola).

## 2. Cambia solo `datos.js`
1. Cambia el nombre en `datos.js` y guarda.
2. Recarga la página: el nombre nuevo debe aparecer sin tocar ningún otro archivo.

## 3. Secciones vacías
1. Deja `certificaciones: []` y recarga.
2. La sección de certificaciones y su título no deben aparecer.

## 4. Tema claro y oscuro
1. Usa el botón de sol/luna: la página debe cambiar de tema.
2. Recarga: debe recordar la elección.
3. Cambia el tema del sistema operativo y abre la página en una ventana privada: debe respetarlo.

## 5. Misma vista en móvil y escritorio
1. Abre las herramientas de desarrollo (F12) y activa la vista de dispositivo móvil.
2. Prueba 320, 390, 768 y 1440 px de ancho.
3. La estructura debe ser la misma (una columna centrada) y no debe haber desplazamiento horizontal.

## 6. Teclado y accesibilidad
1. Recorre la página solo con la tecla Tab: debe verse siempre dónde está el foco.
2. Abre y cierra las tarjetas con Enter o Espacio.
3. El enlace "Saltar al contenido" aparece al primer Tab.

## 7. Foto faltante
1. Cambia `persona.foto` a una ruta inexistente y recarga.
2. Deben aparecer las iniciales en lugar de la foto.