# -*- coding: utf-8 -*-
"""Plan de entrenamiento v2: carrera de 10 km en 9 semanas + WODs de CrossFit
adaptados al material de casa (mancuernas de discos hasta 20 kg en total,
entrenador de suspensión, gomas, minibandas, barras de flexiones, rueda
abdominal y tobilleras).

Los pasos de carrera van en segundos: [fase, segundos]. Fases: calentar,
trote, vivo, caminar, enfriar. El reproductor de la app los recorre.
"""

# ───────── Movimientos ─────────
# id: (nombre, cómo se hace, versión fácil)
MOVES = {
    "sentadilla": ("Sentadilla al aire", "Pies a la anchura de los hombros; baja llevando la cadera atrás con el pecho alto hasta que los muslos queden paralelos y sube empujando el suelo.", "Siéntate en una silla y levántate (sentadilla a caja)."),
    "goblet": ("Sentadilla goblet", "Mancuerna vertical pegada al pecho. Baja como si te sentaras, espalda recta y rodillas en la línea de los pies. Sube empujando con los talones.", "Sentadilla a una silla con la mancuerna."),
    "thruster": ("Thruster con mancuernas", "Mancuernas en los hombros, sentadilla completa y, al subir, aprovecha el impulso para llevarlas arriba con los brazos estirados.", "Menos peso, o sentadilla y press por separado."),
    "swing": ("Swing con mancuerna", "Una mancuerna sujeta con las dos manos. Bisagra de cadera y lánzala hasta la altura del pecho con un golpe de cadera, no con los brazos. Comprueba antes los cierres de los discos.", "Peso muerto con la mancuerna, sin lanzarla."),
    "snatch": ("Arrancada alterna con mancuerna", "Desde el suelo entre los pies, sube la mancuerna en un solo gesto hasta arriba con el brazo estirado. Alterna los brazos.", "Cargada y press a una mano, más despacio."),
    "cargapress": ("Cargada y press", "Sube las mancuernas del suelo a los hombros con un tirón de cadera y empújalas arriba.", "Empieza desde las rodillas en lugar del suelo."),
    "pesomuerto": ("Peso muerto con mancuernas", "Espalda recta, cadera atrás; baja las mancuernas por delante de las piernas hasta media tibia y sube apretando los glúteos.", "Menos recorrido."),
    "rdl": ("Peso muerto rumano", "Rodillas algo flexionadas, lleva la cadera atrás deslizando las mancuernas por los muslos hasta notar estiramiento detrás de las piernas. Vuelve apretando glúteos.", "Baja menos si se arquea la espalda."),
    "zancada": ("Zancada atrás", "Paso largo atrás y baja la rodilla trasera cerca del suelo; vuelve empujando con la pierna de delante. Alterna.", "Agárrate al entrenador de suspensión o a una silla."),
    "zancadadb": ("Zancada atrás con mancuernas", "Igual que la zancada atrás, con una mancuerna en cada mano y el tronco erguido.", "Sin peso."),
    "stepup": ("Subida al escalón", "Sube a un escalón o banco estable con una pierna, estírala del todo arriba y baja controlando. Alterna.", "Escalón más bajo."),
    "flexion": ("Flexiones en barras", "Manos en las barras, cuerpo recto de cabeza a talones; baja el pecho entre las manos y empuja.", "Barras sobre el sofá o un escalón, o de rodillas."),
    "press": ("Press de hombros", "De pie, abdomen apretado, empuja las mancuernas desde los hombros hasta arriba sin arquear la espalda.", "Sentado con la espalda apoyada."),
    "pushpress": ("Push press", "Pequeña flexión de rodillas y empuja las mancuernas arriba aprovechando el impulso de las piernas.", "Menos peso."),
    "remotrx": ("Remo en TRX", "Agarra las asas, inclínate atrás con el cuerpo recto y tira del pecho hacia las manos juntando los omoplatos.", "Más vertical: cuanto más de pie, más fácil."),
    "remo1": ("Remo a una mano", "Mano y rodilla apoyadas en una silla, espalda recta; lleva la mancuerna hacia la cadera.", "Menos peso."),
    "burpee": ("Burpee sin salto", "Manos al suelo, pies atrás de uno en uno, vuelve a traerlos y ponte de pie. Sin saltar: cuida rodillas y tobillos.", "Con las manos en un banco o el sofá."),
    "jacks": ("Jumping jacks", "Saltos abriendo piernas y brazos. Con tu peso, mejor la versión sin impacto: paso lateral alterno con los brazos arriba.", "Paso lateral sin salto."),
    "patinador": ("Patinador", "Pasos o saltitos laterales de una pierna a otra, tocando el suelo con la mano contraria.", "Paso lateral sin salto."),
    "climber": ("Escaladores", "En posición de flexión, lleva las rodillas al pecho alternando, a ritmo constante.", "Con las manos en el sofá o un escalón."),
    "abdominal": ("Abdominales", "Tumbado con las rodillas dobladas, sube hasta sentarte y baja controlando.", "Crunch corto."),
    "hollow": ("Hollow (barquita)", "Boca arriba, lumbar pegada al suelo; despega hombros y piernas y aguanta.", "Rodillas dobladas."),
    "plancha": ("Plancha frontal", "Antebrazos y pies apoyados, cuerpo recto, abdomen y glúteos apretados.", "Rodillas apoyadas."),
    "lateral": ("Plancha lateral", "Apoyado en un antebrazo y el lateral del pie, cuerpo recto. Alterna lados.", "Rodillas apoyadas."),
    "rueda": ("Rueda abdominal", "De rodillas, rueda hacia delante con el abdomen apretado hasta donde la lumbar aguante sin hundirse, y vuelve.", "Recorrido corto."),
    "twist": ("Giro ruso", "Sentado con el tronco inclinado atrás, gira la mancuerna de un lado a otro.", "Sin peso o con los pies apoyados."),
    "granjero": ("Paseo del granjero", "Una mancuerna pesada en cada mano; camina erguido con pasos cortos o aguanta en el sitio.", "Menos peso."),
    "pullapart": ("Separación de goma", "Goma a la altura del pecho con los brazos estirados; ábrela juntando los omoplatos.", "Goma más suave."),
    "puente": ("Puente de glúteo con minibanda", "Boca arriba con los pies apoyados, eleva la cadera apretando glúteos y empujando las rodillas hacia fuera.", "Sin banda."),
    "monster": ("Pasos con minibanda", "Minibanda sobre las rodillas, semisentadilla y pasos laterales sin que las rodillas se junten. Protege las rodillas al correr.", "Banda más suave."),
    "deadbug": ("Dead bug", "Boca arriba, brazos al techo y rodillas a 90°; estira un brazo y la pierna contraria sin despegar la lumbar.", "Solo piernas."),
    "superman": ("Superman", "Boca abajo, eleva a la vez brazos y piernas unos centímetros y aguanta.", "Alterna brazo y pierna."),
    "popup": ("Pop-up de surf", "Tumbado boca abajo, manos junto al pecho; empuja y sube a posición de surf.", "En dos tiempos: rodilla y pie."),
    "gemelos": ("Elevación de talones", "En el borde de un escalón, sube de puntillas y baja lento por debajo del escalón. Fortalece gemelo y tendón de Aquiles para correr.", "En el suelo plano."),
    "wallsit": ("Sentadilla en pared", "Espalda en la pared y muslos paralelos al suelo; aguanta.", "Más alto."),
    "inchworm": ("Gusano", "De pie, manos al suelo, camina con ellas hasta la plancha y vuelve.", "Rodillas flexionadas."),
    "cadera": ("Apertura de cadera", "Rodillas arriba alternas, abriéndolas hacia fuera.", ""),
    "circulos": ("Círculos de brazos", "Círculos amplios de brazos hacia delante y hacia atrás.", ""),
    "marcha": ("Marcha rápida en el sitio", "Rodillas arriba y brazos activos, sin saltar.", ""),
    "facepull": ("Face pull con goma", "Goma a la altura de la cara; tira hacia ti abriendo los codos y juntando omoplatos.", ""),
}

