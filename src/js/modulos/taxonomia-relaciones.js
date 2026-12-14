'use strict';

/* H-IMAGO · Taxonomía de RELACIONES
   Fuente canónica: la tabla del proyecto. Las restricciones de entidades por
   tipo de relación (origen → destino) proceden de NRELACIONES.

   Convención del autor (etiqueta):
   · « – » separa el lado ORIGEN (INDIVIDUO 1) del lado DESTINO (INDIVIDUO 2).
     «Capataz – Subalterno»: la entidad origen actúa como Capataz, la destino
     como Subalterno. La direccionalidad la establece el usuario al elegir
     qué entidad va primero; la taxonomía solo nombra los dos lados.
   · « / » agrupa tópicos de un mismo lado (variantes o equivalencias):
     «Padrino/Madrina – Ahijado».
   · Las etiquetas sin « – » pueden compartir nombre en ambos lados o declarar
     etiquetas visibles distintas para origen y destino, según NRELACIONES.
     La flecha simple o doble se decide por RELACIONES_BIDIRECCIONALES,
     tomada de la columna DIRECCIÓN de NRELACIONES.
   · La CATEGORÍA solo ordena el listado; las restricciones de origen y
     destino se aplican en el formulario y en el alta manual. */

const raiz = typeof window !== 'undefined' ? window : {};

const TAXONOMIA_RELACIONES = {
  Clientelar: [
    'Capataz – Subalterno',
    'Caudillo – Seguidor',
    'Desfavorecedor – Desfavorecido',
    'Mecenas/Donante – Beneficiario',
    'Favorecedor – Favorecido',
    'Fiador/Aval – Deudor',
    'Jefe – Ayudante',
    'Jefe – Secretario',
    'Jefe – Subalterno',
    'Maestro – Discípulo',
    'Mentor – Discípulo',
    'Patrón – Empleado',
    'Patrón – Inquilino',
    'Patrón – Mayordomo',
    'Patrón – Peón',
    'Señor – Allegado',
    'Señor – Confidente',
    'Señor – Criado',
    'Señor – Encomendado',
    'Patrón – Esclavo',
    'Señor – Siervo',
    'Señor – Súbdito',
  ],
  Comunicacional: [
    'Correspondientes legales',
    'Correspondientes personales',
    'Correo/Emisario',
    'Remitente – Mensajero',
  ],
  Económica: [
    'Acreedor – Deudor',
    'Arrendatario – Arrendador',
    'Asentista/contratista',
    'Competidores',
    'Comprador – Vendedor',
    'Comitente – Comisionista',
    'Embargador – Embargado',
    'Financista/Inversor',
    'Permutantes',
    'Proveedor – Receptador',
    'Socios',
  ],
  Familiar: [
    'Abuelo – Nieto',
    'Abuelo político – Nieto político',
    'Bisabuelo – Bisnieto',
    'Compadres',
    'Concuñados',
    'Consuegros',
    'Cónyuges',
    'Cuñados',
    'Gemelos',
    'Hermanastros',
    'Hermanos',
    'Mellizos',
    'Padrastro/Madrastra – Hijastro',
    'Padre/Madre legítimo – Hijo legítimo',
    'Padre/Madre natural – Hijo natural',
    'Padrino/Madrina – Ahijado',
    'Padrino/Madrina de bodas – Ahijado de bodas',
    'Primos',
    'Primos 2°',
    'Primos 3°',
    'Primos políticos',
    'Suegro – Yerno/Nuera',
    'Tatarabuelo – Tataranieto',
    'Tío – Sobrino',
    'Tío 2° – Sobrino 2°',
    'Tío 3° – Sobrino 3°',
    'Tío abuelo – Sobrino nieto',
    'Tío abuelo 2° – Sobrino nieto 2°',
    'Tío tatarabuelo – Sobrino tataranieto',
    'Tío/a bisabuelo – Sobrino bisnieto',
    'Tío/a político – Sobrino político',
    'Viudo – Finado',
  ],
  Institucional: [
    'Asesor/Consultor',
    'Asistente/Colaborador',
    'Aspirante/Postulante',
    'Candidato',
    'Destituido',
    'Detractor',
    'Electo',
    'Elector',
    'Emérito',
    'Empleado',
    'Exonerado',
    'Firmante',
    'Fundador',
    'Espía/Infiltrado',
    'Infractor',
    'Intendente/Visitador',
    'Interino',
    'Miembro',
    'Nombrado/Designado',
    'Escribano/Notario',
    'Presidente/Director',
    'Removido',
    'Representante',
    'Restituido',
    'Retirado',
    'Sancionado',
    'Síndico/Auditor',
    'Subrogante',
    'Sustituido',
    'Vitalicio',
    'Vocal/Consejero',
    'Voluntario',
  ],
  Legal: [
    'Apoderado – Representado',
    'Defensor – Defendido',
    'Delator – Infractor',
    'Demandante – Acusado',
    'Denunciante – Denunciado',
    'Fiscal – Acusado',
    'Fiscal – Defensor',
    'Fiscal – Demandante',
    'Informante/Testigo',
    'Infractor – Damnificado',
    'Juez – Absuelto',
    'Juez – Acusado',
    'Juez – Condenado',
    'Juez – Defensor',
    'Juez – Demandante',
    'Juez – Sobreseído',
    'Litigantes',
    'Otorgante – Escribano/Notario',
    'Otorgante – Oficiante',
    'Otorgante – Testigo',
    'Testador – Albacea',
    'Testador – Heredero',
    'Tutor – Menor',
  ],
  Sentimental: [
    'Acosador – Acosado',
    'Admirador – Admirado',
    'Amantes',
    'Ambivalentes',
    'Amigos',
    'Animadversión',
    'Cómplice – Infractor',
    'Concubinos',
    'Confesor – Penitente',
    'Confidentes',
    'Conocidos',
    'Desprecio',
    'Discordia',
    'Enamorados',
    'Encubridor – Infractor',
    'Enemigos',
    'Espía – Espiado',
    'Homicida – Fallecido',
    'Indiferentes',
    'Infiel – Engañado',
    'No correspondido',
    'Paisanos',
    'Pretendientes',
    'Prometidos',
    'Reconciliados',
    'Rivales',
    'Enemistados',
    'Simpatía',
    'Sobrestimado',
    'Subestimado',
    'Traidor – Traicionado',
    'Violentador – Violentado',
  ],
  Territorial: [
    'Comunero',
    'Mediero',
    'Mayordomo/Administrador',
    'Morador/Ocupante',
    'Arrendador/Cuidador',
    'Apresado/retenido',
    'Oriundo',
    'Adscripción',
    'Pasajero',
    'Polizón',
    'Prisionero/Cautivo',
    'Arrestado',
    'Residente',
    'Tripulante',
    'Vecino',
    'Exiliado',
    'Sede',
    'Jurisdicción',
    'Propietario',
    'Amotinado/Sublevado',
    'Jefe/Gobernador',
    'Capitán/Comandante',
    'Destinado',
    'Postor',
    'Mejor postor',
  ],
};

