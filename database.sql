USE clearance_db;
SET SQL_SAFE_UPDATES = 0;

-- 2. MORE USERS (all passwords: password123)
INSERT IGNORE INTO users (full_name, email, password_hash, role, department_id, student_no) VALUES
('Guidance',  'guidance@school.edu',  '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'officer', (SELECT id FROM departments WHERE name='Guidance'),  NULL),
('Registrar Officer',  'registrar@school.edu',  '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'officer', (SELECT id FROM departments WHERE name='Registrar'),  NULL),
('Accounting Officer', 'accounting@school.edu', '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'officer', (SELECT id FROM departments WHERE name='Accounting'), NULL),
('Maria Santos',     'maria.santos@school.edu',     '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'student', NULL, '2026-0002'),
('Pedro Reyes',      'pedro.reyes@school.edu',      '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'student', NULL, '2026-0003'),
('Ana Garcia',       'ana.garcia@school.edu',       '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'student', NULL, '2026-0004'),
('Jose Ramos',       'jose.ramos@school.edu',       '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'student', NULL, '2026-0005'),
('Liza Bautista',    'liza.bautista@school.edu',    '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'student', NULL, '2026-0006'),
('Mark Villanueva',  'mark.villanueva@school.edu',  '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'student', NULL, '2026-0007'),
('Carla Mendoza',    'carla.mendoza@school.edu',    '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'student', NULL, '2026-0008'),
('Rico Dizon',       'rico.dizon@school.edu',       '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'student', NULL, '2026-0009'),
('Grace Tan',        'grace.tan@school.edu',        '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'student', NULL, '2026-0010'),
('Paolo Cruz',       'paolo.cruz@school.edu',       '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'student', NULL, '2026-0011');

-- 3. CLEARANCE REQUESTS
INSERT INTO clearance_requests (student_id, school_year, semester, purpose, status, created_at) VALUES
((SELECT id FROM users WHERE student_no='2026-0001'), '2026-2027', '1st Semester', 'Graduation', 'Pending',   NOW() - INTERVAL 5 HOUR),
((SELECT id FROM users WHERE student_no='2026-0002'), '2026-2027', '1st Semester', 'Graduation', 'Pending',   NOW() - INTERVAL 20 DAY),
((SELECT id FROM users WHERE student_no='2026-0003'), '2026-2027', '1st Semester', 'Transfer',   'Pending',   NOW() - INTERVAL 15 DAY),
((SELECT id FROM users WHERE student_no='2026-0004'), '2026-2027', '1st Semester', 'Enrollment', 'Pending',   NOW() - INTERVAL 6 DAY),
((SELECT id FROM users WHERE student_no='2026-0005'), '2026-2027', '1st Semester', 'Graduation', 'Pending',   NOW() - INTERVAL 4 DAY),
((SELECT id FROM users WHERE student_no='2026-0006'), '2026-2027', '1st Semester', 'Graduation', 'Pending',   NOW() - INTERVAL 10 DAY),
((SELECT id FROM users WHERE student_no='2026-0007'), '2026-2027', '1st Semester', 'Transfer',   'Pending',   NOW() - INTERVAL 4 DAY),
((SELECT id FROM users WHERE student_no='2026-0008'), '2026-2027', '1st Semester', 'Enrollment', 'Cancelled', NOW() - INTERVAL 8 DAY),
((SELECT id FROM users WHERE student_no='2026-0009'), '2026-2027', '1st Semester', 'Graduation', 'Pending',   NOW() - INTERVAL 3 DAY),
((SELECT id FROM users WHERE student_no='2026-0010'), '2025-2026', '2nd Semester', 'Transfer',   'Pending',   NOW() - INTERVAL 70 DAY),
((SELECT id FROM users WHERE student_no='2026-0011'), '2025-2026', '2nd Semester', 'Graduation', 'Pending',   NOW() - INTERVAL 60 DAY);

-- 4. ONE SIGN-OFF PER DEPARTMENT FOR EVERY REQUEST (all start Pending)
INSERT INTO clearance_items (request_id, department_id)
SELECT cr.id, d.id FROM clearance_requests cr CROSS JOIN departments d
WHERE NOT EXISTS (SELECT 1 FROM clearance_items x WHERE x.request_id = cr.id);

-- 5. APPROVALS (reviewed by admin, a few hours after submission)
-- Fully cleared: Maria, Pedro, Grace
UPDATE clearance_items ci
JOIN clearance_requests cr ON cr.id = ci.request_id
JOIN users u ON u.id = cr.student_id
SET ci.status='Approved', ci.reviewed_by=(SELECT id FROM users WHERE email='admin@school.edu'),
    ci.reviewed_at = DATE_ADD(cr.created_at, INTERVAL FLOOR(2 + RAND()*40) HOUR)
WHERE u.student_no IN ('2026-0002','2026-0003','2026-0010');

-- Partly approved: Ana (first 3 depts), Jose (first 1), Rico (first 5)
UPDATE clearance_items ci
JOIN clearance_requests cr ON cr.id = ci.request_id
JOIN users u ON u.id = cr.student_id
SET ci.status='Approved', ci.reviewed_by=(SELECT id FROM users WHERE email='admin@school.edu'),
    ci.reviewed_at = DATE_ADD(cr.created_at, INTERVAL FLOOR(2 + RAND()*40) HOUR)
WHERE (u.student_no='2026-0004' AND ci.department_id <= 3)
   OR (u.student_no='2026-0005' AND ci.department_id <= 1)
   OR (u.student_no='2026-0009' AND ci.department_id <= 5);

-- Rejected: Liza (Registrar ok, Accounting rejects), Paolo (first 4 ok, Student Affairs rejects)
UPDATE clearance_items ci
JOIN clearance_requests cr ON cr.id = ci.request_id
JOIN users u ON u.id = cr.student_id
SET ci.status='Approved', ci.reviewed_by=(SELECT id FROM users WHERE email='admin@school.edu'),
    ci.reviewed_at = DATE_ADD(cr.created_at, INTERVAL FLOOR(2 + RAND()*40) HOUR)
WHERE (u.student_no='2026-0006' AND ci.department_id <= 2)
   OR (u.student_no='2026-0011' AND ci.department_id <= 4);

UPDATE clearance_items ci
JOIN clearance_requests cr ON cr.id = ci.request_id
JOIN users u ON u.id = cr.student_id
SET ci.status='Rejected', ci.reviewed_by=(SELECT id FROM users WHERE email='admin@school.edu'),
    ci.reviewed_at = DATE_ADD(cr.created_at, INTERVAL 20 HOUR),
    ci.remarks = 'Unpaid balance of PHP 4,500. Settle at the cashier.'
WHERE u.student_no='2026-0006' AND ci.department_id = 3;

UPDATE clearance_items ci
JOIN clearance_requests cr ON cr.id = ci.request_id
JOIN users u ON u.id = cr.student_id
SET ci.status='Rejected', ci.reviewed_by=(SELECT id FROM users WHERE email='admin@school.edu'),
    ci.reviewed_at = DATE_ADD(cr.created_at, INTERVAL 30 HOUR),
    ci.remarks = 'Unreturned organization equipment.'
WHERE u.student_no='2026-0011' AND ci.department_id = 5;

-- 6. RECOMPUTE REQUEST STATUS FROM THE SIGN-OFFS (same rule the app uses)
UPDATE clearance_requests cr SET status = (
  SELECT CASE WHEN SUM(status='Rejected')>0 THEN 'Rejected'
              WHEN SUM(status='Approved')=COUNT(*) THEN 'Cleared'
              WHEN SUM(status='Approved')>0 THEN 'In Progress' ELSE 'Pending' END
  FROM clearance_items WHERE request_id = cr.id)
WHERE cr.status <> 'Cancelled';

-- 7. ACTIVITY LOGS
INSERT INTO activity_logs (user_id, action, details, created_at) VALUES
((SELECT id FROM users WHERE student_no='2026-0002'), 'REGISTER',       'maria.santos@school.edu', NOW() - INTERVAL 21 DAY),
((SELECT id FROM users WHERE student_no='2026-0002'), 'REQUEST_SUBMIT', '2026-2027 1st Semester Graduation', NOW() - INTERVAL 20 DAY),
((SELECT id FROM users WHERE email='admin@school.edu'), 'LOGIN',        'admin@school.edu', NOW() - INTERVAL 19 DAY),
((SELECT id FROM users WHERE email='admin@school.edu'), 'ITEM_APPROVED','Maria Santos cleared', NOW() - INTERVAL 19 DAY),
((SELECT id FROM users WHERE student_no='2026-0006'), 'REQUEST_SUBMIT', '2026-2027 1st Semester Graduation', NOW() - INTERVAL 10 DAY),
((SELECT id FROM users WHERE email='accounting@school.edu'), 'ITEM_REJECTED', 'Liza Bautista: unpaid balance', NOW() - INTERVAL 9 DAY),
((SELECT id FROM users WHERE student_no='2026-0008'), 'REQUEST_SUBMIT', '2026-2027 1st Semester Enrollment', NOW() - INTERVAL 8 DAY),
((SELECT id FROM users WHERE student_no='2026-0008'), 'REQUEST_CANCEL', 'Enrollment request cancelled', NOW() - INTERVAL 7 DAY),
((SELECT id FROM users WHERE email='admin@school.edu'), 'DEPT_ADD',     'Laboratory', NOW() - INTERVAL 5 DAY),
((SELECT id FROM users WHERE student_no='2026-0001'), 'LOGIN',          'student@school.edu', NOW() - INTERVAL 5 HOUR),
((SELECT id FROM users WHERE student_no='2026-0001'), 'REQUEST_SUBMIT', '2026-2027 1st Semester Graduation', NOW() - INTERVAL 5 HOUR);

SET SQL_SAFE_UPDATES = 1;