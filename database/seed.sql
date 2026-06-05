-- ============================================================
--  Datos de relleno
-- ============================================================

INSERT INTO genres (id, name, description) VALUES
  (gen_random_uuid(), 'Novela Clásica',    'Las grandes obras de la literatura universal'),
  (gen_random_uuid(), 'Romance',           'Historias de amor y pasión'),
  (gen_random_uuid(), 'Aventura',          'Viajes y hazañas épicas'),
  (gen_random_uuid(), 'Ciencia Ficción',   'Mundos futuros y tecnologías imaginarias'),
  (gen_random_uuid(), 'Fantasía',          'Mundos mágicos y criaturas míticas'),
  (gen_random_uuid(), 'Misterio',          'Enigmas y casos sin resolver'),
  (gen_random_uuid(), 'Terror',            'Historias que helan la sangre'),
  (gen_random_uuid(), 'Distopía',          'Sociedades del futuro oscuro'),
  (gen_random_uuid(), 'Drama',             'Conflictos humanos profundos'),
  (gen_random_uuid(), 'Poesía',            'El arte de las palabras en versos')
ON CONFLICT (name) DO NOTHING;

INSERT INTO users (id, email, password_hash, first_name, last_name, role) VALUES
  (gen_random_uuid(), 'admin@biblioteca.com',
   '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewLOuPLR9KTTlmeS',
   'Bibliotecario', 'Principal', 'admin'),
  (gen_random_uuid(), 'lector@example.com',
   '$2b$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWSSiyO',
   'Ana', 'García', 'user')
ON CONFLICT (email) DO NOTHING;

INSERT INTO books (title, author, isbn, genre_id, description, published_year, total_copies, available_copies, pages, language)
SELECT
  b.title, b.author, b.isbn,
  (SELECT id FROM genres WHERE name = b.genre LIMIT 1),
  b.description, b.year, b.copies, b.copies, b.pages, 'Español'
FROM (VALUES
  ('Don Quijote de la Mancha',         'Miguel de Cervantes',     '978-84-376-0494-7', 'Novela Clásica',  'La historia del ingenioso hidalgo que confunde la realidad con los libros de caballerías.',               1605, 3, 1200),
  ('Cien Años de Soledad',             'Gabriel García Márquez',  '978-0-06-088328-7', 'Novela Clásica',  'La saga de la familia Buendía en el mítico Macondo. El realismo mágico en su máxima expresión.',         1967, 4,  471),
  ('El Principito',                    'Antoine de Saint-Exupéry','978-84-263-3985-0', 'Romance',         'Una fábula filosófica para todas las edades sobre el amor y la amistad.',                               1943, 5,   96),
  ('Orgullo y Prejuicio',              'Jane Austen',             '978-0-14-143951-8', 'Romance',         'Una novela sobre el amor, las clases sociales y los prejuicios del siglo XIX.',                        1813, 3,  432),
  ('1984',                             'George Orwell',           '978-0-451-52493-5', 'Distopía',        'Una advertencia sobre el totalitarismo y la vigilancia en un Estado omnipresente.',                    1949, 4,  328),
  ('Un Mundo Feliz',                   'Aldous Huxley',           '978-0-06-085052-4', 'Distopía',        'Un futuro donde los seres humanos son producidos en laboratorio y condicionados para ser felices.',    1932, 3,  311),
  ('El Señor de los Anillos',          'J.R.R. Tolkien',          '978-0-618-00222-6', 'Fantasía',        'Frodo emprende un peligroso viaje para destruir el Anillo Único y salvar la Tierra Media.',            1954, 2, 1178),
  ('Harry Potter y la Piedra Filosofal','J.K. Rowling',           '978-84-7888-473-2', 'Fantasía',        'Un niño huérfano descubre que es mago y es admitido en Hogwarts, la escuela de magia.',                1997, 5,  309),
  ('Crimen y Castigo',                 'Fiódor Dostoyevski',      '978-0-14-044913-6', 'Drama',           'Una exploración profunda de la culpa y la redención tras un asesinato.',                               1866, 2,  671),
  ('El Gran Gatsby',                   'F. Scott Fitzgerald',     '978-0-7432-7356-5', 'Drama',           'El sueño americano y su decadencia a través de Jay Gatsby.',                                          1925, 3,  180),
  ('Frankenstein',                     'Mary Shelley',            '978-0-14-143947-1', 'Terror',          'El científico Víctor Frankenstein crea vida. La novela fundacional del horror gótico.',                1818, 3,  280),
  ('Drácula',                          'Bram Stoker',             '978-0-14-303943-3', 'Terror',          'El conde Drácula viaja a Inglaterra. La novela vampírica definitiva.',                                 1897, 2,  418),
  ('Sherlock Holmes: Obras Completas', 'Arthur Conan Doyle',      '978-84-376-0890-7', 'Misterio',        'Las aventuras del detective más famoso del mundo y su fiel compañero el Dr. Watson.',                  1892, 4, 1122),
  ('El Nombre de la Rosa',             'Umberto Eco',             '978-0-15-602791-5', 'Misterio',        'Un monje investiga misteriosas muertes en una abadía medieval llena de secretos.',                     1980, 3,  502),
  ('Fundación',                        'Isaac Asimov',            '978-0-553-29335-7', 'Ciencia Ficción', 'Hari Seldon predice el colapso del Imperio Galáctico. El inicio de una saga épica.',                   1951, 3,  244),
  ('Dune',                             'Frank Herbert',           '978-0-441-17271-9', 'Ciencia Ficción', 'Paul Atreides hereda un legado de conflicto en el planeta desértico Arrakis.',                        1965, 2,  688),
  ('La Odisea',                        'Homero',                  '978-0-14-026886-7', 'Aventura',        'Ulises emprende un viaje de diez años de regreso a casa tras la guerra de Troya.',                    -800, 3,  541),
  ('Robinson Crusoe',                  'Daniel Defoe',            '978-0-14-143982-2', 'Aventura',        'Un marinero sobrevive solo en una isla desierta durante 28 años.',                                    1719, 3,  320),
  ('La Divina Comedia',                'Dante Alighieri',         '978-0-14-244697-7', 'Poesía',          'Dante viaja por el Infierno, el Purgatorio y el Paraíso guiado por Virgilio.',                        1320, 2,  798),
  ('Veinte Poemas de Amor',            'Pablo Neruda',            '978-84-376-0181-6', 'Poesía',          'La colección poética más vendida en español, sensual y melancólica.',                                 1924, 4,   95),
  ('La Metamorfosis',                  'Franz Kafka',             '978-0-14-303943-4', 'Drama',           'Gregorio Samsa se despierta convertido en un insecto. Parábola sobre la alienación.',                 1915, 3,   96),
  ('El Alquimista',                    'Paulo Coelho',            '978-0-06-231500-7', 'Aventura',        'Santiago viaja en busca de un tesoro siguiendo las señales del universo.',                            1988, 5,  197)
) AS b(title, author, isbn, genre, description, year, copies, pages)
ON CONFLICT (isbn) DO NOTHING;