# ToDo en React Native + Supabase + UI Kitten + Zustand (Guía para estudiantes)

Este proyecto es una app simple de lista de tareas pensada para enseñar React Native moderno, manejo de estado con Zustand, y backend como servicio con Supabase. Toda la interfaz de usuario está en español.

Qué incluye
- Pantalla de Login con Supabase Auth (email y contraseña).
- Pantalla de Registro que además crea/actualiza un perfil en Postgres.
- Lista de tareas con Crear, Actualizar (toggle de completado), Eliminar y actualizaciones en tiempo real.
- UI hecha con UI Kitten; estado global manejado con Zustand.

Requisitos previos
- Node 20 o superior (package.json ya lo especifica).
- Android Studio (o Xcode si usas macOS y quieres iOS) y emulador/dispositivo.
- Haber seguido la guía oficial: https://reactnative.dev/docs/set-up-your-environment

Instalación
1) Instalar dependencias
- npm install
- iOS (solo macOS): cd ios && bundle install && bundle exec pod install

2) Ejecutar Metro (servidor de bundling)
- npm start

3) Compilar y correr la app
- Android: npm run android
- iOS (macOS): npm run ios

Configuración de Supabase
Este repo ya trae el cliente configurado en src\lib\supabase.ts con los valores de ejemplo. Para tu propio proyecto:
- Abre src\lib\supabase.ts y coloca tu SUPABASE_URL y SUPABASE_ANON_KEY desde Supabase Dashboard → Settings → API.
- Asegúrate de tener habilitado Realtime para la tabla todos (ver más abajo).

Esquema de base de datos y políticas (RLS)
Ejecuta este SQL en el editor de SQL de Supabase para crear tablas y políticas seguras por usuario.

-- Extensión UUID (si no está habilitada)
create extension if not exists "pgcrypto";

-- Tabla de perfiles (opcional, simple)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text
);

-- Tabla de tareas
create table if not exists public.todos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  completed boolean not null default false,
  inserted_at timestamp with time zone not null default now()
);

-- Habilitar RLS
alter table public.profiles enable row level security;
alter table public.todos enable row level security;

-- Políticas: cada usuario ve y cambia solo sus filas
create policy "Read own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "Upsert own profile" on public.profiles
  for insert with check (auth.uid() = id);
create policy "Update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Read own todos" on public.todos
  for select using (auth.uid() = user_id);
create policy "Insert own todos" on public.todos
  for insert with check (auth.uid() = user_id);
create policy "Update own todos" on public.todos
  for update using (auth.uid() = user_id);
create policy "Delete own todos" on public.todos
  for delete using (auth.uid() = user_id);

-- Realtime: agregar la tabla a la publicación
alter publication supabase_realtime add table public.todos;

Habilitar Realtime
- En Supabase Dashboard → Realtime, habilita Realtime para el esquema public o específicamente para la tabla todos.

Estructura del proyecto
- App.tsx → Composición de proveedores UI (UI Kitten), status bar y ruteo simple según sesión.
- src\lib\supabase.ts → Configuración del cliente Supabase para React Native (AsyncStorage para la sesión).
- src\store\auth.ts → Store de autenticación con Zustand (init, login, register, logout).
- src\store\todos.ts → Store de tareas con Zustand (CRUD + suscripción a Realtime).
- src\screens\LoginScreen.tsx → UI de inicio de sesión.
- src\screens\RegisterScreen.tsx → UI de registro.
- src\screens\TodoScreen.tsx → UI de la lista de tareas.
- android\app\src\main\AndroidManifest.xml → Permiso de Internet (ya incluido).

Arquitectura de la app (alto nivel)
- Capa de UI (React Native + UI Kitten): componentes visuales y pantallas. No contiene lógica de negocio compleja; delega en los stores.
- Capa de Estado (Zustand): dos stores pequeños (auth y todos). La UI lee estado y ejecuta acciones expuestas por los stores.
- Capa de Datos (Supabase): módulo único src\lib\supabase.ts que exporta el cliente oficial. Los stores llaman a supabase.from(...), supabase.auth..., etc.
- Realtime: el store de todos abre un canal a Postgres para escuchar INSERT/UPDATE/DELETE filtrados por user_id y mantener la lista en sincronía.
- Navegación: ruteo muy simple controlado en App.tsx según si hay sesión o no (login/register ↔ todo).

