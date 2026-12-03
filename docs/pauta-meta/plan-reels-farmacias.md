# ALIAR ROSARIO · Plan de pauta en Meta para los 4 reels de Farmacias Fundadoras

Versión 1 · 3 de diciembre de 2026 · Presupuesto de la primera etapa: **US$ 20 en total** · Inscripción abierta hasta el **1.º de enero de 2027**, salida el 15 de enero.

---

## 1. El resumen en cinco líneas

1. **La conversión que optimizamos es una conversación de WhatsApp** con el coordinador, no el formulario. Con US$ 20 Meta nunca va a juntar los ~50 resultados por semana que necesita para aprender con un evento de sitio web; con conversaciones sí recibe señal, y una farmacia se suma hablando con una persona.
2. **La postulación se cierra en el chat**: el coordinador responde en minutos, hace tres preguntas y manda el link al formulario (o carga los datos él mismo).
3. **Tres etapas**: prueba de los 4 reels (US$ 8) → empuje de los 2 mejores (US$ 7) → recordatorio de cierre a quienes ya los vieron (US$ 5).
4. **El reel filtra al público.** Con tan poca plata no hay segmentación que encuentre solo farmacéuticos: el primer segundo tiene que decir «¿Tenés una farmacia en Rosario?».
5. **La pauta no reemplaza al contacto directo.** En un negocio tan local, mandar el reel por WhatsApp a farmacias concretas rinde más que cualquier anuncio. La pauta suma alcance y credibilidad.

---

## 2. Embudo y objetivo

```
Ve el reel (impresión)
  → Lo mira 3 s o más (gancho)
    → Toca «Enviar mensaje de WhatsApp»      ← Meta optimiza acá
      → El coordinador responde y califica   ← dueño/a o farmacéutico/a a cargo, barrio
        → Postulación (formulario completo)  ← LA CONVERSIÓN del proyecto
          → Reunión de 15 minutos
            → Farmacia Fundadora
```

| Indicador | Meta para esta etapa (US$ 20) |
|---|---|
| Conversaciones iniciadas | 15 o más |
| Conversaciones con una farmacia real | 6 o más |
| **Postulaciones que vienen de la pauta** | **5 o más** |
| Costo por postulación | US$ 4 o menos |
| Barrios del piloto con alguna postulación | Al menos 3 de los 6 |

> Estimación, no promesa: en Argentina el costo cada 1000 impresiones suele estar entre US$ 0,50 y US$ 2, así que US$ 20 deberían dar entre 10.000 y 40.000 impresiones en Rosario. La mayoría las va a ver gente que no tiene farmacia; por eso medimos postulaciones, no clics.

---

## 3. Configuración necesaria (antes de gastar un peso)

Hacelo en este orden. Lo marcado con ⚠️ frena la campaña si falta.

### 3.1 Cuentas

- [ ] ⚠️ **Portfolio comercial** (Meta Business Suite) con la página de Facebook y la cuenta de Instagram de ALIAR ROSARIO conectadas entre sí.
- [ ] ⚠️ **Cuenta publicitaria** dentro del portfolio. Elegí bien la moneda y la zona horaria (Argentina, GMT-3): después no se cambian.
- [ ] ⚠️ **Medio de pago.** Si pagás con tarjeta argentina, el resumen suma IVA y percepciones sobre el gasto. Decidí si los US$ 20 son *con* o *sin* impuestos y cargá el presupuesto en consecuencia.
- [ ] Dos personas con acceso de administrador (si se bloquea una cuenta, no perdés todo).

### 3.2 WhatsApp

- [ ] ⚠️ **Conectar el WhatsApp Business del proyecto (+54 9 341 718 1147) a la página de Facebook** (Configuración de la página → Cuentas vinculadas → WhatsApp). Sin esto no existe el botón «Enviar mensaje de WhatsApp».
- [ ] **Mensaje de bienvenida** y **mensaje de ausencia** fuera de horario (ver sección 8).
- [ ] **Respuestas rápidas** cargadas: `/hola`, `/form`, `/reunion`, `/costo`.
- [ ] Una **etiqueta** por estado: `Pauta R1…R4`, `Farmacia real`, `Postulada`, `Reunión`, `No califica`.
- [ ] ⚠️ Alguien que responda en **menos de 15 minutos** entre las 8 h y las 21 h durante las etapas pagas. Un chat que tarda horas en contestarse es plata perdida.

### 3.3 Píxel de Meta y sitio (para medir y para el retargeting)

