# -*- coding: utf-8 -*-
"""Alimentos y platos para el diario de comidas en texto libre.

Valores aproximados por 100 g (o 100 ml) tal como se comen, al estilo de las
tablas españolas (BEDCA) y de las etiquetas habituales. Cada alimento trae:
  id, nombre, alias (separados por |), kcal, proteína,
  ración por defecto en g, texto de la ración, g por unidad contada,
  unidades propias {palabra: g} y marcas (c = continente: bocadillo, tostada…)
Los alias se escriben en minúsculas y sin tildes. El analizador reconoce
plurales (huevo/huevos, pan/panes) por su cuenta.
"""

L = []
def F(id, n, alias, kcal, p, r, rl, ud=None, units=None, c=False):
    L.append(dict(id=id, n=n, a=[a.strip() for a in alias.split("|") if a.strip()], k=kcal, p=p, r=r, rl=rl,
                  ud=ud or r, u=units or {}, c=1 if c else 0))

# ── Bebidas ──
F("cafe", "Café solo", "cafe|cafe solo|expreso|espresso|americano|cafe americano|descafeinado|cafe descafeinado", 2, 0.1, 60, "1 taza")
F("cafeleche", "Café con leche", "cafe con leche|cafe con leche semi|cafe con leche semidesnatada|cafe con leche entera|cafe con leche de avena|cafe con bebida de avena|manchado", 38, 2.2, 200, "1 taza")
F("cortado", "Cortado", "cortado|cafe cortado|leche manchada", 30, 1.8, 90, "1 taza")
F("capuchino", "Capuchino", "capuchino|cappuccino|latte|cafe latte", 45, 2.5, 220, "1 taza")
F("leche", "Leche semidesnatada", "leche|leche semi|leche semidesnatada|vaso de leche", 46, 3.2, 250, "1 vaso", units={"vaso": 250, "taza": 250})
F("lecheentera", "Leche entera", "leche entera", 64, 3.1, 250, "1 vaso")
F("lechedesnatada", "Leche desnatada", "leche desnatada|leche sin lactosa", 35, 3.4, 250, "1 vaso")
F("avenabebida", "Bebida de avena", "bebida de avena|leche de avena|bebida vegetal|leche de soja|bebida de soja", 45, 1.5, 250, "1 vaso")
F("colacao", "Cacao soluble", "colacao|cola cao|nesquik|cacao soluble|cacao en polvo", 380, 6, 15, "1 cucharada")
F("azucar", "Azúcar", "azucar|sobre de azucar|terron", 400, 0, 8, "1 sobre", units={"cucharada": 10, "cucharadita": 5, "sobre": 8})
F("sacarina", "Edulcorante", "sacarina|edulcorante|stevia", 0, 0, 1, "1 dosis")
F("zumonaranja", "Zumo de naranja", "zumo de naranja|zumo natural|naranja exprimida|zumo de naranja natural", 45, 0.7, 200, "1 vaso")
F("zumo", "Zumo envasado", "zumo|zumo de piña|zumo de melocoton|zumo de manzana|nectar|zumo de brick", 50, 0.3, 200, "1 vaso")
F("refresco", "Refresco azucarado", "refresco|coca cola|cocacola|coca|cola|fanta|sprite|seven up|pepsi|aquarius|nestea|tonica|trina|kas|monster|red bull|bebida energetica", 42, 0, 330, "1 lata")
F("refrescozero", "Refresco sin azúcar", "coca cola zero|cocacola zero|coca zero|cola zero|refresco zero|refresco light|coca cola light|pepsi max|zero|fanta zero|aquarius zero|tonica zero|monster zero", 1, 0, 330, "1 lata")
F("cerveza", "Cerveza", "cerveza|cervezas|birra|cana|canas|caña|cañas|tercio|tercios|botellin|botellines|jarra|jarras|quinto|quintos|pinta|pintas|cruzcampo|mahou|estrella|alhambra|heineken|clara|clara con limon|shandy", 43, 0.4, 250, "1 caña o botellín", units={"cana": 200, "tercio": 330, "botellin": 250, "jarra": 500, "quinto": 200, "pinta": 500, "lata": 330, "doble": 330, "tubo": 300})
F("cervezasin", "Cerveza sin alcohol", "cerveza sin|cerveza sin alcohol|sin alcohol|cerveza tostada sin", 22, 0.4, 250, "1 botellín", units={"cana": 200, "tercio": 330, "botellin": 250, "lata": 330})
F("vino", "Vino", "vino|copa|copas|chato|chatos|vino tinto|vino blanco|tinto|rosado|vino rosado|verdejo|rioja|ribera|cava", 85, 0.1, 150, "1 copa", units={"copa": 150, "vaso": 150, "botella": 750, "chato": 100})
F("fino", "Fino o manzanilla de Sanlúcar", "fino|vino fino|manzanilla de sanlucar|amontillado|oloroso|jerez", 120, 0.1, 70, "1 catavino", units={"copa": 70, "catavino": 70})
F("tintoverano", "Tinto de verano", "tinto de verano|sangria", 50, 0.1, 300, "1 vaso")
F("rebujito", "Rebujito", "rebujito", 60, 0.1, 250, "1 vaso")
F("cubata", "Copa (gin tonic, ron con cola…)", "cubata|gin tonic|gintonic|ron cola|ron con cola|whisky cola|whisky con cola|vodka con limon|copa de ron|copa de ginebra|combinado|mojito", 55, 0, 330, "1 copa", units={"copa": 330})
F("chupito", "Chupito de licor", "chupito|chupitos|licor|orujo|pacharan|tequila|whisky solo", 250, 0, 40, "1 chupito")
F("infusion", "Infusión o té", "infusion|te|te verde|te negro|manzanilla|poleo|tila|rooibos", 1, 0, 250, "1 taza")
F("agua", "Agua", "agua|agua con gas|agua con limon|vaso de agua|botella de agua", 0, 0, 250, "1 vaso")
F("batidoprot", "Batido de proteína (con agua)", "batido de proteina|batido de proteinas|proteina en polvo|whey|cacito de proteina|scoop de proteina|batido proteico", 380, 78, 30, "1 cacito", units={"cacito": 30, "scoop": 30})
F("batido", "Batido de leche", "batido|batido de chocolate|batido de fresa|batido de vainilla|cacaolat|puleva", 75, 3.2, 200, "1 brick")
F("isotonica", "Bebida isotónica", "isotonica|bebida isotonica|powerade|gatorade|isostar", 25, 0, 500, "1 botella")