/* Orden alfabético dentro de cada categoría. Se aplica antes de construir
   RELACIONES_TIPOS para que formularios, buscadores y paneles compartan el
   mismo orden. */
for (const etiquetas of Object.values(TAXONOMIA_RELACIONES)) {
  etiquetas.sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' }));
}

/* Etiquetas visibles de cada lado de la relación (NRELACIONES.ods).
   El nombre del tipo sigue siendo el identificador interno; estas etiquetas
   son las que se muestran para la entidad de origen y la de destino. */
const ETIQUETAS_LADOS_RELACION = {
  "Capataz – Subalterno": ["Capataz", "Subalterno"],
  "Caudillo – Seguidor": ["Caudillo", "Seguidor"],
  "Desfavorecedor – Desfavorecido": ["Desfavorecedor", "Desfavorecido"],
  "Mecenas/Donante – Beneficiario": ["Mecenas", "Beneficiario"],
  "Favorecedor – Favorecido": ["Favorecedor", "Favorecido"],
  "Fiador/Aval – Deudor": ["Fiador/Aval", "Deudor"],
  "Jefe – Ayudante": ["Jefe", "Ayudante"],
  "Jefe – Secretario": ["Jefe", "Secretario"],
  "Jefe – Subalterno": ["Jefe", "Subalterno"],
  "Maestro – Discípulo": ["Maestro", "Discípulo"],
  "Mentor – Discípulo": ["Mentor", "Discípulo"],
  "Patrón – Empleado": ["Patrón", "Empleado"],
  "Patrón – Inquilino": ["Patrón", "Inquilino"],
  "Patrón – Mayordomo": ["Patrón", "Mayordomo"],
  "Patrón – Peón": ["Patrón", "Peón"],
  "Señor – Allegado": ["Señor", "Allegado"],
  "Señor – Confidente": ["Señor", "Confidente"],
  "Señor – Criado": ["Señor", "Criado"],
  "Señor – Encomendado": ["Señor", "Encomendado"],
  "Patrón – Esclavo": ["Patrón", "Esclavo"],
  "Señor – Siervo": ["Señor", "Siervo"],
  "Señor – Súbdito": ["Señor", "Súbdito"],
  "Correspondientes legales": ["Remitente legal", "Destinatario legal"],
  "Correspondientes personales": ["Remitente personal", "Destinatario personal"],
  "Correo/Emisario": ["Correo/Emisario", "Remitente legal"],
  "Remitente – Mensajero": ["Remitente personal", "Mensajero"],
  "Acreedor – Deudor": ["Acreedor", "Deudor"],
  "Arrendatario – Arrendador": ["Arrendatario", "Arrendador"],
  "Asentista/contratista": ["Asentista/Contratista", "Contratante"],
  "Competidores": ["Competidores", "Competidores"],
  "Comprador – Vendedor": ["Comprador", "Vendedor"],
  "Comitente – Comisionista": ["Comitente", "Comisionista"],
  "Embargador – Embargado": ["Embargador", "Embargado"],
  "Financista/Inversor": ["Financista/Inversor", "Contratante"],
  "Permutantes": ["Permutantes", "Permutantes"],
  "Proveedor – Receptador": ["Proveedor", "Receptador"],
  "Socios": ["Socios", "Socios"],
  "Abuelo – Nieto": ["Abuelo", "Nieto"],
  "Abuelo político – Nieto político": ["Abuelo político", "Nieto político"],
  "Bisabuelo – Bisnieto": ["Bisabuelo", "Bisnieto"],
  "Compadres": ["Compadres", "Compadres"],
  "Concuñados": ["Concuñados", "Concuñados"],
  "Consuegros": ["Consuegros", "Consuegros"],
  "Cónyuges": ["Cónyuges", "Cónyuges"],
  "Cuñados": ["Cuñados", "Cuñados"],
  "Gemelos": ["Gemelos", "Gemelos"],
  "Hermanastros": ["Hermanastros", "Hermanastros"],
  "Hermanos": ["Hermanos", "Hermanos"],
  "Mellizos": ["Mellizos", "Mellizos"],
  "Padrastro/Madrastra – Hijastro": ["Padrastro/Madrastra", "Hijastro"],
  "Padre/Madre legítimo – Hijo legítimo": ["Padre/Madre legítimo", "Hijo legítimo"],
  "Padre/Madre natural – Hijo natural": ["Padre/Madre natural", "Hijo natural"],
  "Padrino/Madrina – Ahijado": ["Padrino/Madrina", "Ahijado"],
  "Padrino/Madrina de bodas – Ahijado de bodas": ["Padrino/Madrina de bodas", "Ahijado de bodas"],
  "Primos": ["Primos", "Primos"],
  "Primos 2°": ["Primos 2°", "Primos 2°"],
  "Primos 3°": ["Primos 3°", "Primos 3°"],
  "Primos políticos": ["Primos políticos", "Primos políticos"],
  "Suegro – Yerno/Nuera": ["Suegro", "Yerno/Nuera"],
  "Tatarabuelo – Tataranieto": ["Tatarabuelo", "Tataranieto"],
  "Tío – Sobrino": ["Tío", "Sobrino"],
  "Tío 2° – Sobrino 2°": ["Tío 2°", "Sobrino 2°"],
  "Tío 3° – Sobrino 3°": ["Tío 3°", "Sobrino 3°"],
  "Tío abuelo – Sobrino nieto": ["Tío abuelo", "Sobrino nieto"],
  "Tío abuelo 2° – Sobrino nieto 2°": ["Tío abuelo 2°", "Sobrino nieto 2°"],
  "Tío tatarabuelo – Sobrino tataranieto": ["Tío tatarabuelo", "Sobrino tataranieto"],
  "Tío/a bisabuelo – Sobrino bisnieto": ["Tío/a bisabuelo", "Sobrino bisnieto"],
  "Tío/a político – Sobrino político": ["Tío/a político", "Sobrino político"],
  "Viudo – Finado": ["Viudo", "Finado"],
  "Asesor/Consultor": ["Asesor/Consultor", "Nominación"],
  "Asistente/Colaborador": ["Asistente/Colaborador", "Nominación"],
  "Aspirante/Postulante": ["Aspirante/Postulante", "Nominación"],
  "Candidato": ["Candidato", "Nominación"],
  "Destituido": ["Destituido", "Nominación"],
  "Detractor": ["Detractor/Opositor", "Nominación"],
  "Electo": ["Electo", "Nominación"],
  "Elector": ["Elector", "Nominación"],
  "Emérito": ["Emérito", "Nominación"],
  "Empleado": ["Empleado", "Nominación"],
  "Exonerado": ["Exonerado", "Nominación"],
  "Firmante": ["Firmante", "Nominación"],
  "Fundador": ["Fundador", "Nominación"],
  "Espía/Infiltrado": ["Espía/Infiltrado", "Nominación"],
  "Infractor": ["Infractor", "Nominación"],
  "Intendente/Visitador": ["Intendente/Visitador", "Nominación"],
  "Interino": ["Interino", "Nominación"],
  "Miembro": ["Miembro", "Nominación"],
  "Nombrado/Designado": ["Nombrado/Designado", "Nominación"],
  "Escribano/Notario": ["Escribano/Notario", "Nominación"],
  "Presidente/Director": ["Presidente/Director", "Nominación"],
  "Removido": ["Removido", "Nominación"],
  "Representante": ["Representante", "Nominación"],
  "Restituido": ["Restituido", "Nominación"],
  "Retirado": ["Retirado", "Nominación"],
  "Sancionado": ["Sancionado", "Nominación"],
  "Síndico/Auditor": ["Síndico/Auditor", "Nominación"],
  "Subrogante": ["Subrogante", "Nominación"],
  "Sustituido": ["Sustituido", "Nominación"],
  "Vitalicio": ["Vitalicio", "Nominación"],
  "Vocal/Consejero": ["Vocal/Consejero", "Nominación"],
  "Voluntario": ["Voluntario", "Nominación"],
  "Apoderado – Representado": ["Apoderado", "Representado"],
  "Defensor – Defendido": ["Defensor", "Defendido"],
  "Delator – Infractor": ["Delator", "Infractor"],
  "Demandante – Acusado": ["Demandante", "Acusado"],
  "Denunciante – Denunciado": ["Denunciante", "Denunciado"],
  "Fiscal – Acusado": ["Fiscal", "Acusado"],
  "Fiscal – Defensor": ["Fiscal", "Defensor"],
  "Fiscal – Demandante": ["Fiscal", "Demandante"],
  "Informante/Testigo": ["Informante", "Otorgante"],
  "Infractor – Damnificado": ["Infractor", "Damnificado"],
  "Juez – Absuelto": ["Juez", "Absuelto"],
  "Juez – Acusado": ["Juez", "Acusado"],
  "Juez – Condenado": ["Juez", "Condenado"],
  "Juez – Defensor": ["Juez", "Defensor"],
  "Juez – Demandante": ["Juez", "Demandante"],
  "Juez – Sobreseído": ["Juez", "Sobreseído"],
  "Litigantes": ["Litigantes", "Litigantes"],
  "Otorgante – Escribano/Notario": ["Otorgante", "Escribano/Notario"],
  "Otorgante – Oficiante": ["Otorgante", "Oficiante"],
  "Otorgante – Testigo": ["Otorgante", "Testigo"],
  "Testador – Albacea": ["Testador", "Albacea"],
  "Testador – Heredero": ["Testador", "Heredero"],
  "Tutor – Menor": ["Tutor", "Menor"],
  "Acosador – Acosado": ["Acosador", "Acosado"],
  "Admirador – Admirado": ["Admirador", "Admirado"],
  "Amantes": ["Amantes", "Amantes"],
  "Ambivalentes": ["Ambivalentes", "Ambivalentes"],
  "Amigos": ["Amigos", "Amigos"],
  "Animadversión": ["Animadversión", "Animadversión"],
  "Cómplice – Infractor": ["Cómplice", "Infractor"],
  "Concubinos": ["Concubinos", "Concubinos"],
  "Confesor – Penitente": ["Confesor", "Penitente"],
  "Confidentes": ["Confidentes", "Confidentes"],
  "Conocidos": ["Conocidos", "Conocidos"],
  "Desprecio": ["Desprecio", "Despreciado"],
  "Discordia": ["Discordia", "Discordia"],
  "Enamorados": ["Enamorados", "Enamorados"],
  "Encubridor – Infractor": ["Encubridor", "Infractor"],
  "Enemigos": ["Enemigos", "Enemigos"],
  "Espía – Espiado": ["Espía", "Espiado"],
  "Homicida – Fallecido": ["Homicida", "Fallecido"],
  "Indiferentes": ["Indiferentes", "Indiferentes"],
  "Infiel – Engañado": ["Infiel", "Engañado"],
  "No correspondido": ["No amado/querido", "No correspondido/querido"],
  "Paisanos": ["Paisanos", "Paisanos"],
  "Pretendientes": ["Pretendientes", "Pretendientes"],
  "Prometidos": ["Prometidos", "Prometidos"],
  "Reconciliados": ["Reconciliados", "Reconciliados"],
  "Rivales": ["Rivales", "Rivales"],
  "Enemistados": ["Enemistados", "Enemistados"],
  "Simpatía": ["Simpatía", "Simpatía"],
  "Sobrestimado": ["Sobrestima", "Sobrestimado"],
  "Subestimado": ["Subestima", "Subestimado"],
  "Traidor – Traicionado": ["Traidor", "Traicionado"],
  "Violentador – Violentado": ["Violentador", "Violentado"],
  "Comunero": ["Comunero", "Vinculación"],
  "Mediero": ["Mediero", "Vinculación"],
  "Mayordomo/Administrador": ["Mayordomo/Administrador", "Vinculación"],
  "Morador/Ocupante": ["Morador/Ocupante", "Vinculación"],
  "Arrendador/Cuidador": ["Arrendador/Cuidador", "Vinculación"],
  "Apresado/retenido": ["Apresado/retenido", "Vinculación"],
  "Oriundo": ["Oriundo", "Vinculación"],
  "Adscripción": ["Adscrita", "Vinculación"],
  "Pasajero": ["Pasajero", "Vinculación"],
  "Polizón": ["Polizón", "Vinculación"],
  "Prisionero/Cautivo": ["Prisionero/Cautivo", "Vinculación"],
  "Arrestado": ["Arrestado", "Vinculación"],
  "Residente": ["Residente", "Vinculación"],
  "Tripulante": ["Tripulante", "Vinculación"],
  "Vecino": ["Vecino", "Vinculación"],
  "Exiliado": ["Exiliado", "Vinculación"],
  "Sede": ["Sede", "Vinculación"],
  "Jurisdicción": ["Jurisdicción", "Vinculación"],
  "Propietario": ["Propietario", "Vinculación"],
  "Amotinado/Sublevado": ["Amotinado/Sublevado", "Vinculación"],
  "Jefe/Gobernador": ["Jefe/Gobernador", "Vinculación"],
  "Capitán/Comandante": ["Capitán/Comandante", "Vinculación"],
  "Destinado": ["Destinado", "Vinculación"],
  "Postor": ["Postor", "Vinculación"],
  "Mejor postor": ["Mejor postor", "Vinculación"],
};