La landing ya tiene todo programado: guarda los UTM de la visita, los muestra en `/admin/` y manda los eventos `PageView`, `Contact` (toque en WhatsApp) y `Lead` (postulación enviada). **Solo falta el ID del píxel.**

- [ ] Crear el píxel: Administrador de eventos → Conectar orígenes de datos → Web → «ALIAR ROSARIO web».
- [ ] Pegar el ID en `script.js`, `CONFIG.metaPixelId` (solo números) y publicar.
- [ ] Probar con la extensión **Meta Pixel Helper** o con «Probar eventos»: abrir la web, tocar WhatsApp y mandar una postulación de prueba; tienen que aparecer los tres eventos.
- [ ] Verificar el dominio `aliarargentina.app` en Configuración del negocio → Seguridad de la marca → Dominios.
- [ ] La política de privacidad (`/privacidad/`) ya menciona el píxel. ✔

### 3.4 Públicos guardados (Públicos → Crear público)

| Nombre | Tipo | Regla | Para |
|---|---|---|---|
| `PA-video50-30d` | Personalizado · Video | Vieron al menos el 50 % de cualquiera de los 4 reels, últimos 30 días | Etapa 3 |
| `PA-ig-interaccion-30d` | Personalizado · Cuenta de Instagram | Interactuaron con la cuenta, últimos 30 días | Etapa 3 |
| `PA-web-30d` | Personalizado · Sitio web | Todos los visitantes, últimos 30 días | Etapa 3 |
| `PA-web-postulados-60d` | Personalizado · Sitio web | Evento `Lead`, últimos 60 días | **Excluir** en todas las etapas |

> No subas la lista de farmacias postuladas como «lista de clientes» para excluirlas: la política de privacidad dice que esos datos no se usan para publicidad. Excluí con el evento `Lead` del píxel y listo.

### 3.5 Los reels (requisitos técnicos y de política)

- **Formato:** 9:16, 1080 × 1920, MP4 H.264, de 15 a 30 segundos. Subtítulos quemados: la mayoría lo ve sin sonido.
- **Zona segura:** nada importante en el 14 % de arriba ni en el 35 % de abajo (ahí van el nombre de la cuenta, el texto del anuncio y el botón).
- **Primer segundo:** la pregunta filtro en pantalla, grande: «¿Tenés una farmacia en Rosario?».
- **Último plano:** logo + «Postulá tu farmacia · Inscripción hasta el 1.º de enero».
- **Fechas:** revisá que ningún reel diga «10 de diciembre». Ese era el cierre anterior y todavía aparece en `docs/campana-instagram/plan.md`.
- **Política de salud de Meta:** estos anuncios le hablan a un negocio, no venden salud. Que no aparezcan medicamentos de venta bajo receta ni frases como «vendé medicamentos online»; usá «cotizá recetas por WhatsApp» y «venta online de perfumería y dermocosmética». Así bajás el riesgo de rechazo y cumplís la guía de marca (12.8).
- **Publicalos primero como reels orgánicos** en Instagram. Después, en el Administrador de anuncios, usá **«Usar publicación existente»**: los «me gusta» y comentarios de la pauta quedan en el reel y suman prueba social. No uses el botón «Promocionar» de la app: no deja elegir objetivo, público ni ubicaciones como necesitamos.

---

## 4. Estructura de la campaña

Una sola campaña, para que la poca plata no se reparta en pedacitos.

```
CAMPAÑA  fundadoras-reels-dic26 · WhatsApp
│  Objetivo: Interacción · Ubicación de la conversión: Apps de mensajes → WhatsApp
│  Meta de rendimiento: Maximizar el número de conversaciones
│  Categoría especial: ninguna · Presupuesto: a nivel conjunto (no Advantage+)
│
├── CONJUNTO A · frio-rosario-4reels          Etapa 1 · US$ 2/día · 4 días
│     ├── R1-<ángulo>   (código de mensaje: R1)
│     ├── R2-<ángulo>   (R2)
│     ├── R3-<ángulo>   (R3)
│     └── R4-<ángulo>   (R4)
│
├── CONJUNTO B · frio-rosario-ganadores       Etapa 2 · US$ 1/día · 7 días
│     └── los 2 mejores reels de la etapa 1 (duplicados del conjunto A)
│
└── CONJUNTO C · retarget-vieron-reels        Etapa 3 · US$ 1/día · 5 días
      └── el reel de cierre / convocatoria (el que mejor funcionó o el de «Fundadoras»)
```

