# PUBLICACION_IOS.md

## Objetivo
Guía paso a paso para compilar y publicar una app React Native en App Store desde Windows usando compilación en la nube (Ej.: Expo EAS Build). iOS requiere macOS para compilar y firmar; las plataformas cloud lo resuelven.

## Requisitos previos
- Programa de Desarrolladores de Apple activo (99 USD/año)
- App creada en App Store Connect: https://appstoreconnect.apple.com
- Identificador de paquete (Bundle ID) decidido y definitivo
- Recursos y textos:
  - Icono 1024×1024 PNG sin transparencia
  - Capturas por familia de dispositivo (al menos iPhone 6.7" y 6.5")
  - Descripción, keywords, URL de soporte y marketing, Política de Privacidad
- Versionado:
  - `CFBundleShortVersionString` (ej.: `1.0.0`) visible al usuario
  - `CFBundleVersion` (build number) debe incrementarse en cada envío
- Desde Windows: utilizar EAS (Expo) u otro CI en la nube (Codemagic, Bitrise, App Center)

## 1) Crear la app en App Store Connect
- Entra a "My Apps" → "+" → "New App".
- Plataforma: iOS, define Nombre, Idioma principal, `Bundle ID` (debe coincidir con el del proyecto), `SKU` y accesos.

## 2) Configurar el identificador y versiones en el proyecto
- Si usas Expo Managed o Bare con EAS, puedes definir bundle identifier y versiones en `app.json`/`app.config.js`.
- En proyectos React Native "bare", el `bundle identifier` vive en el proyecto `ios`; con EAS también puedes parametrizarlo.
- Asegúrate de tener consistencia: el `Bundle ID` en App Store Connect debe ser idéntico al del build.

## 3) Configurar y usar EAS Build desde Windows (recomendado)
- Instala CLI y autentícate:
  ```powershell
  npm i -g eas-cli expo-cli
  expo login
  eas login
  ```
- Inicializa EAS en tu proyecto:
  ```powershell
  eas build:configure
  ```
  - Selecciona iOS (y Android si quieres). Permite que EAS gestione certificados y perfiles de aprovisionamiento.
- Lanza un build iOS en la nube:
  ```powershell
  eas build -p ios --profile production
  ```
  - EAS generará un `.ipa` o un archivo listo para subir a App Store Connect.
- Subir automáticamente a App Store Connect (opcional):
  ```powershell
  eas submit -p ios --latest
  ```

### Notas
- Si no usas Expo Managed (proyecto RN "bare"), verifica que los módulos nativos estén correctamente vinculados. EAS soporta ambos tipos de proyectos.
- EAS puede crear y rotar certificados/profiles automáticamente, evitando problemas de firma.

## 4) Completar metadatos en App Store Connect
- En tu app → pestaña "App Information" y "Prepare for Submission":
  - Subtítulo, descripción, keywords
  - URLs de soporte y marketing
  - Privacidad de la app (etiquetas de nutrición de privacidad): declara datos recolectados/uso
  - Capturas de pantalla requeridas por familia de dispositivos:
    - iPhone 6.7" (1290×2796), 6.5" (1242×2688), y opcional 5.5" (1242×2208)
    - Si soportas iPad, añade sus tamaños correspondientes
  - Icono 1024×1024 (sin alpha)

## 5) TestFlight (altamente recomendado)
- Cuando el build esté en App Store Connect, ve a la pestaña "TestFlight".
- Agrega testers internos (disponible casi al instante). Testers externos requieren una breve revisión Beta.
- Prueba exhaustivamente antes de enviar a revisión de la App Store.

## 6) Enviar a revisión y publicar
- En la sección "App Store", selecciona el build, rellena metadatos faltantes, export compliance, y envía a revisión.
- Tras aprobación, publica inmediatamente, manualmente o con lanzamiento por fases.

## Errores comunes y soluciones
- Firma/certificados: deja que EAS/Codemagic gestione automáticamente para evitar conflictos.
- `Bundle ID` no coincide: debe ser exacto.
- `CFBundleVersion` debe incrementarse en cada envío.
- Faltan capturas de tamaños requeridos: bloquea el envío.
- Etiquetas de privacidad incompletas: bloquean la revisión.

## Consejos adicionales
- Usa TestFlight para detectar problemas de último momento.
- Mantén un `CHANGELOG` y sincroniza `version`/`build number` con tu pipeline de CI.
- Considera automatizar `eas submit` tras cada build de producción.

## Comandos útiles (resumen)
```powershell
npm i -g eas-cli expo-cli
expo login
eas login
eas build:configure
eas build -p ios --profile production
eas submit -p ios --latest
```