/* Restricciones de entidades por tipo de relación, según NRELACIONES:
   [tipos de origen permitidos, tipos de destino permitidos]. */
const R = (origen, destino) => [origen, destino];
const RESTRICCIONES_RELACION = {
  'Capataz – Subalterno': R(['persona'], ['persona']),
  'Caudillo – Seguidor': R(['persona'], ['persona']),
  'Desfavorecedor – Desfavorecido': R(['persona'], ['persona']),
  'Mecenas/Donante – Beneficiario': R(['persona'], ['persona']),
  'Favorecedor – Favorecido': R(['persona'], ['persona']),
  'Fiador/Aval – Deudor': R(['persona'], ['persona']),
  'Jefe – Ayudante': R(['persona'], ['persona']),
  'Jefe – Secretario': R(['persona'], ['persona']),
  'Jefe – Subalterno': R(['persona'], ['persona']),
  'Maestro – Discípulo': R(['persona'], ['persona']),
  'Mentor – Discípulo': R(['persona'], ['persona']),
  'Patrón – Empleado': R(['persona'], ['persona']),
  'Patrón – Inquilino': R(['persona'], ['persona']),
  'Patrón – Mayordomo': R(['persona'], ['persona']),
  'Patrón – Peón': R(['persona'], ['persona']),
  'Señor – Allegado': R(['persona'], ['persona']),
  'Señor – Confidente': R(['persona'], ['persona']),
  'Señor – Criado': R(['persona'], ['persona']),
  'Señor – Encomendado': R(['persona'], ['persona']),
  'Patrón – Esclavo': R(['persona'], ['persona']),
  'Señor – Siervo': R(['persona'], ['persona']),
  'Señor – Súbdito': R(['persona'], ['persona']),
  'Correspondientes legales': R(['persona', 'institucion'], ['persona', 'institucion']),
  'Correspondientes personales': R(['persona'], ['persona']),
  'Correo/Emisario': R(['persona', 'institucion'], ['persona', 'institucion']),
  'Remitente – Mensajero': R(['persona'], ['persona']),
  'Acreedor – Deudor': R(['persona', 'institucion'], ['persona', 'institucion']),
  'Arrendatario – Arrendador': R(['persona', 'institucion'], ['persona', 'institucion']),
  'Asentista/contratista': R(['persona', 'institucion'], ['persona', 'institucion']),
  'Competidores': R(['persona', 'institucion'], ['persona', 'institucion']),
  'Comprador – Vendedor': R(['persona', 'institucion', 'patrimonio'], ['persona', 'institucion', 'patrimonio']),
  'Comitente – Comisionista': R(['persona', 'institucion'], ['persona', 'institucion']),
  'Embargador – Embargado': R(['persona', 'institucion'], ['persona', 'institucion']),
  'Financista/Inversor': R(['persona', 'institucion'], ['persona', 'institucion', 'patrimonio']),
  'Permutantes': R(['persona', 'institucion'], ['persona', 'institucion']),
  'Proveedor – Receptador': R(['persona', 'institucion', 'patrimonio'], ['persona', 'institucion', 'patrimonio']),
  'Socios': R(['persona', 'institucion'], ['persona', 'institucion']),
  'Abuelo – Nieto': R(['persona'], ['persona']),
  'Abuelo político – Nieto político': R(['persona'], ['persona']),
  'Bisabuelo – Bisnieto': R(['persona'], ['persona']),
  'Compadres': R(['persona'], ['persona']),
  'Concuñados': R(['persona'], ['persona']),
  'Consuegros': R(['persona'], ['persona']),
  'Cónyuges': R(['persona'], ['persona']),
  'Cuñados': R(['persona'], ['persona']),
  'Gemelos': R(['persona'], ['persona']),
  'Hermanastros': R(['persona'], ['persona']),
  'Hermanos': R(['persona'], ['persona']),
  'Mellizos': R(['persona'], ['persona']),
  'Padrastro/Madrastra – Hijastro': R(['persona'], ['persona']),
  'Padre/Madre legítimo – Hijo legítimo': R(['persona'], ['persona']),
  'Padre/Madre natural – Hijo natural': R(['persona'], ['persona']),
  'Padrino/Madrina – Ahijado': R(['persona'], ['persona']),
  'Padrino/Madrina de bodas – Ahijado de bodas': R(['persona'], ['persona']),
  'Primos': R(['persona'], ['persona']),
  'Primos 2°': R(['persona'], ['persona']),
  'Primos 3°': R(['persona'], ['persona']),
  'Primos políticos': R(['persona'], ['persona']),
  'Suegro – Yerno/Nuera': R(['persona'], ['persona']),
  'Tatarabuelo – Tataranieto': R(['persona'], ['persona']),
  'Tío – Sobrino': R(['persona'], ['persona']),
  'Tío 2° – Sobrino 2°': R(['persona'], ['persona']),
  'Tío 3° – Sobrino 3°': R(['persona'], ['persona']),
  'Tío abuelo – Sobrino nieto': R(['persona'], ['persona']),
  'Tío abuelo 2° – Sobrino nieto 2°': R(['persona'], ['persona']),
  'Tío tatarabuelo – Sobrino tataranieto': R(['persona'], ['persona']),
  'Tío/a bisabuelo – Sobrino bisnieto': R(['persona'], ['persona']),
  'Tío/a político – Sobrino político': R(['persona'], ['persona']),
  'Viudo – Finado': R(['persona'], ['persona']),
  'Asesor/Consultor': R(['persona'], ['institucion']),
  'Asistente/Colaborador': R(['persona'], ['institucion']),
  'Aspirante/Postulante': R(['persona'], ['institucion', 'patrimonio']),
  'Candidato': R(['persona'], ['institucion', 'patrimonio']),
  'Destituido': R(['persona'], ['institucion', 'patrimonio']),
  'Detractor': R(['persona'], ['institucion', 'patrimonio']),
  'Electo': R(['persona'], ['institucion']),
  'Elector': R(['persona'], ['institucion']),
  'Emérito': R(['persona'], ['institucion']),
  'Empleado': R(['persona'], ['institucion', 'patrimonio']),
  'Espía/Infiltrado': R(['persona'], ['institucion', 'patrimonio']),
  'Exonerado': R(['persona'], ['institucion', 'patrimonio']),
  'Firmante': R(['persona'], ['institucion']),
  'Fundador': R(['persona'], ['institucion']),
  'Infractor': R(['persona'], ['institucion', 'patrimonio']),
  'Intendente/Visitador': R(['persona'], ['institucion', 'patrimonio']),
  'Interino': R(['persona'], ['institucion', 'patrimonio']),
  'Miembro': R(['persona'], ['institucion']),
  'Nombrado/Designado': R(['persona'], ['institucion', 'patrimonio']),
  'Escribano/Notario': R(['persona'], ['institucion']),
  'Presidente/Director': R(['persona'], ['institucion']),
  'Removido': R(['persona'], ['institucion', 'patrimonio']),
  'Representante': R(['persona'], ['institucion']),
  'Restituido': R(['persona'], ['institucion']),
  'Retirado': R(['persona'], ['institucion']),
  'Sancionado': R(['persona'], ['institucion', 'patrimonio']),
  'Síndico/Auditor': R(['persona'], ['institucion']),
  'Subrogante': R(['persona'], ['institucion']),
  'Sustituido': R(['persona'], ['institucion']),
  'Vitalicio': R(['persona'], ['institucion']),
  'Vocal/Consejero': R(['persona'], ['institucion']),
  'Voluntario': R(['persona'], ['institucion']),
  'Apoderado – Representado': R(['persona'], ['persona', 'institucion', 'patrimonio']),
  'Defensor – Defendido': R(['persona'], ['persona', 'institucion', 'patrimonio']),
  'Delator – Infractor': R(['persona'], ['persona']),
  'Demandante – Acusado': R(['persona', 'institucion'], ['persona', 'institucion']),
  'Denunciante – Denunciado': R(['persona', 'institucion'], ['persona', 'institucion']),
  'Fiscal – Acusado': R(['persona'], ['persona', 'institucion']),
  'Fiscal – Defensor': R(['persona'], ['persona', 'institucion']),
  'Fiscal – Demandante': R(['persona'], ['persona', 'institucion']),
  'Informante/Testigo': R(['persona'], ['persona', 'institucion']),
  'Infractor – Damnificado': R(['persona', 'institucion'], ['persona', 'institucion', 'patrimonio']),
  'Juez – Absuelto': R(['persona'], ['persona', 'institucion']),
  'Juez – Acusado': R(['persona'], ['persona', 'institucion']),
  'Juez – Condenado': R(['persona'], ['persona', 'institucion']),
  'Juez – Defensor': R(['persona'], ['persona', 'institucion']),
  'Juez – Demandante': R(['persona'], ['persona', 'institucion']),
  'Juez – Sobreseído': R(['persona'], ['persona', 'institucion']),
  'Litigantes': R(['persona', 'institucion'], ['persona', 'institucion']),
  'Otorgante – Escribano/Notario': R(['persona', 'institucion'], ['persona']),
  'Otorgante – Oficiante': R(['persona', 'institucion'], ['persona']),
  'Otorgante – Testigo': R(['persona', 'institucion'], ['persona']),
  'Testador – Albacea': R(['persona'], ['persona']),
  'Testador – Heredero': R(['persona'], ['persona']),
  'Tutor – Menor': R(['persona'], ['persona']),
  'Acosador – Acosado': R(['persona'], ['persona']),
  'Admirador – Admirado': R(['persona'], ['persona']),
  'Amantes': R(['persona'], ['persona']),
  'Ambivalentes': R(['persona'], ['persona']),
  'Amigos': R(['persona'], ['persona']),
  'Animadversión': R(['persona'], ['persona']),
  'Cómplice – Infractor': R(['persona'], ['persona']),
  'Concubinos': R(['persona'], ['persona']),
  'Confesor – Penitente': R(['persona'], ['persona']),
  'Confidentes': R(['persona'], ['persona']),
  'Conocidos': R(['persona'], ['persona']),
  'Desprecio': R(['persona'], ['persona']),
  'Discordia': R(['persona'], ['persona']),
  'Enamorados': R(['persona'], ['persona']),
  'Encubridor – Infractor': R(['persona'], ['persona']),
  'Enemigos': R(['persona'], ['persona']),
  'Espía – Espiado': R(['persona'], ['persona']),
  'Homicida – Fallecido': R(['persona'], ['persona']),
  'Indiferentes': R(['persona'], ['persona']),
  'Infiel – Engañado': R(['persona'], ['persona']),
  'Paisanos': R(['persona'], ['persona']),
  'Pretendientes': R(['persona'], ['persona']),
  'Prometidos': R(['persona'], ['persona']),
  'No correspondido': R(['persona'], ['persona']),
  'Reconciliados': R(['persona'], ['persona']),
  'Rivales': R(['persona'], ['persona']),
  'Enemistados': R(['persona'], ['persona']),
  'Simpatía': R(['persona'], ['persona']),
  'Sobrestimado': R(['persona'], ['persona']),
  'Subestimado': R(['persona'], ['persona']),
  'Traidor – Traicionado': R(['persona'], ['persona']),
  'Violentador – Violentado': R(['persona'], ['persona']),
  'Comunero': R(['persona'], ['patrimonio']),
  'Mediero': R(['persona'], ['patrimonio']),
  'Mayordomo/Administrador': R(['persona'], ['institucion', 'patrimonio']),
  'Morador/Ocupante': R(['persona'], ['patrimonio']),
  'Arrendador/Cuidador': R(['persona'], ['patrimonio']),
  'Apresado/retenido': R(['patrimonio'], ['persona', 'institucion', 'patrimonio']),
  'Oriundo': R(['persona'], ['lugar']),
  'Adscripción': R(['institucion'], ['institucion']),
  'Pasajero': R(['persona'], ['patrimonio']),
  'Polizón': R(['persona'], ['patrimonio']),
  'Prisionero/Cautivo': R(['persona'], ['persona', 'institucion', 'patrimonio']),
  'Arrestado': R(['persona'], ['institucion', 'patrimonio']),
  'Residente': R(['persona'], ['lugar']),
  'Tripulante': R(['persona'], ['patrimonio']),
  'Vecino': R(['persona'], ['lugar']),
  'Exiliado': R(['persona'], ['lugar']),
  'Sede': R(['lugar'], ['institucion', 'patrimonio']),
  'Jurisdicción': R(['institucion'], ['lugar', 'patrimonio']),
  'Propietario': R(['persona', 'institucion'], ['patrimonio']),
  'Amotinado/Sublevado': R(['persona'], ['lugar', 'institucion', 'patrimonio']),
  'Jefe/Gobernador': R(['persona'], ['lugar', 'institucion']),
  'Capitán/Comandante': R(['persona'], ['institucion', 'patrimonio']),
  'Destinado': R(['persona'], ['institucion', 'patrimonio']),
  'Postor': R(['persona'], ['patrimonio']),
  'Mejor postor': R(['persona'], ['patrimonio']),
};