Si Meta te pide un presupuesto diario mínimo mayor al de la tabla (depende de la moneda de la cuenta), usá ese mínimo y acortá la etapa en la misma proporción para no pasarte de US$ 20.

### 4.1 Público de los conjuntos A y B (en frío)

| Campo | Valor | Por qué |
|---|---|---|
| Ubicación | **Rosario + 15 km**, «Personas que viven en esta ubicación» | Entra el Gran Rosario (Funes, VGG, Baigorria, Pérez) sin irte a otra ciudad |
| Edad | 25 a 65 | Dueños, farmacéuticos a cargo e hijos que manejan las redes del negocio |
| Idioma | Español | |
| Segmentación detallada | Intereses: *Farmacia*, *Farmacéutico*, *Farmacología*, *Medicamento de venta libre*, *Dermocosmética*. Comportamiento: *Administradores de páginas de empresas*. Combinados con «o» | Busca dueños de negocio cerca del rubro. Meta cambia los nombres seguido: si alguno no aparece, usá el más parecido |
| Advantage+ público | **Desactivado** (público original) | Con US$ 2 por día, si lo dejás libre Meta se va a los vecinos, que contestan más barato |
| Excluir | `PA-web-postulados-60d` | No pagar por quien ya se postuló |

### 4.2 Público del conjunto C (retargeting)

- Incluir: `PA-video50-30d` + `PA-ig-interaccion-30d` + `PA-web-30d`.
- Excluir: `PA-web-postulados-60d`.
- Ubicación: Rosario + 15 km. Sin intereses: el filtro ya lo hizo el reel.
- Si el público tiene menos de 1000 personas, Meta puede no gastar todo; está bien, lo que sobra se usa en el contacto directo (sección 9).

### 4.3 Ubicaciones (manuales)

- ✅ Instagram: Reels, Historias, Explorar · Facebook: Reels, Historias.
- ❌ Audience Network, Messenger, columna derecha, Marketplace, videos in-stream: traen toques accidentales y gente fuera de público.

### 4.4 Opciones del anuncio

- **Botón:** «Enviar mensaje de WhatsApp».
- **Mensaje precargado, distinto por reel** (así sabés de qué reel vino cada chat, porque WhatsApp no pasa los UTM):
  `Hola, tengo una farmacia en Rosario y quiero saber más de ALIAR (R1)`
- **Mejoras de contenido de Advantage+: todas desactivadas** (música automática, filtros, variaciones de texto generadas). Pueden cambiar textos de salud o romper la marca.
- **Parámetros de URL** (para los anuncios que lleven a la web en etapas futuras):
  `utm_source={{site_source_name}}&utm_medium=paid&utm_campaign={{campaign.name}}&utm_content={{ad.name}}`

---

## 5. Presupuesto y calendario

| Etapa | Fechas | Conjunto | Por día | Total | Qué buscamos |
|---|---|---|---|---|---|
| 0 · Configuración | 3 y 4/12 | — | — | US$ 0 | Sección 3 completa, anuncios aprobados (la revisión tarda hasta 24 h) |
| 1 · Prueba | sáb 5/12 → mar 8/12 | A (4 reels) | US$ 2 | **US$ 8** | Saber qué reel engancha a farmacias |
| 2 · Empuje | mié 9/12 → mar 15/12 | B (2 ganadores) | US$ 1 | **US$ 7** | Postulaciones al mejor costo |
| Pausa paga | 16/12 → 26/12 | — | — | US$ 0 | Contacto directo, reuniones, orgánico |
| 3 · Cierre | dom 27/12 → jue 31/12 | C (retargeting) | US$ 1 | **US$ 5** | «Últimos días para postularte», a quien ya vio un reel |
| **Total** | | | | **US$ 20** | |

**Por qué este reparto:** el 40 % va a aprender (sin eso, el resto es a ciegas), el 35 % a explotar lo que funcionó y el 25 % a recuperar a los que dudaron, que en B2B son muchos: el farmacéutico ve el reel en el mostrador, le interesa y lo deja para después.

**Reglas para no romper el aprendizaje de Meta:**
- No toques nada las primeras 48 horas de cada etapa (ni presupuesto, ni público, ni texto).
- Para pasar a la etapa 2, **duplicá** los anuncios ganadores en el conjunto B; no edites el conjunto A. Después pausás el A.
- Cambios de presupuesto, de a un 20 % como máximo por día.

---

## 6. Qué rol cumple cada reel

