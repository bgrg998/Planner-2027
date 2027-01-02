// Sintomas e emoções da aba Ciclo, no formato nome|figura. O registro do dia guarda o nome: não renomear os que já existem.

const ccPares = t => t.split(', ').map(x => x.split('|'));
export const CC_SINTOMAS = [
  ['Cabeça', ccPares('Dor de cabeça|🤕, Enxaqueca|⚡, Tontura|😵‍💫, Espinha|🍓')],
  ['Corpo', ccPares('Dor no pescoço|🦒, Dor no ombro|💪, Mama dolorida|🌸, Dor nas costas|🦴, Dor lombar|🪑, Dor no corpo|🥴, Dor muscular|🏋️, Gripe|🤧, Doença|🤒, Calafrios|🥶, Coceira|🪶, Erupção na pele|🔴, Suor noturno|💦, Calor|🔥, Ganho de peso|⚖️, TPM|🌩️')],
  ['Colo do útero', ccPares('Dor pélvica|🩹, Firmeza cervical|🪨, Abertura cervical|↔️, Corrimento|💧, Manchas|🩸, Irritação|🌵')],
  ['Fluido', ccPares('Seco|🏜️, Pegajoso|🍯, Cremoso|🥛, Aquoso|🌊, Clara de ovo|🥚, Tipo requeijão|🧀, Esverdeado|🟢, Com sangue|🔻, Com mau cheiro|👃')],
  ['Abdômen', ccPares('Cólica|🌀, Inchaço|🎈, Prisão de ventre|🧱, Diarreia|🧻, Enjoo|🤢, Má digestão|🫃, Gases|💨, Fome|🍗, Desejos|🍰, Dor na ovulação|🥏')],
  ['Mental', ccPares('Ansiedade|😰, Insônia|🦉, Estresse|🤯, Mau humor|😾, Tensão|⚠️, Irritabilidade|💢, Sem concentração|🔁, Fadiga|🪫, Confusão|❓')],
];
export const CC_EMOCOES = [['', ccPares('Plena|🥰, Alegre|😊, Relaxada|😌, Ansiosa|😰, Satisfeita|☺️, Emocional|🥹, Inspirada|💡, Sonolenta|🥱, Confiante|😎, Amuada|😗, Angelical|😇, Animada|🤩, Apaixonada|😍, Arteira|😜, Áspera|🌵, Assertiva|🫡, Atormentada|😖, Aturdida|😵‍💫, Brincalhona|😝, Caseira|🏡, Ciumenta|😒, Constrangida|😬, Deprimida|😞, Desapontada|😕, Desconfiada|🤨, Dinâmica|💃, Divertida|😆, Doente|🤒, Em pânico|😱, Em paz|🕊️, Entediada|😑, Envergonhada|😳, Esperançosa|🌈, Esquecida|🤔, Estranha|🙃, Estressada|🤯, Exausta|😩, Excêntrica|🤪, Frustrada|😤, Furiosa|🤬, Boba|🐷, Impaciente|⏰, Insegura|🫣, Insensível|🗿, Júbilo|🥳, Libidinosa|😏, Mal|🖤, Melancólica|🌧️, Miserável|😭, Neutra|😐, Cuidando da casa|🪺, Normal|🙂, Orgulhosa|🦚, Paquera|😉, Preocupada|😟, Presunçosa|💅, Pura|🤍, Rabugenta|😠, Reservada|🤫, Sensual|💋, Solitária|🌙, Surpresa|😲, Tensa|😣, Tímida|🙈, Trabalhadora|🐝, Triste|😢, Zangada|😡')]];