# Calentamiento y vuelta a la calma comunes (segundos)
CALENTAMIENTO = [["marcha", 60], ["circulos", 45], ["cadera", 45], ["sentadilla", 45], ["inchworm", 45], ["pullapart", 40], ["climber", 30]]
ESTIRAMIENTOS = [["Gemelo contra la pared · pierna izquierda", 30], ["Gemelo · pierna derecha", 30], ["Cuádriceps de pie · cada pierna", 40],
                 ["Isquiotibiales con goma", 45], ["Flexor de cadera en zancada · cada lado", 45], ["Glúteo en figura 4 · cada lado", 45], ["Pecho en el marco de la puerta", 30]]

def B(tipo, **kw):
    kw["tipo"] = tipo
    return kw

CAL = B("calentamiento")
EST = B("estiramientos")

# ───────── WODs ─────────
WODS = {
    "fuerza_total": dict(nombre="Fuerza total", emoji="🏋️", formato="Superseries + finisher", foco="Base de fuerza en todo el cuerpo", bloques=[
        CAL,
        B("superserie", items=[["goblet", "8"], ["remotrx", "10"]], series=4, descanso=75),
        B("superserie", items=[["press", "8"], ["rdl", "10"]], series=4, descanso=75),
        B("amrap", min=5, items=[["thruster", "5"], ["burpee", "5"]]),
        EST]),
    "cindy": dict(nombre="Cindy adaptada", emoji="🔁", formato="AMRAP", foco="Ritmo constante: muchas rondas sin parar", bloques=[
        CAL,
        B("fuerza", mov="goblet", series=4, reps="6 pesadas", descanso=90),
        B("amrap", min=12, items=[["remotrx", "5"], ["flexion", "10"], ["sentadilla", "15"]]),
        B("core", items=[["plancha", 30], ["descanso", 20], ["plancha", 30], ["descanso", 20], ["plancha", 30]]),
        EST]),
    "emom_guadalquivir": dict(nombre="EMOM Guadalquivir", emoji="🌊", formato="EMOM", foco="Cada minuto una tarea; lo que sobra del minuto es tu descanso", bloques=[
        CAL,
        B("fuerza", mov="remo1", series=4, reps="10 por brazo", descanso=60),
        B("emom", min=16, items=[["swing", "12"], ["flexion", "10"], ["zancada", "12 alternas"], ["plancha", "40 s"]]),
        EST]),
    "grace": dict(nombre="Grace con mancuernas", emoji="⚡", formato="Por tiempo", foco="Potencia: 30 repeticiones lo antes posible, con buena técnica", bloques=[
        CAL,
        B("fuerza", mov="rdl", series=4, reps="8", descanso=90),
        B("portiempo", cap=10, esquema="30 repeticiones", items=[["cargapress", "30"]]),
        B("core", items=[["twist", 30], ["descanso", 15], ["rueda", 40], ["descanso", 15], ["twist", 30], ["descanso", 15], ["rueda", 40]]),
        EST]),
    "granjero": dict(nombre="Fuerza y granjero", emoji="🧺", formato="Superseries + EMOM", foco="Fuerza de piernas y agarre, y tobillos de corredor", bloques=[
        CAL,
        B("superserie", items=[["pesomuerto", "8"], ["pushpress", "8"]], series=4, descanso=90),
        B("emom", min=10, items=[["granjero", "40 s"], ["gemelos", "15"]]),
        B("core", items=[["lateral", 30], ["descanso", 10], ["lateral", 30]]),
        EST]),
    "barbara": dict(nombre="Barbara adaptada", emoji="💪", formato="Rondas por tiempo", foco="Resistencia muscular con descanso fijo entre rondas", bloques=[
        CAL,
        B("rondas", rondas=3, descanso=120, items=[["remotrx", "10"], ["flexion", "15"], ["abdominal", "20"], ["sentadilla", "25"]]),
        EST]),
    "fran": dict(nombre="Fran adaptada", emoji="🔥", formato="Por tiempo · 21-15-9", foco="Corto e intenso: no pares más de 10 segundos", bloques=[
        CAL,
        B("fuerza", mov="press", series=4, reps="6", descanso=90),
        B("portiempo", cap=12, esquema="21-15-9", items=[["thruster", ""], ["remotrx", ""]]),
        B("core", items=[["hollow", 20], ["descanso", 20], ["hollow", 20], ["descanso", 20], ["hollow", 20]]),
        EST]),
    "helen": dict(nombre="Helen de la casa", emoji="🏃", formato="Rondas por tiempo", foco="Cardio y cadena posterior, como la original pero sin correr", bloques=[
        CAL,
        B("fuerza", mov="swing", series=3, reps="10 técnicos", descanso=60),
        B("rondas", rondas=3, descanso=0, items=[["patinador", "30"], ["swing", "21"], ["remotrx", "12"]], cap=14),
        B("core", items=[["rueda", 40], ["descanso", 20], ["rueda", 40], ["descanso", 20], ["rueda", 40]]),
        EST]),
    "tabata_triana": dict(nombre="Tabata Triana", emoji="⏱️", formato="Tabata 20/10", foco="Cuatro tabatas a tope: 20 segundos fuerte, 10 de descanso", bloques=[
        CAL,
        B("fuerza", mov="thruster", series=4, reps="6", descanso=90),
        B("tabata", items=["sentadilla", "flexion", "climber", "jacks"], pausa=60),
        EST]),
    "intervalos_sevilla": dict(nombre="Intervalos Sevilla", emoji="🔔", formato="Intervalos 40/20", foco="40 segundos de trabajo y 20 de descanso, cinco estaciones", bloques=[
        CAL,
        B("intervalos", rondas=4, trabajo=40, descanso=20, pausa=60, items=["snatch", "stepup", "remotrx", "burpee", "lateral"]),
        B("core", items=[["deadbug", 40], ["descanso", 20], ["deadbug", 40]]),
        EST]),
    "annie": dict(nombre="Annie suave", emoji="🎯", formato="Por tiempo · 50-40-30-20-10", foco="Escalera descendente de saltos y abdominales", bloques=[
        CAL,
        B("fuerza", mov="zancadadb", series=3, reps="8 por pierna", descanso=75),
        B("portiempo", cap=15, esquema="50-40-30-20-10", items=[["jacks", ""], ["abdominal", ""]]),
        EST]),
    "chipper_puerto": dict(nombre="Chipper El Puerto", emoji="⚓", formato="Chipper por tiempo", foco="Una lista larga: termina cada ejercicio antes de pasar al siguiente", bloques=[
        CAL,
        B("portiempo", cap=20, esquema="De arriba abajo", items=[["sentadilla", "40"], ["swing", "30"], ["flexion", "20"], ["remotrx", "30"], ["abdominal", "40"], ["jacks", "50"]]),
        EST]),
}
WOD_LUNES = ["fuerza_total", "cindy", "emom_guadalquivir", "grace", "granjero", "barbara"]
WOD_VIERNES = ["fran", "helen", "tabata_triana", "intervalos_sevilla", "annie", "chipper_puerto"]