# ── Pan, desayuno y bollería ──
F("pan", "Pan blanco", "pan|pan blanco|barra de pan|pan de barra|baguette|pan de pueblo|bollo de pan|telera|picos|regañas|panecillo", 270, 9, 60, "1 trozo", ud=60, units={"barra": 240, "rebanada": 30, "trozo": 60, "pico": 5, "regana": 8, "pulga": 40, "panecillo": 50})
F("panintegral", "Pan integral", "pan integral|pan de centeno|pan de semillas|pan multicereal", 240, 9, 60, "1 trozo", units={"rebanada": 30, "barra": 240, "trozo": 60})
F("panmolde", "Pan de molde", "pan de molde|pan bimbo|bimbo|pan de molde integral", 255, 9, 50, "2 rebanadas", ud=25, units={"rebanada": 25})
F("tostada", "Tostada (pan tostado)", "tostada|tostadas|pan tostado|media tostada", 270, 9, 50, "1 tostada", ud=50, c=True)
F("mollete", "Mollete", "mollete|molletes|mollete de antequera|viena|pan viena", 260, 8, 100, "1 mollete", ud=100, c=True)
F("bocadillo", "Bocadillo (pan)", "bocadillo|bocata|bocadillos|bocatas|bocadillito", 270, 9, 110, "1 bocadillo (pan)", ud=110, c=True)
F("montadito", "Montadito (pan)", "montadito|montaditos", 270, 9, 40, "1 montadito (pan)", ud=40, c=True)
F("serranito", "Serranito o pepito", "serranito|serranitos|pepito|pepito de ternera|pepito de lomo|bocadillo de calamares|pitufo|pitufo mixto", 250, 14, 250, "1 unidad", ud=250)
F("sandwich", "Sándwich mixto", "sandwich|sandwich mixto|mixto|bikini|sandwich de jamon y queso", 250, 12, 130, "1 sándwich", ud=130)
F("wrap", "Wrap o fajita (tortita)", "wrap|fajita|tortita de trigo|tortilla de trigo|burrito", 300, 9, 60, "1 tortita", ud=60, c=True)
F("aceite", "Aceite de oliva", "aceite|aceite de oliva|aceite de oliva virgen|aove|chorreon de aceite|chorrito de aceite", 900, 0, 10, "1 cucharada", units={"cucharada": 10, "cucharadita": 4, "chorreon": 10, "chorrito": 8, "chorro": 10})
F("mantequilla", "Mantequilla o margarina", "mantequilla|margarina|manteca", 740, 0.6, 10, "1 porción", units={"cucharada": 12, "cucharadita": 5, "tarrina": 10})
F("mermelada", "Mermelada o miel", "mermelada|confitura|miel|sirope", 260, 0.3, 15, "1 cucharada", units={"cucharada": 15, "cucharadita": 7, "tarrina": 15})
F("cremacacao", "Crema de cacao", "nocilla|nutella|crema de cacao|crema de chocolate", 540, 6, 15, "1 cucharada")
F("cremacacahuete", "Crema de cacahuete", "crema de cacahuete|mantequilla de cacahuete|crema de almendra", 600, 25, 15, "1 cucharada")
F("tomatetostada", "Tomate (rallado o fresco)", "tomate|tomates|tomate rallado|tomate natural|tomate triturado|tomate cherry|cherrys", 20, 0.9, 80, "1 tomate pequeño", ud=100)
F("cereales", "Cereales de desayuno", "cereales|corn flakes|special k|muesli|granola|chocapic|cereales integrales|fitness", 380, 8, 40, "1 tazón", units={"tazon": 40, "bol": 40, "puñado": 25})
F("avena", "Copos de avena", "avena|copos de avena|porridge|gachas de avena|harina de avena", 370, 13, 40, "1 ración (40 g)", units={"cucharada": 10, "puñado": 30})
F("galleta", "Galletas tipo María", "galleta|galletas|galleta maria|galletas maria|galletas digestive|digestive|tostadas de pan|biscote|biscotes", 440, 7, 30, "5 galletas", ud=6, units={"paquete": 30})
F("galletachoco", "Galletas de chocolate", "galletas de chocolate|galleta de chocolate|principe|oreo|oreos|chips ahoy|galletas rellenas", 480, 6, 30, "3 galletas", ud=12)
F("magdalena", "Magdalena", "magdalena|magdalenas|muffin|bizcocho|bizcocho casero", 420, 6, 30, "1 magdalena", ud=30, units={"trozo": 50, "porcion": 50})
F("croissant", "Cruasán", "croissant|cruasan|croisan|cruasanes", 410, 8, 60, "1 cruasán", ud=60)
F("napolitana", "Napolitana o bollo", "napolitana|napolitanas|caracola|palmera|palmera de chocolate|bollo|bolleria|ensaimada|donut|donuts|dona|berlina|rosquilla|pestiño|pestiños", 430, 6, 75, "1 unidad", ud=75)
F("churros", "Churros", "churros|churro|porras|porra|tejeringos", 400, 5, 100, "1 ración (5–6 churros)", ud=20, units={"racion": 100})
F("chocochurros", "Chocolate con churros", "chocolate con churros|chocolate con porras|churros con chocolate", 210, 4, 320, "1 taza y ración de churros")
F("chocolatecaliente", "Chocolate a la taza", "chocolate caliente|chocolate a la taza|taza de chocolate|colacao caliente", 100, 3.5, 200, "1 taza")

