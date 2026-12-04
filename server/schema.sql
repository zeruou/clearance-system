CREATE TABLE departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('student','officer','admin') NOT NULL DEFAULT 'student',
  student_no VARCHAR(30) UNIQUE,
  department_id INT NULL,
  phone VARCHAR(30) NULL,
  course VARCHAR(100) NULL,
  year_level VARCHAR(20) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
);

CREATE TABLE clearance_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  school_year VARCHAR(9) NOT NULL,
  semester VARCHAR(20) NOT NULL,
  purpose VARCHAR(255) NOT NULL,
  status ENUM('Pending','In Progress','Cleared','Rejected','Cancelled') DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE clearance_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  request_id INT NOT NULL,
  department_id INT NOT NULL,
  status ENUM('Pending','Approved','Rejected') DEFAULT 'Pending',
  remarks VARCHAR(255),
  reviewed_by INT NULL,
  reviewed_at TIMESTAMP NULL,
  UNIQUE (request_id, department_id),
  FOREIGN KEY (request_id) REFERENCES clearance_requests(id) ON DELETE CASCADE,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE
);

CREATE TABLE activity_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  action VARCHAR(50) NOT NULL,
  details VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

INSERT INTO departments (id, name) VALUES
(1,'Library'), (2,'Registrar'), (3,'Accounting'), (4,'Guidance'), (5,'Student Affairs');