# Sesiones de miércoles (core y movilidad, 20 min) alternas
CORE = {
    "core_surf": dict(nombre="Core del surfista", emoji="🏄", formato="EMOM 12′", foco="Abdomen y espalda para correr mejor (y para la tabla)", bloques=[
        B("lista", items=[["cadera", 45], ["circulos", 45], ["inchworm", 45]]),
        B("emom", min=12, items=[["popup", "6"], ["rueda", "6"], ["superman", "30 s"], ["pullapart", "15"]]),
        EST]),
    "movilidad_corredor": dict(nombre="Movilidad del corredor", emoji="🧘", formato="Circuito suave", foco="Tobillos, gemelos, cadera y rodillas a punto para la carrera", bloques=[
        B("lista", items=[["gemelos", 45], ["descanso", 15], ["gemelos", 45], ["monster", 45], ["descanso", 15], ["monster", 45], ["puente", 45], ["descanso", 15], ["puente", 45], ["wallsit", 30], ["descanso", 20], ["wallsit", 30]]),
        EST]),
}

# Versiones mínimas de 15 minutos (para no romper la racha)
MINIMAS = {
    "carrera": dict(nombre="Carrera mínima", emoji="🏃", formato="15′", foco="Lo justo para no romper la cadena",
                    pasos=[["calentar", 180]] + [["trote", 60], ["caminar", 60]] * 5 + [["enfriar", 120]]),
    "wod": dict(nombre="WOD mínimo", emoji="⚡", formato="EMOM 12′", foco="Quince minutos, todo el cuerpo", bloques=[
        B("lista", items=[["marcha", 60], ["circulos", 45], ["sentadilla", 45]]),
        B("emom", min=12, items=[["sentadilla", "10"], ["flexion", "8"], ["swing", "10"]])]),
    "core": dict(nombre="Core mínimo", emoji="🧱", formato="8′", foco="Ocho minutos de abdomen", bloques=[
        B("lista", items=[["plancha", 40], ["descanso", 20], ["deadbug", 40], ["descanso", 20], ["lateral", 30], ["descanso", 10], ["lateral", 30], ["descanso", 20], ["hollow", 30], ["descanso", 20], ["plancha", 40]])]),
}