# ── Lácteos y huevos ──
F("yogur", "Yogur natural", "yogur|yogures|yogurt|yogur natural|yogur desnatado|yogur natural desnatado", 55, 4.5, 125, "1 yogur", ud=125)
F("yogurgriego", "Yogur griego", "yogur griego|griego|yogur griego natural", 120, 6, 125, "1 yogur", ud=125)
F("yogurprot", "Yogur proteico o skyr", "yogur proteico|yogur de proteinas|yogur proteinas|skyr|yogur alto en proteinas|yopro|yogur con proteinas", 60, 10, 150, "1 yogur", ud=150)
F("yogursabor", "Yogur de sabores o azucarado", "yogur de sabores|yogur de fresa|yogur de limon|yogur azucarado|yogur liquido|actimel|danacol|bifidus", 90, 3.3, 125, "1 yogur", ud=125)
F("queso", "Queso curado o semicurado", "queso|queso curado|queso semicurado|queso semi|queso manchego|manchego|queso viejo|queso en lonchas|queso de cabra|queso azul|parmesano|queso rallado", 400, 25, 40, "1 ración (40 g)", units={"loncha": 20, "cuña": 25, "taco": 10, "trozo": 30})
F("quesofresco", "Queso fresco", "queso fresco|queso de burgos|requeson|mozzarella|burrata|queso fresco light", 180, 12, 80, "1 ración (80 g)", units={"tarrina": 250, "loncha": 30, "trozo": 50})
F("quesobatido", "Queso fresco batido", "queso batido|queso fresco batido|queso batido 0", 50, 8, 125, "1 tarrina pequeña", units={"tarrina": 125, "cucharada": 30})
F("huevo", "Huevo (cocido o a la plancha)", "huevo|huevos|huevo cocido|huevos cocidos|huevo duro|huevos duros|huevo a la plancha|huevo poche|huevos poche", 145, 12.5, 60, "1 huevo", ud=60)
F("huevofrito", "Huevo frito", "huevo frito|huevos fritos", 200, 12, 65, "1 huevo", ud=65)
F("revuelto", "Huevos revueltos", "huevos revueltos|huevo revuelto|revuelto|revuelto de setas|revuelto de gambas|revuelto de esparragos", 175, 11, 120, "2 huevos", ud=60)
F("tortillafrancesa", "Tortilla francesa", "tortilla francesa|tortilla de jamon|tortilla de atun|tortilla de queso", 180, 11, 120, "1 de 2 huevos", ud=120)
F("tortilla", "Tortilla de patatas", "tortilla|tortilla de patata|tortilla de patatas|tortilla espanola|pincho de tortilla", 190, 6.5, 130, "1 pincho", ud=130, units={"pincho": 130, "porcion": 130, "trozo": 130, "racion": 200})
F("claras", "Claras de huevo", "claras|clara de huevo|claras de huevo", 50, 11, 150, "1 ración", ud=33)
F("natillas", "Natillas, flan o arroz con leche", "natillas|natilla|flan|flanes|arroz con leche|cuajada|petit suisse|danonino|copa de chocolate|mousse", 125, 3.5, 125, "1 unidad", ud=125)
F("helado", "Helado", "helado|helados|tarrina de helado|cucurucho|polo|magnum|corneto|bola de helado", 210, 3.5, 100, "1 unidad", ud=90, units={"bola": 60})

