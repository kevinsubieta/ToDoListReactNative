# PUBLICACION_ANDROID.md

## Objetivo
Guía paso a paso para compilar y publicar una app React Native en Google Play desde Windows.

## Requisitos previos
- Cuenta de Desarrollador de Google Play (único pago, ~25 USD): https://play.google.com/console
- Java JDK instalado (para `keytool` y Gradle)
- Android SDK/Android Studio instalados (variables de entorno configuradas)
- Acceso al proyecto con el código fuente (carpeta `android` presente)
- Recursos gráficos y textos preparados:
  - Icono de Play Store 512×512 PNG
  - Feature graphic 1024×500
  - Capturas de pantalla (al menos 2 de teléfono)
  - Nombre, descripción corta y completa, categoría
  - URL de Política de Privacidad
  - Correo/URL de soporte
- Plan de versionado (`versionCode` incremental y `versionName` legible)

## 1) Configurar identificador y versiones
- Abre `android\app\build.gradle` y confirma:
  ```gradle
  defaultConfig {
      applicationId "com.tuempresa.tuapp" // NO cambiar después de publicar
      minSdkVersion 21
      targetSdkVersion 35 // o la última soportada
      versionCode 1       // Incrementar en cada release
      versionName "1.0.0" // Versión visible al usuario
  }
  ```
- Asegúrate de apuntar al API requerido por Play (normalmente el último estable).

## 2) Crear clave de firma (o usar Play App Signing)
Google recomienda Play App Signing; puedes subir con una "upload key" y dejar que Play gestione la clave de firma. Si quieres firmar localmente:
- En PowerShell (en la raíz del proyecto):
  ```powershell
  keytool -genkeypair -v -storetype JKS -keystore android\app\my-release-key.jks -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
  ```
- Crea el archivo `android\key.properties` (no lo subas al repositorio):
  ```
  storePassword=TU_STORE_PASSWORD
  keyPassword=TU_KEY_PASSWORD
  keyAlias=my-key-alias
  storeFile=../app/my-release-key.jks
  ```
- En `android\app\build.gradle`, verifica la configuración de firma:
  ```gradle
  def keystoreProperties = new Properties()
  def keystorePropertiesFile = rootProject.file("key.properties")
  if (keystorePropertiesFile.exists()) {
      keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
  }

  android {
    signingConfigs {
      release {
        if (keystoreProperties["storeFile"]) {
          storeFile file(keystoreProperties["storeFile"])
          storePassword keystoreProperties["storePassword"]
          keyAlias keystoreProperties["keyAlias"]
          keyPassword keystoreProperties["keyPassword"]
        }
      }
    }
    buildTypes {
      release {
        signingConfig signingConfigs.release
        minifyEnabled true
        shrinkResources true
        proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
      }
    }
  }
  ```

## 3) Compilar App Bundle (.aab) de release
- En PowerShell:
  ```powershell
  cd android
  .\gradlew clean bundleRelease
  ```
- Salida esperada: `android\app\build\outputs\bundle\release\app-release.aab`

## 4) Crear la app en Google Play Console
- Ve a https://play.google.com/console y crea una nueva app: idioma por defecto, nombre, tipo (App), gratuita o de pago.
- Completa la lista de tareas de configuración inicial (Ficha de Play, Políticas, Seguridad de datos, Clasificación de contenido, etc.).

## 5) Ficha de Play y contenido de la app
- Completa: nombre, descripciones, iconos, capturas, gráfico destacado, categoría, datos de contacto y URL de política de privacidad.
- Seguridad de datos: declara qué datos recolecta/compartes y con qué fines.
- Clasificación de contenido: completa el cuestionario.

## 6) Subir el .aab y pruebas internas
- Sección "Releases" → "Testing" → "Internal testing": crea un release.
- Sube `app-release.aab`.
- Agrega testers (correos o Google Groups) y lanza la prueba interna.
- Valida instalación en dispositivos reales/virtuales.

## 7) Lanzamiento a producción
- Cuando todo funcione, crea un release de Producción, sube el `.aab`, añade notas, y haz un rollout por fases (por ejemplo, 10%) si lo deseas.

## Errores comunes y soluciones
- `versionCode` repetido: incrementa `versionCode` en cada subida.
- `applicationId` distinto: debe coincidir entre tu app y la creada en Play.
- `targetSdkVersion` bajo: actualiza a la versión requerida por Play.
- Firma incorrecta: usa siempre la misma clave o adopta Play App Signing correctamente.
- Formularios incompletos (Seguridad de datos/Políticas): bloquean la publicación.

## Consejos adicionales
- Prueba primero en "Internal" y luego "Closed" antes de Producción.
- Revisa el tamaño del bundle y usa `minifyEnabled` y `shrinkResources` para optimizar.
- Lleva registro de `versionName` y `versionCode` en un CHANGELOG.

## Comandos útiles (resumen)
```powershell
cd android
.\gradlew clean bundleRelease
```