# ───────── Carrera: 9 semanas hasta los 10 km ─────────
def rw(n, run, walk, fase="trote"):
    out = []
    for _ in range(n):
        out += [[fase, run], ["caminar", walk]]
    return out

# Ritmos aproximados (min/km) para estimar la distancia de cada sesión con 100–105 kg
RITMO = {"calentar": 10.5, "enfriar": 11.5, "caminar": 11.0, "trote": 7.75, "vivo": 6.75}

def S(nombre, desc, main, warm=300, cool=300, tipo="rodaje"):
    pasos = ([["calentar", warm]] if warm else []) + main + ([["enfriar", cool]] if cool else [])
    total = sum(p[1] for p in pasos)
    trote = sum(p[1] for p in pasos if p[0] in ("trote", "vivo"))
    km = sum(p[1] / 60 / RITMO[p[0]] for p in pasos)
    return dict(nombre=nombre, desc=desc, pasos=pasos, min=round(total / 60), troteMin=round(trote / 60), tipo=tipo, kmEst=round(km, 1))

M = 60
WEEKS = [
    dict(n=1, nombre="Arranque", foco="Acostumbrar tendones y articulaciones. Trote muy lento: tienes que poder hablar.", vol=0.8,
         r1=S("Series cortas", "8 × (1′30″ trotando + 1′30″ andando)", rw(8, 90, 90), tipo="series"),
         r2=S("Rodaje", "8 × (2′ trotando + 1′ andando)", rw(8, 2 * M, M)),
         larga=S("Tirada larga", "10 × (2′ trotando + 1′ andando)", rw(10, 2 * M, M), tipo="larga")),
    dict(n=2, nombre="Constancia", foco="Mismo ritmo cómodo, algo más de tiempo trotando.", vol=0.85,
         r1=S("Series", "8 × (2′30″ trotando + 1′ andando)", rw(8, 150, M), tipo="series"),
         r2=S("Rodaje", "6 × (3′ trotando + 1′ andando)", rw(6, 3 * M, M)),
         larga=S("Tirada larga", "10 × (3′ trotando + 1′ andando)", rw(10, 3 * M, M), tipo="larga")),
    dict(n=3, nombre="Más tiempo trotando", foco="Bloques de 4 minutos. Si algo duele más de 3 sobre 10, repite la semana 2.", vol=0.9,
         r1=S("Series", "6 × (4′ trotando + 1′ andando)", rw(6, 4 * M, M), tipo="series"),
         r2=S("Rodaje", "5 × (4′ trotando + 1′ andando)", rw(5, 4 * M, M)),
         larga=S("Tirada larga", "10 × (4′ trotando + 1′ andando)", rw(10, 4 * M, M), tipo="larga")),
    dict(n=4, nombre="Descarga", foco="Semana más suave para asimilar. El cuerpo mejora mientras descansa.", vol=0.75,
         r1=S("Series", "5 × (4′ trotando + 1′ andando)", rw(5, 4 * M, M), tipo="series"),
         r2=S("Rodaje", "4 × (5′ trotando + 1′ andando)", rw(4, 5 * M, M)),
         larga=S("Tirada larga", "8 × (5′ trotando + 1′ andando)", rw(8, 5 * M, M), tipo="larga")),
    dict(n=5, nombre="Cambios de ritmo", foco="Primeros minutos a ritmo vivo: se nota la respiración, pero controlas.", vol=1.0,
         r1=S("Cambios de ritmo", "2 × (5′ trote + 1′ andando) + 6 × (1′ ritmo vivo + 1′ andando)", rw(2, 5 * M, M) + rw(6, M, M, "vivo"), tipo="series"),
         r2=S("Rodaje", "5 × (6′ trotando + 1′ andando)", rw(5, 6 * M, M)),
         larga=S("Tirada larga", "8 × (6′ trotando + 1′ andando)", rw(8, 6 * M, M), tipo="larga")),
    dict(n=6, nombre="Resistencia", foco="Bloques de 8 minutos. Ya estás cerca de la estrategia de carrera.", vol=1.0,
         r1=S("Cambios de ritmo", "2 × (6′ trote + 1′ andando) + 6 × (1′30″ vivo + 1′30″ andando)", rw(2, 6 * M, M) + rw(6, 90, 90, "vivo"), tipo="series"),
         r2=S("Rodaje", "4 × (8′ trotando + 1′ andando)", rw(4, 8 * M, M)),
         larga=S("Tirada larga", "7 × (8′ trotando + 1′ andando)", rw(7, 8 * M, M), tipo="larga")),
    dict(n=7, nombre="La semana grande", foco="El domingo cubres la distancia de la carrera. Si la completas, la carrera está hecha.", vol=1.0,
         r1=S("Cambios de ritmo", "3 × (8′ trote + 1′ andando) + 4 × (2′ vivo + 1′ andando)", rw(3, 8 * M, M) + rw(4, 2 * M, M, "vivo"), tipo="series"),
         r2=S("Rodaje", "3 × (10′ trotando + 1′ andando)", rw(3, 10 * M, M)),
         larga=S("Tirada de 10 km", "7 × (10′ trotando + 1′ andando) · unos 10 km", rw(7, 10 * M, M), tipo="larga")),
    dict(n=8, nombre="Afinar", foco="Menos volumen para llegar con las piernas frescas. No recuperes sesiones perdidas.", vol=0.75,
         r1=S("Series", "3 × (8′ trotando + 1′ andando)", rw(3, 8 * M, M), tipo="series"),
         r2=S("Rodaje", "4 × (6′ trotando + 1′ andando)", rw(4, 6 * M, M)),
         larga=S("Tirada media", "5 × (8′ trotando + 1′ andando)", rw(5, 8 * M, M), tipo="larga")),
    dict(n=9, nombre="Semana de carrera", foco="Poco y suave. Duerme bien, come normal y prepara la ropa la víspera.", vol=0.6,
         r1=S("Activación", "3 × (6′ trote + 1′ andando) + 3 × (30″ vivo + 1′ andando)", rw(3, 6 * M, M) + rw(3, 30, M, "vivo"), tipo="series"),
         r2=S("Rodaje corto", "2 × (7′ trote suave + 1′ andando)", rw(2, 7 * M, M)),
         larga=S("Carrera de 10 km 🏅", "Estrategia: 8′ trotando + 1′ andando hasta la meta. Sal más lento de lo que te pida el cuerpo.", rw(12, 8 * M, M), cool=0, tipo="carrera")),
]
for w in WEEKS:
    w["fase"] = 1