INSERT INTO users (id, full_name, email, password_hash, role, department_id, student_no) VALUES
(1,  'System Admin',       'admin@school.edu',          '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'admin',   NULL, NULL),
(2,  'Library Officer',    'library@school.edu',        '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'officer', 1,    NULL),
(3,  'Juan Dela Cruz',     'student@school.edu',        '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'student', NULL, '2026-0001'),
(4,  'Guidance',           'guidance@school.edu',       '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'officer', 4,    NULL),
(5,  'Registrar Officer',  'registrar@school.edu',      '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'officer', 2,    NULL),
(6,  'Accounting Officer', 'accounting@school.edu',     '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'officer', 3,    NULL),
(7,  'Maria Santos',       'maria.santos@school.edu',   '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'student', NULL, '2026-0002'),
(8,  'Pedro Reyes',        'pedro.reyes@school.edu',    '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'student', NULL, '2026-0003'),
(9,  'Ana Garcia',         'ana.garcia@school.edu',     '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'student', NULL, '2026-0004'),
(10, 'Jose Ramos',         'jose.ramos@school.edu',     '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'student', NULL, '2026-0005'),
(11, 'Liza Bautista',      'liza.bautista@school.edu',  '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'student', NULL, '2026-0006'),
(12, 'Mark Villanueva',    'mark.villanueva@school.edu','$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'student', NULL, '2026-0007'),
(13, 'Carla Mendoza',      'carla.mendoza@school.edu',  '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'student', NULL, '2026-0008'),
(14, 'Rico Dizon',         'rico.dizon@school.edu',     '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'student', NULL, '2026-0009'),
(15, 'Grace Tan',          'grace.tan@school.edu',      '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'student', NULL, '2026-0010'),
(16, 'Paolo Cruz',         'paolo.cruz@school.edu',     '$2b$10$vzS/3dl9B2eZt0tY2wbbTewnRA57Uk3eNo5DRk2eh8UuTAxJ2Oim2', 'student', NULL, '2026-0011');

-- Requests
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

-- One sign-off per department per request (all start Pending)
INSERT INTO clearance_items (request_id, department_id)
SELECT cr.id, d.id FROM clearance_requests cr CROSS JOIN departments d;

-- Approved: Maria, Pedro, Grace (all departments)
UPDATE clearance_items ci
JOIN clearance_requests cr ON cr.id = ci.request_id
JOIN users u ON u.id = cr.student_id
SET ci.status='Approved', ci.reviewed_by=1,
    ci.reviewed_at = DATE_ADD(cr.created_at, INTERVAL FLOOR(2 + RAND()*40) HOUR)
WHERE u.student_no IN ('2026-0002','2026-0003','2026-0010');

-- Partly approved: Ana (3 depts), Jose (1 dept), Rico (4 depts)
UPDATE clearance_items ci
JOIN clearance_requests cr ON cr.id = ci.request_id
JOIN users u ON u.id = cr.student_id
SET ci.status='Approved', ci.reviewed_by=1,
    ci.reviewed_at = DATE_ADD(cr.created_at, INTERVAL FLOOR(2 + RAND()*40) HOUR)
WHERE (u.student_no='2026-0004' AND ci.department_id <= 3)
   OR (u.student_no='2026-0005' AND ci.department_id <= 1)
   OR (u.student_no='2026-0009' AND ci.department_id <= 4);

-- Rejected: Liza (Accounting), Paolo (Student Affairs); their earlier departments approved
UPDATE clearance_items ci
JOIN clearance_requests cr ON cr.id = ci.request_id
JOIN users u ON u.id = cr.student_id
SET ci.status='Approved', ci.reviewed_by=1,
    ci.reviewed_at = DATE_ADD(cr.created_at, INTERVAL FLOOR(2 + RAND()*40) HOUR)
WHERE (u.student_no='2026-0006' AND ci.department_id <= 2)
   OR (u.student_no='2026-0011' AND ci.department_id <= 4);

UPDATE clearance_items ci
JOIN clearance_requests cr ON cr.id = ci.request_id
JOIN users u ON u.id = cr.student_id
SET ci.status='Rejected', ci.reviewed_by=1,
    ci.reviewed_at = DATE_ADD(cr.created_at, INTERVAL 20 HOUR),
    ci.remarks = 'Unpaid balance of PHP 4,500. Settle at the cashier.'
WHERE u.student_no='2026-0006' AND ci.department_id = 3;

UPDATE clearance_items ci
JOIN clearance_requests cr ON cr.id = ci.request_id
JOIN users u ON u.id = cr.student_id
SET ci.status='Rejected', ci.reviewed_by=1,
    ci.reviewed_at = DATE_ADD(cr.created_at, INTERVAL 30 HOUR),
    ci.remarks = 'Unreturned organization equipment.'
WHERE u.student_no='2026-0011' AND ci.department_id = 5;

-- Recompute each request's status from its sign-offs
UPDATE clearance_requests cr SET status = (
  SELECT CASE WHEN SUM(status='Rejected')>0 THEN 'Rejected'
              WHEN SUM(status='Approved')=COUNT(*) THEN 'Cleared'
              WHEN SUM(status='Approved')>0 THEN 'In Progress' ELSE 'Pending' END
  FROM clearance_items WHERE request_id = cr.id)
WHERE cr.status <> 'Cancelled';

-- Activity logs
INSERT INTO activity_logs (user_id, action, details, created_at) VALUES
(7,  'REGISTER',       'maria.santos@school.edu', NOW() - INTERVAL 21 DAY),
(7,  'REQUEST_SUBMIT', '2026-2027 1st Semester Graduation', NOW() - INTERVAL 20 DAY),
(1,  'LOGIN',          'admin@school.edu', NOW() - INTERVAL 19 DAY),
(1,  'ITEM_APPROVED',  'Maria Santos cleared', NOW() - INTERVAL 19 DAY),
(11, 'REQUEST_SUBMIT', '2026-2027 1st Semester Graduation', NOW() - INTERVAL 10 DAY),
(6,  'ITEM_REJECTED',  'Liza Bautista: unpaid balance', NOW() - INTERVAL 9 DAY),
(13, 'REQUEST_SUBMIT', '2026-2027 1st Semester Enrollment', NOW() - INTERVAL 8 DAY),
(13, 'REQUEST_CANCEL', 'Enrollment request cancelled', NOW() - INTERVAL 7 DAY),
(1,  'DEPT_ADD',       'Laboratory', NOW() - INTERVAL 5 DAY),
(3,  'LOGIN',          'student@school.edu', NOW() - INTERVAL 5 HOUR),
(3,  'REQUEST_SUBMIT', '2026-2027 1st Semester Graduation', NOW() - INTERVAL 5 HOUR);