No tengo los cuatro videos, así que asigná cada uno a un ángulo. Lo ideal es que sean cuatro puertas distintas para la misma decisión:

| Código | Ángulo sugerido | Objeción que responde | Primer segundo (texto en pantalla) |
|---|---|---|---|
| R1 | **Independencia** | «Me van a sacar los clientes» | ¿Tenés una farmacia en Rosario? Sigue siendo tuya. |
| R2 | **Ventas nuevas** (online, fuera de horario) | «No me sirve, vendo en el mostrador» | Tu farmacia cierra a las 21 h. Tu tienda online, no. |
| R3 | **Marketing en común / cómo funciona** | «No tengo tiempo ni equipo» | Una app, envíos y campañas como una cadena. Entre todas. |
| R4 | **Farmacias Fundadoras** (convocatoria) | «Lo veo después» | Buscamos 6 farmacias de barrio en Rosario. |

Si tus reels ya tienen otros temas, mantené la lógica: un ángulo y una objeción por reel, y la pregunta filtro al principio.

### 6.1 Textos del anuncio

Voseo, uno o dos emojis como máximo, sin emojis en el titular, el costo dicho en una frase (guía, sección 12).

**R1 · Independencia**
- Texto: ¿Tenés una farmacia en Rosario? Con ALIAR ROSARIO (Alianza y Respaldo para farmacias independientes) vendés online, cotizás recetas por WhatsApp y llegás a más vecinos, sin dejar de ser el único dueño de tu negocio, tu mostrador y tus clientes. No es una cadena ni una franquicia. Escribinos y te mostramos el prototipo en 15 minutos.
- Titular: Tu farmacia, con la fuerza de una red

**R2 · Ventas nuevas**
- Texto: Cuando bajás la persiana, el vecino compra en otro lado. Con la red ALIAR ROSARIO tu farmacia tiene tienda online, retiro en el mostrador y envío en el día. En el piloto no pagás abono: solo una comisión cuando concretás una venta. 🛵
- Titular: Vendé también fuera de horario

**R3 · Marketing en común**
- Texto: Una app, campañas en redes y envíos cuestan mucho para una farmacia sola. Entre todas, no. La red pone la tecnología y el marketing; vos seguís atendiendo a tu barrio como siempre. Escribinos por WhatsApp y te contamos cómo funciona.
- Titular: Marketing de cadena. Alma de barrio.

**R4 · Farmacias Fundadoras**
- Texto: Buscamos de 4 a 6 farmacias independientes de Rosario para salir el 15 de enero: Centro, Fisherton, Pichincha, Echesortu, Alberdi y Barrio Martin. 0 % costo fijo para arrancar. Cupos limitados por barrio, inscripción hasta el 1.º de enero. ✦
- Titular: Postulá tu farmacia como Fundadora

**Etapa 3 · Cierre (sobre el reel ganador o R4)**
- Texto: Viste cómo funciona ALIAR ROSARIO. La inscripción para Farmacias Fundadoras cierra el 1.º de enero y quedan cupos en algunos barrios. Escribinos hoy y coordinamos 15 minutos, cuando te quede cómodo.
- Titular: Inscripción abierta hasta el 1.º de enero

---

## 7. Cómo leer los resultados y decidir

### 7.1 Columnas para el Administrador de anuncios

Guardá esta vista personalizada: Importe gastado · Impresiones · Alcance · Frecuencia · Reproducciones de 3 s · ThruPlays · Reproducciones al 50 % · CTR (todos) · Conversaciones iniciadas · Costo por conversación.

Dos cálculos que Meta no muestra solo (sumalos en una planilla):
- **Gancho** = reproducciones de 3 s ÷ impresiones. Bueno: 25 % o más.
- **Retención** = ThruPlays ÷ reproducciones de 3 s. Bueno: 15 % o más.

### 7.2 La planilla que importa (fuera de Meta)

Una fila por chat. Es la única forma de saber cuántas **farmacias** llegaron, no cuántas personas.

| Fecha | Código (R1–R4) | Nombre | Farmacia | Barrio | ¿Farmacia real? | ¿Postulada? | ¿Reunión? |
|---|---|---|---|---|---|---|---|

### 7.3 Regla de decisión al final de la etapa 1 (martes 8/12 a la noche)

Ordená los reels por este criterio, en este orden:

1. Más **conversaciones con farmacias reales**.
2. Si empatan, menor **costo por conversación**.
3. Si siguen empatados (o no hubo chats), mayor **gancho**.