# ───────── Fase 2: de los 10 km a la media maratón (semanas 10–18) ─────────
# Tiradas largas por tiempo, con 10′ trotando + 1′ andando (la estrategia de carrera).
WEEKS_MEDIA = [
    dict(n=10, nombre="Recuperar", foco="Después de los 10 km: semana suave. Si algo molesta, camina más.", vol=0.8,
         r1=S("Rodaje suave", "4 × (8′ trotando + 1′ andando)", rw(4, 8 * M, M)),
         r2=S("Rodaje", "3 × (10′ trotando + 1′ andando)", rw(3, 10 * M, M)),
         larga=S("Tirada larga", "7 × (8′ trotando + 1′ andando)", rw(7, 8 * M, M), tipo="larga")),
    dict(n=11, nombre="Base de media", foco="Empieza la fase de media: la tirada del domingo crece 10 minutos por semana.", vol=0.9,
         r1=S("Cambios de ritmo", "2 × (8′ trote + 1′ andando) + 6 × (2′ vivo + 1′ andando)", rw(2, 8 * M, M) + rw(6, 2 * M, M, "vivo"), tipo="series"),
         r2=S("Rodaje", "4 × (10′ trotando + 1′ andando)", rw(4, 10 * M, M)),
         larga=S("Tirada larga", "8 × (10′ trotando + 1′ andando)", rw(8, 10 * M, M), tipo="larga")),
    dict(n=12, nombre="Más tiempo en pie", foco="La tirada pasa de hora y media. Lleva agua desde hoy.", vol=1.0,
         r1=S("Cambios de ritmo", "3 × (10′ trote + 1′ andando) + 4 × (2′ vivo + 1′ andando)", rw(3, 10 * M, M) + rw(4, 2 * M, M, "vivo"), tipo="series"),
         r2=S("Rodaje", "4 × (10′ trotando + 1′ andando)", rw(4, 10 * M, M)),
         larga=S("Tirada larga", "9 × (10′ trotando + 1′ andando)", rw(9, 10 * M, M), tipo="larga")),
    dict(n=13, nombre="Ritmo de media", foco="Bloques de 3′ algo más vivos: es el ritmo que querrás el día de la carrera.", vol=1.0,
         r1=S("Ritmo de carrera", "3 × (10′ trote + 1′ andando) + 3 × (3′ vivo + 1′ andando)", rw(3, 10 * M, M) + rw(3, 3 * M, M, "vivo"), tipo="series"),
         r2=S("Rodaje largo", "4 × (12′ trotando + 1′ andando)", rw(4, 12 * M, M)),
         larga=S("Tirada larga", "10 × (10′ trotando + 1′ andando)", rw(10, 10 * M, M), tipo="larga")),
    dict(n=14, nombre="Descarga", foco="Semana más suave para asimilar antes de las tiradas grandes.", vol=0.75,
         r1=S("Rodaje", "3 × (10′ trotando + 1′ andando)", rw(3, 10 * M, M)),
         r2=S("Rodaje", "3 × (12′ trotando + 1′ andando)", rw(3, 12 * M, M)),
         larga=S("Tirada media", "7 × (10′ trotando + 1′ andando)", rw(7, 10 * M, M), tipo="larga")),
    dict(n=15, nombre="Dos horas en pie", foco="Más de dos horas en pie. Practica lo que comerás y beberás el día de la carrera.", vol=1.0,
         r1=S("Ritmo de carrera", "3 × (10′ trote + 1′ andando) + 4 × (3′ vivo + 1′ andando)", rw(3, 10 * M, M) + rw(4, 3 * M, M, "vivo"), tipo="series"),
         r2=S("Rodaje largo", "4 × (12′ trotando + 1′ andando)", rw(4, 12 * M, M)),
         larga=S("Tirada larga", "12 × (10′ trotando + 1′ andando) · unos 17 km", rw(12, 10 * M, M), tipo="larga")),
    dict(n=16, nombre="La gran tirada", foco="La más larga del plan. Si la terminas, la media está hecha.", vol=1.0,
         r1=S("Ritmo de carrera", "3 × (12′ trote + 1′ andando) + 3 × (3′ vivo + 1′ andando)", rw(3, 12 * M, M) + rw(3, 3 * M, M, "vivo"), tipo="series"),
         r2=S("Rodaje largo", "4 × (12′ trotando + 1′ andando)", rw(4, 12 * M, M)),
         larga=S("Tirada de 18 km", "13 × (10′ trotando + 1′ andando) · unos 18 km", rw(13, 10 * M, M), tipo="larga")),
    dict(n=17, nombre="Afinar", foco="Bajamos volumen para llegar fresco. No recuperes sesiones perdidas.", vol=0.75,
         r1=S("Rodaje", "3 × (10′ trotando + 1′ andando)", rw(3, 10 * M, M)),
         r2=S("Rodaje corto", "3 × (8′ trotando + 1′ andando)", rw(3, 8 * M, M)),
         larga=S("Tirada media", "6 × (10′ trotando + 1′ andando)", rw(6, 10 * M, M), tipo="larga")),
    dict(n=18, nombre="Semana de la media", foco="Poco y suave. Duerme, come hidratos los dos días antes y prepara la ropa la víspera.", vol=0.6,
         r1=S("Activación", "2 × (8′ trote + 1′ andando) + 3 × (30″ vivo + 1′ andando)", rw(2, 8 * M, M) + rw(3, 30, M, "vivo"), tipo="series"),
         r2=S("Rodaje corto", "2 × (7′ trote suave + 1′ andando)", rw(2, 7 * M, M)),
         larga=S("Media maratón 🏅", "Estrategia: 8′ trotando + 1′ andando hasta la meta, bebiendo en cada avituallamiento. Los primeros 5 km, más lento de lo que te pida el cuerpo.", rw(20, 8 * M, M), cool=0, tipo="carrera")),
]
for w in WEEKS_MEDIA:
    w["fase"] = 2
