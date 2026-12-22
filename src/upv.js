// Aspecto y nombre de cada edificio de la UPV, según el plano y las fotos de www.upv.es (vistas como referencia).
// código: [estilo de fachada, color de pared, color del rótulo]
const VERA = '#cdbfa8', GRANATE = '#6b1f2a', NARANJA = '#e8761e', BLANCO = '#ffffff', GRIS = '#a9adab';
const de = (codigos, ...estilo) => Object.fromEntries(codigos.split(' ').map((c) => [c, estilo]));

export const ESTILOS = {
  // campus original: hormigón estriado, lamas y carpinterías granates
  ...de('2A 2B 2C 2D 2E 2F 2G 3A 3B 3C 3D 3G 3H 3I 3J 3K 4A 4D 4E 4F 4G 4H 4I 4J 4M 5B 5C 5D 5F 5G 5H 5J 5K 1B', 'vera', VERA, GRANATE),
  '3F': ['vera', '#ece6da', GRANATE], '5E': ['vera', '#dcdad2', GRANATE], '1E': ['vera', '#d8ccb2', '#c4242b'],
  // piedra y bloque claro con ventanas rasgadas
  ...de('5I 5L 5M 5N 7A 7D 7F 7E 7B 4N 6A', 'piedra', '#d9d1c1', GRANATE), '9A': ['piedra', '#b9b1a6', NARANJA], '9C': ['piedra', '#c9a57c', NARANJA],
  '3M': ['piedra', '#eceeed', GRANATE], '7C': ['piedra', '#ece8df', GRANATE], '6E': ['piedra', '#5d6469', BLANCO],
  ...de('7I 7J 7L', 'piedra', '#edebe6', '#2f8f4e'),
  // muro cortina
  '7G': ['cristal', '#3f6fc4', GRANATE], '4Q': ['cristal', '#51719c', GRANATE], '3P': ['cristal', '#8b9aa3', GRANATE], '5S': ['cristal', '#58b3a2', GRANATE],
  '5R': ['cristal', '#5fb5a4', GRANATE], '4K': ['cristal', '#7d9fb8', GRANATE], '9D': ['cristal', '#8d9da3', NARANJA], '8Q': ['cristal', '#4f8a5c', NARANJA],
  '1H': ['cristal', '#7f8b88', GRANATE], '4L': ['biblioteca', '#d9cdbf', GRANATE], '4P': ['celosia', '#eeece6', GRANATE],
  ...de('5P 7K 8I 8J', 'cristal', '#c3d8d4', NARANJA), '6D': ['oficina', '#9fb4cc', GRANATE], '6G': ['oficina', '#d6cdbb', GRANATE],
  // ladrillo
  '1G': ['ladrillo', '#c0785a', GRANATE], '5O': ['ladrillo', '#a9523d', GRANATE], '5Q': ['ladrillo', '#b4573d', GRANATE], '6C': ['ladrillo', '#bb5a3c', GRANATE],
  '6B': ['balcon', '#d3a35c', GRANATE],
  // panel metálico
  '1C': ['panel', '#8fa1ad', GRANATE], '1F': ['oficina', '#b9c0c4', GRANATE], '1D': ['panel', '#dfae1c', GRANATE], '3Q': ['panel', GRIS, '#f2c21a'], '3N': ['panel', '#d9d6cf', GRANATE],
  '6F': ['panel', '#d8d2c0', GRANATE], '8A': ['panel', '#7f9fc9', NARANJA], '8C': ['panel', '#b7bab8', NARANJA], '8D': ['panel', '#d0271d', NARANJA], '8F': ['panel', '#c3c8c8', NARANJA],
  '8E': ['panel', '#8a352c', '#7fc241'], '8P': ['oficina', '#4e9fd0', NARANJA], '8R': ['panel', '#1f55ad', NARANJA],
  ...de('8H 8K 8N', 'oficina', '#e9eae8', NARANJA), '9B': ['oficina', '#a5acae', NARANJA], ...de('9F 9G 9H 9I 9J', 'panel', GRIS, NARANJA),
  '9E': ['balcon', '#dba52a', GRANATE],
};

export const NOMBRES = {
  '1B': 'Edificación', '1C': 'Edificación', '1E': 'Informática', '1G': 'Informática', '1H': 'Informática', '2D': 'Cafetería Ágora', '2F': 'Arquitectura', '3A': 'Rectorado',
  '3H': 'Agronómica', '3P': 'Agronómica', '3M': 'Bellas Artes', '3N': 'Bellas Artes', '4D': 'Telecomunicación', '4P': 'Telecomunicación', '4G': 'Caminos', '4H': 'Caminos', '4Q': 'Caminos',
  '4K': 'Casa del Estudiante', '4L': 'Biblioteca', '5F': 'Industriales', '5N': 'Industriales', '5P': 'Invernaderos', '5R': 'Deportes', '6A': 'Deportes', '6F': 'Piscina',
  '6G': 'Formación Permanente', '7B': 'Aeroespacial y Diseño', '7I': 'Geodésica', '7J': 'Administración de Empresas', '7L': 'Laboratorio Pedro Duque',
  '8E': 'Ciudad Politécnica de la Innovación', '9A': 'Trinquete El Genovés', '9D': 'Cafetería El Trinquet',
};