# ── Carnes ──
F("pollo", "Pollo a la plancha", "pollo|pechuga|pechugas|pechuga de pollo|filete de pollo|filetes de pollo|pollo a la plancha|pollo plancha|contramuslo|contramuslos|pollo al horno|tiras de pollo", 150, 28, 150, "1 filete", ud=150, units={"filete": 150, "muslo": 120, "contramuslo": 100})
F("polloasado", "Pollo asado", "pollo asado|cuarto de pollo|muslo de pollo|muslos de pollo|alitas|alitas de pollo|pollo al ajillo", 210, 24, 250, "1/4 de pollo", ud=250, units={"muslo": 140, "alita": 40})
F("pollofrito", "Pollo empanado o frito", "pollo empanado|pollo frito|nuggets|nugget|pechuga empanada|tiras de pollo empanado|pollo kfc|pollo rebozado|fingers de pollo", 260, 16, 150, "1 ración", ud=20)
F("pavo", "Pavo en lonchas", "pavo|fiambre de pavo|pechuga de pavo|lonchas de pavo|pavo en lonchas", 100, 20, 50, "1 ración (50 g)", ud=10, units={"loncha": 10, "paquete": 100})
F("jamon", "Jamón serrano", "jamon|jamon serrano|jamon reserva|jamoncito|taquitos de jamon", 250, 30, 40, "1 ración (40 g)", ud=15, units={"loncha": 15, "plato": 80, "taco": 5})
F("jamoniberico", "Jamón ibérico", "jamon iberico|iberico|jamon de bellota|paleta iberica|paleta", 375, 30, 40, "1 ración (40 g)", ud=12, units={"loncha": 12, "plato": 80})
F("jamonyork", "Jamón cocido", "jamon york|jamon cocido|york|fiambre", 110, 18, 50, "1 ración (50 g)", ud=15, units={"loncha": 15, "paquete": 150})
F("embutido", "Chorizo, salchichón o fuet", "chorizo|salchichon|fuet|sobrasada|morcilla|chorizo iberico|embutido|embutidos|longaniza|butifarra|mortadela|salami|pepperoni", 440, 22, 40, "1 ración (40 g)", ud=8, units={"loncha": 6, "rodaja": 6, "trozo": 20, "plato": 80})
F("lomoembuchado", "Lomo embuchado", "lomo embuchado|caña de lomo|cana de lomo|cecina|lomo iberico", 300, 40, 40, "1 ración (40 g)", ud=8, units={"loncha": 8})
F("bacon", "Bacon", "bacon|beicon|panceta|tocino", 450, 14, 30, "2 lonchas", ud=15, units={"loncha": 15, "tira": 15})
F("ternera", "Filete de ternera", "ternera|filete de ternera|filete|filetes|entrecot|entrecote|bistec|carne a la plancha|carne de ternera|solomillo de ternera|churrasco", 160, 26, 150, "1 filete", ud=150, units={"filete": 150})
F("lomo", "Lomo o solomillo de cerdo", "lomo|lomo de cerdo|cinta de lomo|solomillo|solomillo de cerdo|lomo a la plancha|carne de cerdo|cerdo", 160, 26, 150, "1 ración", ud=30, units={"filete": 40})
F("chuleta", "Chuletas", "chuleta|chuletas|chuletas de cerdo|chuletas de cordero|chuleton|cordero", 240, 22, 180, "1 ración", ud=90)
F("iberico", "Secreto, presa o pluma ibérica", "secreto|secreto iberico|presa|presa iberica|pluma|pluma iberica|abanico", 320, 18, 200, "1 ración", ud=200)
F("costillas", "Costillas", "costillas|costilla|costillas de cerdo|costillas a la barbacoa|ribs", 290, 18, 250, "1 ración", ud=250)
F("carrillada", "Carrillada o guiso de carne", "carrillada|carrilladas|carrillera|estofado|guiso de carne|ternera guisada|caldereta|ragout|ternera en salsa|carne en salsa|carne con tomate|rabo de toro|rabo", 200, 18, 250, "1 plato", ud=250)
F("pringa", "Pringá", "pringa|pringa de puchero", 300, 18, 60, "1 ración de montadito", ud=60)
F("albondigas", "Albóndigas en salsa", "albondigas|albondiga|albondigas en salsa|albondigas con tomate", 180, 11, 200, "1 plato (6 uds)", ud=35)
F("hamburguesa", "Hamburguesa completa (con pan)", "hamburguesa|hamburguesas|burger|big mac|whopper|hamburguesa con queso|cheeseburger", 250, 13, 230, "1 hamburguesa", ud=230)
F("hamburguesacasera", "Hamburguesa sin pan (carne)", "hamburguesa sin pan|carne de hamburguesa|burger meat|hamburguesa de pollo|hamburguesa de ternera", 220, 18, 120, "1 hamburguesa", ud=120)
F("salchicha", "Salchichas", "salchicha|salchichas|frankfurt|perrito|perrito caliente|hot dog|salchichas de pollo", 270, 12, 80, "2 salchichas", ud=40)
F("flamenquin", "Flamenquín o san jacobo", "flamenquin|flamenquines|san jacobo|san jacobos|cachopo", 320, 15, 150, "1 unidad", ud=150)
F("croqueta", "Croquetas", "croqueta|croquetas|croquetas de jamon|croquetas de puchero|croquetas caseras", 230, 6, 120, "4 croquetas", ud=30)
F("empanadilla", "Empanadillas o empanada", "empanadilla|empanadillas|empanada|empanada gallega|samosa", 300, 8, 120, "1 ración", ud=40, units={"trozo": 120, "porcion": 120})
F("kebab", "Kebab o durum", "kebab|kebap|doner|durum|shawarma|pita kebab|kebab completo", 220, 12, 400, "1 kebab", ud=400)
F("pizza", "Pizza", "pizza|pizzas|pizza margarita|pizza barbacoa|pizza de jamon|pizza 4 quesos|pizza cuatro quesos|pizza carbonara|pizza hawaiana", 260, 11, 450, "1 pizza mediana", ud=450, units={"porcion": 110, "trozo": 110, "racion": 110, "triangulo": 110})
F("tacos", "Tacos o nachos", "tacos|taco|nachos|quesadilla|quesadillas", 240, 9, 200, "1 ración", ud=90)
F("sushi", "Sushi", "sushi|maki|makis|nigiri|nigiris|california roll|uramaki|poke", 150, 6, 240, "8 piezas", ud=30, units={"pieza": 30, "bandeja": 240})