# En las carreras, los pasos siguen hasta que pulses Terminar; la distancia y el tiempo son los de la carrera
for w, km in ((WEEKS[8], 10), (WEEKS_MEDIA[8], 21.1)):
    w["larga"].update(kmEst=km, min=round(km * 8 + 5), troteMin=round(km * 8 * 8 / 9), distancia=km)

# Viernes de la fase 2: fuerza del corredor (piernas y core, sin agotar antes de la tirada)
B2 = lambda tipo, **kw: dict(tipo=tipo, **kw)
CORREDOR = {
    "corredor_a": dict(nombre="Fuerza del corredor A", emoji="🦵", formato="Circuito de fuerza", foco="Una pierna, glúteo y gemelo: menos lesiones y mejor zancada", bloques=[
        B2("calentamiento"),
        B2("superserie", items=[["zancadadb", "8 por pierna"], ["gemelos", "15"]], series=3, descanso=60),
        B2("superserie", items=[["rdl", "10"], ["remotrx", "10"]], series=3, descanso=60),
        B2("core", items=[["monster", 40], ["descanso", 15], ["plancha", 40], ["descanso", 15], ["lateral", 30], ["descanso", 10], ["lateral", 30]]),
        B2("estiramientos")]),
    "corredor_b": dict(nombre="Fuerza del corredor B", emoji="🦿", formato="Circuito de fuerza", foco="Estabilidad de cadera y tobillo, y core para aguantar la postura", bloques=[
        B2("calentamiento"),
        B2("superserie", items=[["stepup", "10 por pierna"], ["puente", "15"]], series=3, descanso=60),
        B2("superserie", items=[["goblet", "10"], ["pullapart", "15"]], series=3, descanso=60),
        B2("core", items=[["deadbug", 40], ["descanso", 15], ["gemelos", 45], ["descanso", 15], ["hollow", 25], ["descanso", 15], ["wallsit", 40]]),
        B2("estiramientos")]),
}