/* Índice plano conservando el orden de la tabla:
   {etiqueta, categoria, p1, p2, direccional, origen, destino} */
const RELACIONES_TIPOS = [];
const RELACIONES_POR_ETIQUETA = new Map();
for (const [categoria, etiquetas] of Object.entries(TAXONOMIA_RELACIONES)) {
  for (const bruto of etiquetas) {
    const etiqueta = bruto.trim();
    if (RELACIONES_POR_ETIQUETA.has(etiqueta)) continue; // sin duplicados
    const lados = etiqueta.split(' – ');
    const p1 = lados[0].trim();
    const p2 = lados.length > 1 ? lados[1].trim() : null; // null ⇒ simétrico
    const restriccion = RESTRICCIONES_RELACION[etiqueta] || null;
    const etiquetasLados = ETIQUETAS_LADOS_RELACION[etiqueta];
    const entrada = {
      etiqueta,
      categoria,
      p1,
      p2,
      direccional: p2 !== null,
      etiquetaOrigen: etiquetasLados ? etiquetasLados[0] : p1,
      etiquetaDestino: etiquetasLados ? etiquetasLados[1] : (p2 ?? p1),
      origen: restriccion ? restriccion[0] : null,
      destino: restriccion ? restriccion[1] : null,
    };
    RELACIONES_TIPOS.push(entrada);
    RELACIONES_POR_ETIQUETA.set(etiqueta, entrada);
  }
}