# ── Pescado y marisco ──
F("pescado", "Pescado blanco a la plancha", "pescado|pescado blanco|merluza|bacalao|rosada|lenguado|gallo|pescadilla|panga|dorada|lubina|corvina|urta|pez espada|emperador|rape|lenguado a la plancha|pescado al horno", 100, 19, 180, "1 ración", ud=180, units={"filete": 150, "lomo": 150, "rodaja": 150})
F("salmon", "Salmón", "salmon|salmon a la plancha|salmon al horno|salmon ahumado|trucha|caballa|sardinas frescas|boquerones a la plancha", 200, 20, 150, "1 ración", ud=150, units={"lomo": 150, "loncha": 20})
F("atun", "Atún en lata", "atun|atun en lata|lata de atun|atun al natural|atun claro|bonito|bonito del norte|atun en aceite|ventresca", 150, 25, 56, "1 lata pequeña", ud=56, units={"lata": 56})
F("atunfresco", "Atún fresco", "atun fresco|atun rojo|tataki|tartar de atun|tarantelo|mojama", 140, 23, 150, "1 ración", ud=150)
F("sardinaslata", "Sardinas o caballa en lata", "sardinas|sardinas en lata|caballa en lata|melva|melva canutera|anchoas|mejillones en escabeche|berberechos", 210, 21, 80, "1 lata", ud=80, units={"lata": 80})
F("pescaito", "Pescaíto frito", "pescaito|pescaito frito|pescado frito|boquerones fritos|boquerones|calamares fritos|calamares|calamares a la romana|chocos|chocos fritos|choco frito|cazon|cazon en adobo|adobo|puntillitas|puntillas|chopitos|gambas rebozadas|acedias|salmonetes|japuta|rabas", 240, 15, 200, "1 ración", ud=200, units={"racion": 200})
F("tortillitas", "Tortillitas de camarones", "tortillitas|tortillitas de camarones|tortillita|tortillita de camarones", 280, 7, 120, "3 tortillitas", ud=40)
F("marisco", "Gambas, langostinos o marisco", "gambas|gamba|langostinos|langostino|marisco|mariscos|camarones|cigalas|gambas a la plancha|gambas al ajillo|pulpo|pulpo a la gallega|almejas|mejillones|navajas|chirlas|coquinas|sepia|sepia a la plancha|calamar a la plancha", 95, 18, 150, "1 ración", ud=150)
F("boquerones_vinagre", "Boquerones en vinagre", "boquerones en vinagre|boqueron en vinagre", 150, 17, 80, "1 tapa", ud=80)