# Hitos del camino a la media (km de una sola sesión)
HITOS = [[5, "5 km", "🥉"], [10, "10 km", "🏃"], [15, "15 km", "🛣️"], [18, "18 km", "⛰️"], [21.1, "Media", "🏅"]]
# Después de la carrera: mantenimiento
MANTENIMIENTO = dict(n=19, fase=3, nombre="Mantenimiento", foco="Consolida lo ganado y elige el próximo reto.", vol=1.0,
                     r1=WEEKS[5]["r1"], r2=S("Rodaje", "3 × (10′ trotando + 1′ andando)", rw(3, 10 * M, M)),
                     larga=S("Tirada larga", "6 × (10′ trotando + 1′ andando)", rw(6, 10 * M, M), tipo="larga"))

CONSEJOS_CARRERA = [
    "Trota tan lento que puedas hablar. Si no puedes, camina más rápido en vez de trotar.",
    "Mejor tierra o carril bici de albero que asfalto. Zapatillas con buena amortiguación.",
    "Regla del dolor: hasta 3 sobre 10 que se va al calentar, sigue. Más de 3, o que empeora, para y camina. Si al día siguiente sigue, cambia la carrera por bici o caminar.",
    "No recuperes sesiones perdidas acumulándolas: haz la siguiente y sigue el plan.",
    "En tiradas de más de hora y media: agua y algo de azúcar (dátiles, gominolas o un gel) cada 40–45 minutos.",
    "Antes de correr: algo ligero 60–90 min antes (plátano, tostada). Después: proteína e hidratos en la hora siguiente.",
]

def data():
    return dict(moves={k: dict(n=v[0], como=v[1], facil=v[2]) for k, v in MOVES.items()},
                calentamiento=CALENTAMIENTO, estiramientos=ESTIRAMIENTOS,
                wods=WODS, wodLunes=WOD_LUNES, wodViernes=WOD_VIERNES, core=CORE, minimas=MINIMAS,
                semanas=WEEKS, semanasMedia=WEEKS_MEDIA, corredor=CORREDOR, hitos=HITOS,
                mantenimiento=MANTENIMIENTO, consejosCarrera=CONSEJOS_CARRERA)

if __name__ == "__main__":
    for w in WEEKS + WEEKS_MEDIA:
        print(w["n"], w["nombre"], [(k, w[k]["min"], w[k]["troteMin"], w[k]["kmEst"]) for k in ("r1", "r2", "larga")])