Zustand para principiantes (cómo y por qué)
- ¿Qué es? Una librería minimalista de estado global: sin boilerplate, con una API directa.
- Patrón usado aquí:
  - Un archivo por store (auth.ts, todos.ts).
  - Cada store expone: estado mínimo, flags de loading/error y acciones async.
  - La UI usa useAuthStore(...) o useTodosStore(...) para leer y disparar acciones.
- Ejemplos reales en el repo:
  - Auth
    - init(): lee la sesión actual y escucha cambios con supabase.auth.onAuthStateChange.
    - login/register/logout(): delega en supabase.auth y actualiza flags de loading/error.
  - Todos
    - load(): trae tareas del usuario autenticado ordenadas por fecha.
    - add/toggle/remove(): operaciones CRUD vía supabase.from('todos').
    - startRealtime()/stopRealtime(): suscribe/desuscribe al canal de cambios de Postgres.
- Buenas prácticas con Zustand
  - Mantén el estado mínimo posible (evita duplicar datos que se puedan derivar).
  - Agrupa la lógica de negocio en acciones del store; deja la UI limpia.
  - Maneja errores en el store y expón mensajes listos para la UI.
  - Si una pantalla necesita solo una parte del store, puedes usar selectores para evitar renders innecesarios: useTodosStore(s => s.items).

Patrones recomendados en este proyecto
- Un único cliente de API por app (src\lib\supabase.ts) para centralizar configuración y sesión.
- Stores pequeños y enfocados, con nombres de acciones que describen intención (add, toggle, remove).
- Suscripciones Realtime encapsuladas en el store (no en la UI) y limpiadas en useEffect de la pantalla.
- UI desacoplada: las pantallas no conocen detalles de la base de datos, solo usan el store.
- Strings de UI en español para una experiencia consistente.

Cómo funciona Realtime
- El store crea un canal: supabase.channel('public:todos').on('postgres_changes', ...).
- Se filtra por user_id para recibir solo eventos del usuario actual.
- En cada evento:
  - INSERT: agrega el nuevo item al inicio.
  - UPDATE: reemplaza el item correspondiente.
  - DELETE: quita el item por id.
- stopRealtime elimina el canal al desmontar la pantalla.

Ejecutar la app (resumen)
- npm start
- En otra terminal: npm run android (o npm run ios en macOS)

Solución de problemas
- TypeError: Network request failed
  - Verifica que SUPABASE_URL y el anon key sean correctos en src\lib\supabase.ts.
  - Asegúrate de que el emulador tenga Internet y que AndroidManifest incluya android.permission.INTERNET (ya está).
- No se crean tareas
  - Debes estar autenticado. El método add() sale si no hay usuario.
  - Revisa las políticas RLS y que user_id sea auth.uid().
  - Habilita Realtime si esperas ver cambios al instante.
- iOS: errores de CocoaPods
  - Ejecuta bundle install y luego bundle exec pod install dentro de ios.

FAQ (rápidas)
- ¿Por qué Zustand y no Redux?
  - Menos boilerplate, curva de aprendizaje más suave para principiantes, y suficiente para apps medianas.
- ¿Dónde pongo lógica nueva?
  - En el store correspondiente. Si es de usuario/autenticación, en auth.ts; si es de tareas, en todos.ts.
- ¿Puedo agregar más pantallas?
  - Sí, crea nuevas pantallas en src\screens y usa el patrón de ruteo simple de App.tsx o integra React Navigation si lo prefieres.

Recursos recomendados
- React Native: https://reactnative.dev
- Zustand: https://github.com/pmndrs/zustand
- Supabase: https://supabase.com/docs
- UI Kitten: https://akveo.github.io/react-native-ui-kitten/

Notas finales
- No usamos Axios: el cliente oficial de Supabase cubre Auth, Postgres y Realtime.
- El código es intencionalmente simple para enseñar: archivos mínimos y funciones claras.