/* Dirección de representación gráfica según NRELACIONES (columna DIRECCIÓN).
   Se declara aquí para las etiquetas cuya flecha no se deduce del guion;
   por ejemplo, «Hermanos» se dibuja con doble flecha. */
const RELACIONES_BIDIRECCIONALES = new Set([
  'Competidores',
  'Permutantes',
  'Socios',
  'Compadres',
  'Concuñados',
  'Consuegros',
  'Cónyuges',
  'Cuñados',
  'Gemelos',
  'Hermanastros',
  'Hermanos',
  'Mellizos',
  'Primos',
  'Primos 2°',
  'Primos 3°',
  'Primos políticos',
  'Litigantes',
  'Amantes',
  'Ambivalentes',
  'Amigos',
  'Animadversión',
  'Concubinos',
  'Confidentes',
  'Conocidos',
  'Discordia',
  'Enamorados',
  'Enemigos',
  'Indiferentes',
  'Paisanos',
  'Pretendientes',
  'Prometidos',
  'Reconciliados',
  'Rivales',
  'Enemistados',
  'Simpatía',
]);

for (const entrada of RELACIONES_TIPOS) {
  entrada.bidireccional = RELACIONES_BIDIRECCIONALES.has(entrada.etiqueta);
}

/** ¿La relación se representa con flecha en ambos sentidos? */
const esRelacionBidireccional = (etiqueta) => (
  RELACIONES_BIDIRECCIONALES.has(String(etiqueta || '').trim())
);