# ── Platos de cuchara, arroz y pasta ──
F("lentejas", "Lentejas guisadas", "lentejas|lenteja|guiso de lentejas|lentejas con chorizo|lentejas estofadas", 110, 6.5, 350, "1 plato", ud=350)
F("garbanzos", "Potaje de garbanzos", "garbanzos|potaje|potaje de garbanzos|garbanzos con espinacas|espinacas con garbanzos|garbanzos guisados|berza|berza jerezana|cocido madrileno|garbanzos con langostinos|guiso de garbanzos", 120, 7, 350, "1 plato", ud=350)
F("puchero", "Puchero o cocido con su carne", "puchero|cocido|cocido completo|caldo de puchero|olla", 140, 10, 400, "1 plato", ud=400)
F("alubias", "Alubias o fabada", "alubias|judias blancas|fabada|fabes|habichuelas|judiones|alubias con chorizo", 150, 8, 350, "1 plato", ud=350)
F("legumbrebote", "Legumbre cocida de bote", "legumbre de bote|garbanzos de bote|lentejas de bote|garbanzos cocidos|lentejas cocidas|alubias cocidas|edamame", 110, 7, 200, "1 ración", ud=200)
F("arroz", "Arroz blanco", "arroz|arroz blanco|arroz cocido|arroz hervido|arroz basmati|arroz integral|arroz a la cubana", 130, 2.7, 200, "1 plato", ud=200)
F("paella", "Paella o arroz con cosas", "paella|arroz con pollo|arroz con marisco|arroz negro|arroz caldoso|arroz con verduras|arroz meloso|fideua|risotto|arroz tres delicias|arroz frito", 160, 7, 350, "1 plato", ud=350)
F("pasta", "Pasta con tomate", "pasta|macarrones|espaguetis|espagueti|spaghetti|tallarines|fideos|tortellini|ravioli|pasta con tomate|macarrones con tomate|pasta bolonesa|espaguetis a la bolonesa|pasta con atun|noodles|fideos chinos|ramen", 150, 5.5, 350, "1 plato", ud=350)
F("pastacremosa", "Pasta carbonara o con nata", "carbonara|pasta carbonara|espaguetis carbonara|pasta con nata|pasta 4 quesos|pasta al pesto|pesto", 200, 7, 350, "1 plato", ud=350)
F("lasana", "Lasaña o canelones", "lasana|lasaña|canelones|musaka|moussaka|lasana de carne|lasana de verduras", 160, 9, 300, "1 ración", ud=300)
F("cuscus", "Cuscús o quinoa", "cuscus|couscous|quinoa|bulgur", 120, 4.4, 200, "1 plato", ud=200)
F("sopa", "Sopa o caldo", "sopa|sopa de picadillo|caldo|consome|sopa de fideos|caldo de pollo|sopa de cocido|sopa de marisco|sopa de pescado|sopa de ajo", 40, 2.5, 300, "1 plato", ud=300)
F("crema", "Crema o puré de verduras", "crema de verduras|pure de verduras|crema de calabacin|crema de calabaza|crema de puerros|vichyssoise|crema de zanahoria|pure|pure de verdura", 50, 1.3, 300, "1 plato", ud=300)

# ── Verduras, ensaladas y patatas ──
F("ensalada", "Ensalada verde aliñada", "ensalada|ensaladas|ensalada verde|lechuga|ensalada de lechuga y tomate|ensalada de tomate|pipirrana|cogollos|ensalada de la casa|canonigos|rucula|ensalada de pepino|piriñaca", 45, 1.2, 200, "1 plato", ud=200)
F("ensaladamixta", "Ensalada mixta (con atún y huevo)", "ensalada mixta|ensalada completa|ensalada con atun|ensalada de pollo|ensalada cesar|ensalada de pasta|ensalada de arroz|ensalada de garbanzos|ensalada de lentejas|ensalada de quinoa", 95, 6, 300, "1 plato", ud=300)
F("ensaladilla", "Ensaladilla rusa", "ensaladilla|ensaladilla rusa|patatas aliñadas|papas alinas|papas aliñas|aliño", 180, 4, 150, "1 ración", ud=150, units={"racion": 200})
F("gazpacho", "Gazpacho", "gazpacho|vaso de gazpacho|ajoblanco", 50, 0.8, 250, "1 vaso", ud=250)
F("salmorejo", "Salmorejo", "salmorejo|porra antequerana|tazon de salmorejo", 110, 2.5, 250, "1 tazón", ud=250)
F("verduras", "Verduras a la plancha o salteadas", "verduras|verdura|verduras a la plancha|verdura a la plancha|parrillada de verduras|verduras salteadas|verduras al horno|verdura al vapor|wok de verduras|menestra|esparragos|esparragos verdes|champinones|champiñones|setas|calabacin|berenjena|pimientos|pimientos asados|pimientos de padron|judias verdes|judias|brocoli|coliflor|espinacas|acelgas|alcachofas|zanahoria|zanahorias|pepino|repollo|col|puerro|cebolla|tomate asado", 50, 2, 250, "1 plato", ud=250)
F("pisto", "Pisto o verdura con tomate", "pisto|pisto con huevo|samfaina|ratatouille|alboronia", 75, 1.8, 200, "1 ración", ud=200)
F("patata", "Patata cocida o asada", "patata|patatas|patata cocida|patatas cocidas|patata asada|patatas asadas|patata al horno|patatas al horno|patatas al vapor|boniato|boniatos|batata|papas|papa|patatas a lo pobre al horno", 85, 2, 200, "1 patata mediana", ud=200)
F("patatasfritas", "Patatas fritas", "patatas fritas|papas fritas|patatas fritas caseras|patatas de freidora|patatas a lo pobre|patatas bravas|bravas|patatas con alioli|papas bravas|patatas gajo|patatas deluxe", 290, 3.5, 150, "1 ración", ud=150, units={"racion": 200})
F("patatasbolsa", "Patatas fritas de bolsa", "patatas de bolsa|bolsa de patatas|chips|patatas chips|doritos|cheetos|ganchitos|snacks|aperitivos|fritos|kikos|palomitas", 530, 6, 40, "1 bolsa pequeña", ud=40, units={"bolsa": 40, "puñado": 25})
F("aceitunas", "Aceitunas", "aceitunas|aceituna|olivas|aceitunas alinadas|aceitunas aliñadas|aceitunas rellenas|altramuces|encurtidos|banderillas|pepinillos", 150, 1, 50, "1 platito", ud=4, units={"puñado": 40, "plato": 60, "platito": 50})