Los dos primeros pasan al conjunto B.

**Señales de alarma y qué hacer:**

| Si ves… | Probablemente… | Hacé esto |
|---|---|---|
| Gancho menor a 15 % en todos | El primer segundo no frena el dedo | Reeditá los 2 primeros segundos: la pregunta filtro grande y una cara o una farmacia real |
| Buen gancho, cero chats | El final no pide la acción o la oferta no se entiende | Último plano más claro: «Escribinos por WhatsApp» + «0 % costo fijo» |
| Muchos chats, pocas farmacias | El reel atrae vecinos | Pregunta filtro más explícita y sumá «para dueños de farmacia» en el texto |
| Frecuencia mayor a 3 en frío | El público ya está saturado | Normal en un nicho chico: pasá antes a retargeting o pausá |
| Anuncio rechazado | Política de salud | Sacá cualquier mención a medicamentos y pedí revisión; no lo dupliques sin cambios |

Con US$ 20 los números van a ser chicos: **una sola farmacia que se postula cambia el ranking.** Usá los datos para decidir qué reel empujar, no para sacar conclusiones definitivas.

---

## 8. Guion de WhatsApp (donde se gana o se pierde la conversión)

**Bienvenida automática:**
> ¡Hola! Gracias por escribir a ALIAR ROSARIO. Soy [nombre], coordinador de la red en Rosario. Para mostrarte cómo funciona, contame: ¿cómo se llama tu farmacia y en qué barrio está?

**Si es una farmacia (respuesta rápida `/form`):**
> ¡Genial! Para reservar tu lugar como Farmacia Fundadora completá este formulario de 1 minuto: https://aliarargentina.app/?utm_source=whatsapp&utm_medium=paid&utm_campaign=fundadoras-reels&utm_content=R1#form-postular
> Si preferís, pasame tu nombre y el de la farmacia y lo cargo yo. 🙌

(Cambiá `R1` por el código que trae el mensaje precargado: así `/admin/` muestra de qué reel vino cada postulación.)

**Si pregunta el costo (`/costo`):**
> En el piloto no hay abono: solo una comisión cuando concretás una venta por la plataforma. Te lo mostramos con números en la reunión de 15 minutos.

**Si no es una farmacia:**
> ¡Gracias por escribir! Por ahora estamos sumando farmacias; el 15 de enero abrimos para los vecinos. Si conocés una farmacia de barrio que le pueda interesar, pasale este número. 💚

**Fuera de horario:**
> ¡Gracias por escribir! Te respondemos mañana desde las 8 h. Si querés adelantar, dejanos el nombre de tu farmacia y el barrio.

---

## 9. Lo que no se paga y suma igual

- **Lista de farmacias objetivo:** 30 a 50 farmacias de los 6 barrios del piloto (Google Maps). Mandales el reel que mejor funcionó, por WhatsApp y con un mensaje personal. Es la acción con mejor costo por postulación de todo el plan.
- **Publicá los 4 reels orgánicos** en Instagram y Facebook, con los textos de la sección 6 y los hashtags de `docs/campana-instagram/plan.md`.
- **Pedí a cada farmacia postulada** que comparta el reel en sus historias: «Mi farmacia se suma a ALIAR ROSARIO».
- **Responder comentarios** de los anuncios en menos de un día: un comentario sin respuesta en un anuncio a farmacias genera desconfianza.

---

## 10. Checklist antes de activar

- [ ] WhatsApp conectado a la página y botón «Enviar mensaje de WhatsApp» disponible.
- [ ] Píxel con ID cargado en `script.js` y los eventos `PageView`, `Contact` y `Lead` probados.
- [ ] Los 4 reels publicados orgánicos, en 9:16, con subtítulos, la pregunta filtro en el primer segundo y la fecha **1.º de enero**.
- [ ] Ningún reel muestra medicamentos de venta bajo receta (validado por el referente farmacéutico).
- [ ] Campaña, conjunto A y 4 anuncios nombrados como en la sección 4, con mensaje precargado R1–R4.
- [ ] Mejoras de Advantage+ desactivadas · Audience Network desactivada · Advantage+ público desactivado.
- [ ] Público `PA-web-postulados-60d` excluido.
- [ ] Planilla de chats lista y alguien a cargo de responder en menos de 15 minutos.
- [ ] Límite de gasto de la cuenta en US$ 20 (Configuración de pagos → Límite de gasto de la cuenta) para no pasarte nunca.