/** Símbolo de dirección de una relación: ↔ si es bidireccional, → si no. */
const flechaRelacion = (etiqueta) => (
  esRelacionBidireccional(etiqueta) ? '↔' : '→'
);

raiz.TAXONOMIA_RELACIONES = TAXONOMIA_RELACIONES;
raiz.RELACIONES_TIPOS = RELACIONES_TIPOS;
raiz.RESTRICCIONES_RELACION = RESTRICCIONES_RELACION;
raiz.ETIQUETAS_LADOS_RELACION = ETIQUETAS_LADOS_RELACION;
raiz.RELACIONES_BIDIRECCIONALES = RELACIONES_BIDIRECCIONALES;
raiz.esRelacionBidireccional = esRelacionBidireccional;
raiz.flechaRelacion = flechaRelacion;

/** Restricción [origen, destino] de una etiqueta, o null si es externa. */
const restriccionRelacion = (etiqueta) => (
  RESTRICCIONES_RELACION[String(etiqueta || '').trim()] || null
);

/** ¿El tipo permite esa pareja de entidades? Los tipos externos a la
    taxonomía (personalizados) no tienen restricciones. */
const relacionPermitida = (etiqueta, origenTipo, destinoTipo) => {
  const restriccion = restriccionRelacion(etiqueta);
  if (!restriccion) return true;
  return restriccion[0].includes(origenTipo) && restriccion[1].includes(destinoTipo);
};