# ── Fruta ──
F("manzana", "Manzana", "manzana|manzanas|pera|peras|membrillo fresco", 52, 0.3, 180, "1 pieza", ud=180)
F("platano", "Plátano", "platano|platanos|banana|bananas", 90, 1.1, 120, "1 pieza", ud=120)
F("naranja", "Naranja", "naranja|naranjas|pomelo|pomelos", 45, 0.9, 200, "1 pieza", ud=200)
F("mandarina", "Mandarina", "mandarina|mandarinas|clementina|clementinas", 45, 0.8, 80, "1 pieza", ud=80)
F("kiwi", "Kiwi", "kiwi|kiwis", 60, 1.1, 90, "1 pieza", ud=90)
F("fresas", "Fresas o frutos rojos", "fresas|fresa|frutos rojos|arandanos|frambuesas|moras|cerezas|picotas|fresones", 40, 0.8, 150, "1 tazón", ud=15, units={"tazon": 150, "puñado": 80, "bol": 150})
F("uvas", "Uvas", "uvas|uva|racimo de uvas|higos|higo|granada|caqui|caquis|chirimoya", 70, 0.7, 150, "1 racimo", ud=6)
F("melon", "Melón o sandía", "melon|sandia|raja de melon|raja de sandia|tajada de melon", 33, 0.6, 250, "1 raja", ud=250, units={"raja": 250, "tajada": 250, "trozo": 150})
F("melocoton", "Melocotón, nectarina o ciruela", "melocoton|melocotones|nectarina|nectarinas|paraguayo|paraguayos|albaricoque|albaricoques|ciruela|ciruelas", 42, 0.9, 150, "1 pieza", ud=150)
F("pina", "Piña o mango", "pina|piña|rodaja de pina|mango|mangos|papaya|melocoton en almibar|pina en almibar", 55, 0.6, 150, "1 ración", ud=150, units={"rodaja": 100})
F("fruta", "Pieza de fruta", "fruta|pieza de fruta|macedonia|fruta de temporada|compota", 50, 0.6, 150, "1 pieza", ud=150)
F("fruta_seca", "Dátiles o pasas", "datiles|datil|pasas|orejones|ciruelas pasas|higos secos|fruta deshidratada", 290, 2.5, 30, "1 puñado", ud=8, units={"puñado": 30})
F("aguacate", "Aguacate", "aguacate|aguacates|guacamole", 160, 2, 100, "1/2 aguacate", ud=200, units={"medio": 100})

# ── Frutos secos y dulces ──
F("frutossecos", "Frutos secos", "frutos secos|almendras|almendra|nueces|nuez|anacardos|avellanas|pistachos|cacahuetes|cacahuete|pipas|pipas de girasol|mix de frutos secos|cocktail de frutos secos|maiz tostado|quicos", 600, 20, 30, "1 puñado", ud=4, units={"puñado": 30, "bolsa": 50, "bolsita": 30})
F("chocolate", "Chocolate", "chocolate|chocolate negro|chocolate con leche|bombon|bombones|kit kat|kitkat|snickers|twix|mars|lacasitos|conguitos|huevo kinder|kinder", 540, 6, 20, "2–3 onzas", ud=6, units={"onza": 6, "tableta": 100, "barrita": 40, "chocolatina": 40})
F("dulce", "Tarta, pastel o postre dulce", "tarta|pastel|pasteles|tarta de queso|tarta de chocolate|tiramisu|brownie|cheesecake|pastelito|milhojas|torrija|torrijas|polvoron|polvorones|mantecado|mantecados|turron|roscon|roscon de reyes|bizcocho de chocolate|pan de calatrava|tocino de cielo|tarta de la abuela|natillas caseras", 350, 5, 120, "1 porción", ud=120, units={"porcion": 120, "trozo": 120, "racion": 120})
F("caramelos", "Gominolas o caramelos", "gominolas|chuches|chucherias|caramelos|caramelo|regaliz|golosinas|piruleta", 350, 3, 40, "1 bolsita", ud=5)
F("barrita", "Barrita de cereales o proteica", "barrita|barrita de cereales|barrita proteica|barrita energetica|barritas", 400, 12, 35, "1 barrita", ud=35)

# ── Salsas ──
F("mayonesa", "Mayonesa o alioli", "mayonesa|mahonesa|alioli|salsa rosa|salsa brava|salsa cesar|salsa de yogur|salsa barbacoa|salsa tartara|salsa", 650, 1, 15, "1 cucharada", units={"cucharada": 15, "sobre": 12})
F("ketchup", "Ketchup o mostaza", "ketchup|tomate ketchup|mostaza|salsa de soja|soja|sriracha|tabasco|vinagreta", 100, 1.5, 15, "1 cucharada", units={"cucharada": 15, "sobre": 12})
F("tomatefrito", "Tomate frito", "tomate frito|salsa de tomate|sofrito", 85, 1.5, 50, "2–3 cucharadas", units={"cucharada": 18})
F("hummus", "Hummus", "hummus|humus|paté|pate|foie gras|tapenade|mojo|sobrasada untable", 280, 7, 50, "1 ración", units={"cucharada": 20})

