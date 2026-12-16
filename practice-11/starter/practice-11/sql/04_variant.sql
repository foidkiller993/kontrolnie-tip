-- Вариант 4: Число задач каждого приоритета, порядок high, medium, low через CASE.
-- Ожидаемый результат: high 5; medium 4; low 3.
SELECT priority, count(*) AS task_count
FROM public.tasks
GROUP BY priority
ORDER BY CASE priority
  WHEN 'high' THEN 1
  WHEN 'medium' THEN 2
  WHEN 'low' THEN 3
  ELSE 4
END;