/** Etiquetas de la taxonomía que pueden nacer desde un tipo de entidad. */
const relacionesPorOrigen = (origenTipo) => RELACIONES_TIPOS
  .filter((entrada) => Array.isArray(entrada.origen) && entrada.origen.includes(origenTipo))
  .map((entrada) => entrada.etiqueta);

/** Tipos de destino permitidos para una etiqueta desde un origen concreto.
    Devuelve null para los tipos externos (sin restricción). */
const tiposDestinoRelacion = (etiqueta, origenTipo) => {
  const restriccion = restriccionRelacion(etiqueta);
  if (!restriccion) return null;
  return restriccion[0].includes(origenTipo) ? restriccion[1].slice() : [];
};

raiz.restriccionRelacion = restriccionRelacion;
raiz.relacionPermitida = relacionPermitida;
raiz.relacionesPorOrigen = relacionesPorOrigen;
raiz.tiposDestinoRelacion = tiposDestinoRelacion;

/* Etiquetas en plural para la barra de filtros del bloque de relaciones */
const RELACIONES_CATEGORIAS_PLURAL = {
  Clientelar: 'Clientelares',
  Comunicacional: 'Comunicacionales',
  'Económica': 'Económicas',
  Familiar: 'Familiares',
  Institucional: 'Institucionales',
  Legal: 'Legales',
  Sentimental: 'Sentimentales',
  Territorial: 'Territoriales',
};
raiz.RELACIONES_CATEGORIAS_PLURAL = RELACIONES_CATEGORIAS_PLURAL;

