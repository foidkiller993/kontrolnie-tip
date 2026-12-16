-- Каждый запрос должен завершаться ; и содержать явный ORDER BY.

-- Q1: Все задачи с названием категории через JOIN; сортировка по id задачи. (12 строк, колонка category_name)
SELECT t.id, t.title, t.completed, t.priority, t.category_id, c.name AS category_name
FROM public.tasks t
JOIN public.categories c ON c.id = t.category_id
ORDER BY t.id;

-- Q2: Невыполненные задачи высокого приоритета в категории 2 (id 4 и 34).
SELECT t.id, t.title, t.completed, t.priority, t.category_id
FROM public.tasks t
WHERE t.completed = false AND t.priority = 'high' AND t.category_id = 2
ORDER BY t.id;

-- Q3: Поиск ПРОВЕР в названии без учёта регистра (id 7 и 16).
SELECT t.id, t.title, t.completed, t.priority, t.category_id
FROM public.tasks t
WHERE t.title ILIKE '%ПРОВЕР%'
ORDER BY t.id;

-- Q4: Для каждой категории число задач, включая категории без задач (1 -> 3; 2 -> 6; 3 -> 3).
SELECT c.id, c.name, count(t.id) AS task_count
FROM public.categories c
LEFT JOIN public.tasks t ON t.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;

-- Q5: Число выполненных и невыполненных задач в каждой категории (1 -> 1/2; 2 -> 2/4; 3 -> 2/1).
SELECT c.id, c.name,
       count(t.id) FILTER (WHERE t.completed = true) AS completed_count,
       count(t.id) FILTER (WHERE t.completed = false) AS uncompleted_count
FROM public.categories c
LEFT JOIN public.tasks t ON t.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;

-- Q6: Категории, имеющие не менее четырёх задач, через HAVING (Категория 2, количество 6).
SELECT c.id, c.name, count(t.id) AS task_count
FROM public.categories c
JOIN public.tasks t ON t.category_id = c.id
GROUP BY c.id, c.name
HAVING count(t.id) >= 4
ORDER BY c.id;

-- Q7: Задача id 4 с именами полей API; category_id как "categoryId" (Одна строка, categoryId 2).
SELECT t.id, t.title, t.completed, t.priority, t.category_id AS "categoryId"
FROM public.tasks t
WHERE t.id = 4
ORDER BY t.id;