# ── Genéricos (cuando solo se dice "una tapa" o "un plato combinado") ──
F("tapa", "Tapa variada", "tapa|tapas|tapita|tapeo|tapas variadas|pincho|pinchos|pinchito|pinchitos|pinchito moruno", 200, 9, 110, "1 tapa", ud=110)
F("platocombinado", "Plato combinado", "plato combinado|combinado de|menu del dia|plato del dia", 180, 9, 450, "1 plato", ud=450)
F("comidarapida", "Menú de comida rápida", "menu de hamburguesa|menu mcdonalds|menu burger king|menu big mac|menu whopper|menu kfc|mcdonalds|burger king|telepizza|kfc", 230, 9, 650, "1 menú", ud=650)

# Palabras de cantidad y unidades genéricas (g por unidad). "r" = la ración del alimento.
UNIDADES = {
    "g": 1, "gr": 1, "grs": 1, "gramo": 1, "gramos": 1, "kg": 1000, "kilo": 1000, "kilos": 1000,
    "ml": 1, "cl": 10, "l": 1000, "litro": 1000, "litros": 1000,
    "cucharada": 15, "cucharadas": 15, "cda": 15, "cdas": 15, "cucharadita": 5, "cucharaditas": 5, "cdta": 5,
    "vaso": 200, "taza": 200, "tazon": 300, "bol": 300, "cuenco": 300, "plato": "r", "platos": "r", "platito": "r",
    "racion": "r", "raciones": "r", "tapa": "r0.45", "tapas": "r0.45", "pincho": "r0.5", "pinchos": "r0.5",
    "puñado": 30, "puñados": 30, "pizca": 0, "chorrito": 8, "chorreon": 10, "chorro": 10,
    "lata": 330, "latas": 330, "botella": 500, "botellin": 250, "tercio": 330, "cana": 200, "canas": 200, "jarra": 500, "copa": 150, "copas": 150,
    "loncha": 15, "lonchas": 15, "rebanada": 30, "rebanadas": 30, "rodaja": 30, "rodajas": 30, "onza": 6, "onzas": 6, "bola": 60, "bolas": 60,
    "trozo": "ud", "trozos": "ud", "porcion": "ud", "porciones": "ud", "pieza": "ud", "piezas": "ud", "unidad": "ud", "unidades": "ud", "ud": "ud", "uds": "ud",
    "cacito": 30, "scoop": 30, "sobre": 8, "sobres": 8, "bolsa": 40, "bolsita": 30, "paquete": 30, "tarrina": 125, "brick": 200,
    "filete": "ud", "filetes": "ud",
}
NUMEROS = {
    "un": 1, "una": 1, "uno": 1, "dos": 2, "tres": 3, "cuatro": 4, "cinco": 5, "seis": 6, "siete": 7, "ocho": 8, "nueve": 9, "diez": 10,
    "once": 11, "doce": 12, "quince": 15, "veinte": 20, "medio": 0.5, "media": 0.5, "mitad": 0.5, "cuarto": 0.25, "par": 2, "doble": 2,
    "triple": 3, "unos": 1, "unas": 1, "algun": 1, "alguna": 1, "algunos": 3, "algunas": 3, "varios": 3, "varias": 3, "poco": 0.5, "poca": 0.5,
}
TAMANOS = {"grande": 1.4, "grandes": 1.4, "gran": 1.4, "enorme": 1.8, "pequeno": 0.7, "pequena": 0.7, "pequenos": 0.7, "pequenas": 0.7,
           "mini": 0.5, "minis": 0.5, "mediano": 1, "mediana": 1, "xl": 1.6, "maxi": 1.6, "generoso": 1.3, "generosa": 1.3, "colmado": 1.3, "colmada": 1.3}
IGNORAR = ("de del la el lo los las al a y e o u ni con sin mas en para por que me he hoy ayer anoche manana mi mis tu su sus se le les nos "
           "algo muy bien tambien luego despues antes durante entre otro otra otros otras este esta estos estas ese esa eso "
           "desayuno desayune desayunado almuerzo almorce almorzado comida comi comido merienda merende merendado cena cene cenado picoteo pique picado "
           "tome tomado bebi bebido he hemos tomamos comimos cenamos casa bar restaurante fuera trabajo oficina entreno gimnasio "
           "plancha horno vapor cocido cocida cocidos cocidas hervido hervida asado asada natural naturales casero casera caseros caseras hecho hecha "
           "frio fria caliente templado templada light integral integrales desnatado desnatada semi semidesnatada sin azucar zero normal "
           "poquito poquita poco poca bastante mucho mucha muchos muchas solo sola nada tipo estilo marca hacendado mercadona lidl aldi carrefour "
           "acompanado acompanada aliñado alinado alinada salteado salteada guisado guisada rebozado rebozada empanado empanada frito frita fritos fritas "
           "relleno rellena rellenos rellenas aproximadamente unos unas como mas o menos vez veces ver gusto encima dentro trocitos trocito trozitos").split()

def data():
    return dict(alimentos=L, unidades=UNIDADES, numeros=NUMEROS, tamanos=TAMANOS, ignorar=sorted(set(IGNORAR)))

if __name__ == "__main__":
    seen = {}
    for f in L:
        for a in f["a"]:
            if a in seen and seen[a] != f["id"]:
                print("alias repetido:", a, seen[a], f["id"])
            seen[a] = f["id"]
    print(len(L), "alimentos,", len(seen), "alias")