/** Lados de una relación según su etiqueta: {origen, destino, simetrica}. */
const ladosRelacion = (etiqueta) => {
  const entrada = RELACIONES_POR_ETIQUETA.get(String(etiqueta || '').trim());
  if (entrada && entrada.direccional) {
    return { origen: entrada.p1, destino: entrada.p2, simetrica: false };
  }
  const nombre = entrada ? entrada.etiqueta : String(etiqueta || '');
  return { origen: nombre, destino: nombre, simetrica: true };
};
raiz.ladosRelacion = ladosRelacion;

/** Etiquetas visibles de los dos lados de una relación.
    Para tipos externos se conserva el nombre tal cual en ambos lados. */
const etiquetasRelacion = (etiqueta) => {
  const normalizada = String(etiqueta || '').trim();
  const entrada = RELACIONES_POR_ETIQUETA.get(normalizada);
  if (entrada) {
    return { origen: entrada.etiquetaOrigen, destino: entrada.etiquetaDestino };
  }
  const partes = normalizada.split(' – ');
  if (partes.length === 2) {
    return { origen: partes[0].trim(), destino: partes[1].trim() };
  }
  return { origen: normalizada, destino: normalizada };
};
raiz.etiquetasRelacion = etiquetasRelacion;

/** Categoría taxonómica de una etiqueta ('' si es externa a la taxonomía). */
const CATEGORIAS_LEGACY = {
  'Guardia – Dependiente': 'Clientelar',
  'Ruptura': 'Sentimental',
  'Administrador': 'Institucional',
  'Fiscal – Litigante': 'Legal',
  'Juez – Litigante': 'Legal',
  'Secuestrador/Apresador': 'Legal',
  'Cargo/Dignidad': 'Institucional',
  'Membresía': 'Institucional',
  'Fundador': 'Institucional',
  'Proclamación': 'Institucional',
  'Patronazgo': 'Clientelar',
  'Confianza/Servicio': 'Clientelar',
  'Clientela': 'Clientelar',
  'Correspondencia': 'Comunicacional',
  'Corresponsales': 'Comunicacional',
  'Conquista': 'Territorial',
  'Vecindad': 'Territorial',
  'Tratado': 'Legal',
  'Conflicto': 'Legal',
  'Jurisdicción': 'Legal',
  'Capitulación': 'Legal',
  'Tutoría/Maestría': 'Legal',
  'Financiero': 'Económica',
  'Propiedad': 'Territorial',
  'Formación': 'Económica',
  'Matrimonio': 'Familiar',
  'Boda': 'Familiar',
  'Parentesco': 'Familiar',
  'Sucesión/Heredero': 'Familiar',
};

const categoriaRelacion = (etiqueta) => {
  const normalizada = String(etiqueta || '').trim();
  const entrada = RELACIONES_POR_ETIQUETA.get(normalizada);
  return (entrada && entrada.categoria) || CATEGORIAS_LEGACY[normalizada] || '';
};
raiz.categoriaRelacion = categoriaRelacion;

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    TAXONOMIA_RELACIONES,
    RESTRICCIONES_RELACION,
    RELACIONES_TIPOS,
    RELACIONES_CATEGORIAS_PLURAL,
    CATEGORIAS_LEGACY,
    ETIQUETAS_LADOS_RELACION,
    restriccionRelacion,
    relacionPermitida,
    relacionesPorOrigen,
    tiposDestinoRelacion,
    ladosRelacion,
    etiquetasRelacion,
    categoriaRelacion,
  };
}
